package postgres

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// Resources implements domain.ResourceRepository.
type Resources struct{ DB *pgxpool.Pool }

// The source join only matches public originals, so a private title never leaks
// into somebody else's fork.
const resourceFrom = ` FROM resources r
	JOIN users u ON u.id = r.user_id
	LEFT JOIN users fu ON fu.id = r.forked_from_user
	LEFT JOIN resources src ON src.id = r.forked_from AND src.visibility = 'public'
	LEFT JOIN snippets s ON s.resource_id = r.id
	LEFT JOIN bookmarks b ON b.resource_id = r.id
	LEFT JOIN notes n ON n.resource_id = r.id`

const resourceColumns = `r.id, r.user_id, r.kind, r.title, r.description, r.tags, r.is_favorite,
	r.created_at, r.updated_at, r.last_accessed_at,
	coalesce(s.language, ''), coalesce(s.code, ''),
	coalesce(b.url, ''), coalesce(b.category, n.category, ''), coalesce(b.notes, ''),
	coalesce(n.body, ''),
	r.visibility, r.published_at, u.username, u.name,
	r.forked_at, coalesce(fu.username, ''), coalesce(src.id::text, ''), coalesce(src.title, ''),
	(SELECT count(*) FROM resources f WHERE f.forked_from = r.id) AS fork_count,
	r.removed_at, r.removal_reason`

// scanResource rebuilds the kind-specific details from the joined row.
func scanResource(row pgx.Row, extra ...any) (*domain.Resource, error) {
	var r domain.Resource
	var language, code, url, category, notes, body string
	var forkedAt, removedAt *time.Time
	var removalReason string
	var origin domain.ForkOrigin
	dest := append([]any{&r.ID, &r.UserID, &r.Kind, &r.Title, &r.Description, &r.Tags, &r.Favorite,
		&r.CreatedAt, &r.UpdatedAt, &r.LastAccessedAt,
		&language, &code, &url, &category, &notes, &body,
		&r.Visibility, &r.PublishedAt, &r.Author.Username, &r.Author.Name,
		&forkedAt, &origin.Username, &origin.SourceID, &origin.Title, &r.ForkCount, &removedAt, &removalReason}, extra...)
	if err := row.Scan(dest...); err != nil {
		return nil, translate(err)
	}
	details, err := domain.NewDetails(r.Kind)
	if err != nil {
		return nil, fmt.Errorf("postgres: unknown kind %q", r.Kind)
	}
	switch d := details.(type) {
	case *domain.Snippet:
		d.Language, d.Code = language, code
	case *domain.Bookmark:
		d.URL, d.Category, d.Notes = url, category, notes
	case *domain.Note:
		d.Category, d.Body = category, body
	}
	r.Details = details
	if forkedAt != nil {
		origin.At = *forkedAt
		r.ForkedFrom = &origin
	}
	r.Removal = removal(removedAt, removalReason)
	return &r, nil
}

// writeDetails upserts the row in the table that matches the details' kind.
func writeDetails(ctx context.Context, tx pgx.Tx, id string, details domain.Details) error {
	var query string
	var args []any
	switch d := details.(type) {
	case *domain.Snippet:
		query = `INSERT INTO snippets (resource_id, language, code) VALUES ($1, $2, $3)
			ON CONFLICT (resource_id) DO UPDATE SET language = $2, code = $3`
		args = []any{id, d.Language, d.Code}
	case *domain.Bookmark:
		query = `INSERT INTO bookmarks (resource_id, url, category, notes) VALUES ($1, $2, $3, $4)
			ON CONFLICT (resource_id) DO UPDATE SET url = $2, category = $3, notes = $4`
		args = []any{id, d.URL, d.Category, d.Notes}
	case *domain.Note:
		query = `INSERT INTO notes (resource_id, category, body) VALUES ($1, $2, $3)
			ON CONFLICT (resource_id) DO UPDATE SET category = $2, body = $3`
		args = []any{id, d.Category, d.Body}
	default:
		return fmt.Errorf("postgres: no writer for %T", details)
	}
	_, err := tx.Exec(ctx, query, args...)
	return err
}

func (repo Resources) Create(ctx context.Context, r *domain.Resource) error {
	return pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		err := tx.QueryRow(ctx, `INSERT INTO resources (user_id, kind, title, description, tags, search_text)
			VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, created_at, updated_at`,
			r.UserID, string(r.Kind), r.Title, r.Description, r.Tags, r.SearchText(),
		).Scan(&r.ID, &r.CreatedAt, &r.UpdatedAt)
		if err != nil {
			return err
		}
		return writeDetails(ctx, tx, r.ID, r.Details)
	})
}

func (repo Resources) Update(ctx context.Context, r *domain.Resource) error {
	return pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		err := tx.QueryRow(ctx, `UPDATE resources SET title = $3, description = $4, tags = $5, search_text = $6, updated_at = now()
			WHERE id = $1 AND user_id = $2 RETURNING updated_at`,
			r.ID, r.UserID, r.Title, r.Description, r.Tags, r.SearchText()).Scan(&r.UpdatedAt)
		if err != nil {
			return translate(err)
		}
		return writeDetails(ctx, tx, r.ID, r.Details)
	})
}

func (repo Resources) Delete(ctx context.Context, userID, id string) error {
	return affected(repo.DB.Exec(ctx, "DELETE FROM resources WHERE id = $1 AND user_id = $2", id, userID))
}

func (repo Resources) Get(ctx context.Context, userID, id string) (*domain.Resource, error) {
	return scanResource(repo.DB.QueryRow(ctx,
		"SELECT "+resourceColumns+resourceFrom+" WHERE r.id = $1 AND r.user_id = $2", id, userID))
}

func (repo Resources) List(ctx context.Context, userID string, f domain.Filter) (domain.Page, error) {
	return repo.page(ctx, owned(userID), f)
}

// page runs one filtered, paginated listing inside a scope.
func (repo Resources) page(ctx context.Context, where *spec, f domain.Filter) (domain.Page, error) {
	page := domain.Page{Items: []domain.Resource{}, Page: f.Page, PageSize: f.PageSize}
	orderBy := build(where, f)

	// Every argument registered by build is referenced in WHERE, so the count
	// and the page query can share the list.
	countSQL := "SELECT count(*)" + resourceFrom + where.sql()
	if err := repo.DB.QueryRow(ctx, countSQL, where.args...).Scan(&page.Total); err != nil {
		return page, err
	}

	query := "SELECT " + resourceColumns + resourceFrom + where.sql() + orderBy
	limit := where.arg(f.PageSize)
	offset := where.arg((f.Page - 1) * f.PageSize)
	rows, err := repo.DB.Query(ctx, query+" LIMIT "+limit+" OFFSET "+offset, where.args...)
	if err != nil {
		return page, err
	}
	defer rows.Close()
	for rows.Next() {
		r, err := scanResource(rows)
		if err != nil {
			return page, err
		}
		page.Items = append(page.Items, *r)
	}
	return page, rows.Err()
}

func (repo Resources) SetFavorite(ctx context.Context, userID, id string, favorite bool) error {
	return affected(repo.DB.Exec(ctx, "UPDATE resources SET is_favorite = $3 WHERE id = $1 AND user_id = $2", id, userID, favorite))
}

func (repo Resources) MarkAccessed(ctx context.Context, userID, id string) error {
	return affected(repo.DB.Exec(ctx, "UPDATE resources SET last_accessed_at = now() WHERE id = $1 AND user_id = $2", id, userID))
}

func (repo Resources) Facets(ctx context.Context, userID string, kind domain.Kind) (domain.Facets, error) {
	var out domain.Facets
	queries := []struct {
		into *[]domain.Facet
		sql  string
	}{
		{&out.Tags, `SELECT tag, count(*) FROM resources r, unnest(r.tags) AS tag
			WHERE r.user_id = $1 AND ($2 = '' OR r.kind = $2) GROUP BY tag ORDER BY count(*) DESC, tag LIMIT 50`},
		{&out.Languages, `SELECT s.language, count(*) FROM resources r JOIN snippets s ON s.resource_id = r.id
			WHERE r.user_id = $1 AND ($2 = '' OR r.kind = $2) GROUP BY s.language ORDER BY count(*) DESC, s.language`},
		{&out.Categories, `SELECT category, count(*) FROM resources r
			JOIN (SELECT resource_id, category FROM bookmarks UNION ALL SELECT resource_id, category FROM notes) c
			ON c.resource_id = r.id
			WHERE r.user_id = $1 AND ($2 = '' OR r.kind = $2) AND category <> '' GROUP BY category ORDER BY count(*) DESC, category`},
	}
	for _, q := range queries {
		rows, err := repo.DB.Query(ctx, q.sql, userID, string(kind))
		if err != nil {
			return out, err
		}
		*q.into, err = pgx.CollectRows(rows, pgx.RowToStructByPos[domain.Facet])
		if err != nil {
			return out, err
		}
	}
	return out, nil
}

func (repo Resources) Counts(ctx context.Context, userID string) (domain.Counts, error) {
	var c domain.Counts
	err := repo.DB.QueryRow(ctx, `SELECT
		count(*) FILTER (WHERE kind = 'snippet'),
		count(*) FILTER (WHERE kind = 'bookmark'),
		count(*) FILTER (WHERE kind = 'note'),
		count(*) FILTER (WHERE is_favorite),
		(SELECT count(*) FROM collections WHERE user_id = $1)
		FROM resources WHERE user_id = $1`, userID).
		Scan(&c.Snippets, &c.Bookmarks, &c.Notes, &c.Favorites, &c.Collections)
	return c, err
}
