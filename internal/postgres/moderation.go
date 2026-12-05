package postgres

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

func removal(at *time.Time, reason string) *domain.Removal {
	if at == nil {
		return nil
	}
	return &domain.Removal{At: *at, Reason: reason}
}

// Reports implements domain.ModerationRepository.
type Reports struct{ DB *pgxpool.Pool }

// fileSQL copies what is public right now into the report. Both statements
// insert nothing unless the target is public and belongs to someone else.
var fileSQL = map[domain.TargetType]string{
	domain.TargetResource: `INSERT INTO reports (reporter_id, resource_id, reason, details, title, snapshot)
		SELECT $1, r.id, $3, $4, r.title, left(r.search_text, 4000)
		FROM resources r WHERE r.id = $2 AND r.visibility = 'public' AND r.user_id <> $1`,
	domain.TargetCollection: `INSERT INTO reports (reporter_id, collection_id, reason, details, title, snapshot)
		SELECT $1, c.id, $3, $4, c.name, left(concat_ws(E'\n', c.name, c.description,
			(SELECT string_agg('- ' || r.title, E'\n') FROM collection_resources cr
				JOIN resources r ON r.id = cr.resource_id AND r.visibility = 'public' WHERE cr.collection_id = c.id)), 4000)
		FROM collections c WHERE c.id = $2 AND c.visibility = 'public' AND c.user_id <> $1`,
}

// File treats a repeat of an open report as already done.
func (repo Reports) File(ctx context.Context, r domain.NewReport) error {
	err := affected(repo.DB.Exec(ctx, fileSQL[r.TargetType], r.ReporterID, r.TargetID, r.Reason, r.Details))
	if isUniqueViolation(err) {
		return nil
	}
	return err
}

const reportFrom = ` FROM reports p
	LEFT JOIN resources r ON r.id = p.resource_id
	LEFT JOIN collections c ON c.id = p.collection_id
	LEFT JOIN users author ON author.id = coalesce(r.user_id, c.user_id)
	LEFT JOIN users reporter ON reporter.id = p.reporter_id
	LEFT JOIN users resolver ON resolver.id = p.resolved_by`

func (repo Reports) Queue(ctx context.Context, open bool, page, pageSize int) (domain.ReportPage, error) {
	out := domain.ReportPage{Items: []domain.Report{}, Page: page, PageSize: pageSize}
	where, order := " WHERE p.status <> 'open'", " ORDER BY p.resolved_at DESC, p.id"
	if open {
		where, order = " WHERE p.status = 'open'", " ORDER BY p.created_at, p.id"
	}
	if err := repo.DB.QueryRow(ctx, "SELECT count(*) FROM reports p"+where).Scan(&out.Total); err != nil {
		return out, err
	}
	rows, err := repo.DB.Query(ctx, `SELECT p.id,
		CASE WHEN p.resource_id IS NULL THEN 'collection' ELSE 'resource' END,
		coalesce(p.resource_id, p.collection_id)::text, p.title, p.snapshot,
		coalesce(author.username, ''), coalesce(reporter.username, ''), p.reason, p.details, p.status,
		coalesce(r.visibility, c.visibility) = 'public', p.created_at, p.resolved_at, coalesce(resolver.username, '')`+
		reportFrom+where+order+" LIMIT $1 OFFSET $2", pageSize, (page-1)*pageSize)
	if err != nil {
		return out, err
	}
	out.Items, err = pgx.CollectRows(rows, pgx.RowToStructByPos[domain.Report])
	return out, err
}

// target locks a report and returns what it points at.
func target(ctx context.Context, tx pgx.Tx, reportID, status string) (resourceID, collectionID *string, reason string, err error) {
	err = tx.QueryRow(ctx, "SELECT resource_id::text, collection_id::text, reason FROM reports WHERE id = $1 AND status = $2 FOR UPDATE",
		reportID, status).Scan(&resourceID, &collectionID, &reason)
	return resourceID, collectionID, reason, translate(err)
}

// settle closes every report in state from about the same target.
func settle(ctx context.Context, tx pgx.Tx, moderatorID, from, to string, resourceID, collectionID *string) error {
	_, err := tx.Exec(ctx, `UPDATE reports SET status = $3, resolved_at = now(), resolved_by = $1
		WHERE status = $2 AND (resource_id = $4::uuid OR collection_id = $5::uuid)`,
		moderatorID, from, to, resourceID, collectionID)
	return err
}

func (repo Reports) Dismiss(ctx context.Context, moderatorID, reportID string) error {
	return pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		resourceID, collectionID, _, err := target(ctx, tx, reportID, "open")
		if err != nil {
			return err
		}
		return settle(ctx, tx, moderatorID, "open", "dismissed", resourceID, collectionID)
	})
}

// lineage selects a target and, when $3 is true, every copy forked from it.
func lineage(table string) string {
	return `WITH RECURSIVE tree AS (
		SELECT id FROM ` + table + ` WHERE id = $1
		UNION SELECT t.id FROM ` + table + ` t JOIN tree ON t.forked_from = tree.id WHERE $3
	)
	UPDATE ` + table + ` SET visibility = 'private', published_at = NULL, removed_at = now(), removal_reason = $2
	WHERE id IN (SELECT id FROM tree) AND (id = $1 OR visibility = 'public')`
}

func (repo Reports) Remove(ctx context.Context, moderatorID, reportID string, opts domain.TakedownOptions) error {
	return pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		resourceID, collectionID, reason, err := target(ctx, tx, reportID, "open")
		if err != nil {
			return err
		}
		table, id := "resources", resourceID
		if collectionID != nil {
			table, id = "collections", collectionID
		}
		if _, err := tx.Exec(ctx, lineage(table), *id, reason, opts.IncludeForks); err != nil {
			return err
		}
		if opts.SuspendAuthor {
			if err := suspend(ctx, tx, table, *id); err != nil {
				return err
			}
		}
		return settle(ctx, tx, moderatorID, "open", "removed", resourceID, collectionID)
	})
}

// suspend stops the owner of a row publishing and withdraws what they have out.
// Moderators cannot be suspended.
func suspend(ctx context.Context, tx pgx.Tx, table, id string) error {
	var ownerID string
	err := tx.QueryRow(ctx, `UPDATE users SET publishing_suspended_at = now()
		WHERE id = (SELECT user_id FROM `+table+` WHERE id = $1) AND role <> 'moderator' RETURNING id`, id).Scan(&ownerID)
	if err != nil {
		if translate(err) == domain.ErrNotFound {
			return &domain.Error{Code: domain.CodeForbidden, Message: "A moderator's publishing cannot be suspended."}
		}
		return err
	}
	for _, owned := range []string{"resources", "collections"} {
		if _, err := tx.Exec(ctx, "UPDATE "+owned+" SET visibility = 'private', published_at = NULL WHERE user_id = $1", ownerID); err != nil {
			return err
		}
	}
	return nil
}

// Restore lifts the removal on the reported item itself.
func (repo Reports) Restore(ctx context.Context, moderatorID, reportID string) error {
	return pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		resourceID, collectionID, _, err := target(ctx, tx, reportID, "removed")
		if err != nil {
			return err
		}
		table, id := "resources", resourceID
		if collectionID != nil {
			table, id = "collections", collectionID
		}
		if _, err := tx.Exec(ctx, "UPDATE "+table+" SET removed_at = NULL, removal_reason = '' WHERE id = $1", *id); err != nil {
			return err
		}
		return settle(ctx, tx, moderatorID, "removed", "restored", resourceID, collectionID)
	})
}

func (repo Reports) Suspended(ctx context.Context) ([]domain.Author, error) {
	rows, err := repo.DB.Query(ctx, "SELECT username, name FROM users WHERE publishing_suspended_at IS NOT NULL ORDER BY publishing_suspended_at DESC")
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[domain.Author])
}

func (repo Reports) Unsuspend(ctx context.Context, username string) error {
	return affected(repo.DB.Exec(ctx, "UPDATE users SET publishing_suspended_at = NULL WHERE username = $1", username))
}
