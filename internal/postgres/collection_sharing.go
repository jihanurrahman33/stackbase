package postgres

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// SetVisibility publishes the collection together with its current items.
// Withdrawing it leaves the items as they are: some were shared on their own.
func (repo Collections) SetVisibility(ctx context.Context, userID, id string, v domain.Visibility) error {
	return pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		if err := affected(tx.Exec(ctx, `UPDATE collections SET visibility = $3,
			published_at = CASE WHEN $3 = 'public' THEN coalesce(published_at, now()) END
			WHERE id = $1 AND user_id = $2`, id, userID, string(v))); err != nil {
			return err
		}
		if v != domain.Public {
			return nil
		}
		_, err := tx.Exec(ctx, `UPDATE resources r SET visibility = 'public', published_at = coalesce(r.published_at, now())
			FROM collection_resources cr
			WHERE cr.resource_id = r.id AND cr.collection_id = $1 AND r.user_id = $2 AND r.visibility <> 'public' AND r.removed_at IS NULL`, id, userID)
		return err
	})
}

func (repo Collections) Public(ctx context.Context, id string) (*domain.Collection, error) {
	c, err := scanCollection(repo.DB.QueryRow(ctx, collectionSelect+" WHERE c.id = $1 AND c.visibility = 'public'", id))
	if err != nil {
		return nil, err
	}
	return &c, nil
}

var collectionOrderings = map[domain.Sort]string{
	domain.SortPublished: "c.published_at DESC",
	domain.SortForks:     "fork_count DESC, c.published_at DESC",
	domain.SortTitle:     "lower(c.name)",
}

func (repo Collections) ListPublic(ctx context.Context, f domain.Filter) (domain.CollectionPage, error) {
	page := domain.CollectionPage{Items: []domain.Collection{}, Page: f.Page, PageSize: f.PageSize}
	where := &spec{}
	where.where("c.visibility = 'public'")
	if f.Author != "" {
		where.where("u.username = " + where.arg(f.Author))
	}
	if f.Query != "" {
		like := where.arg("%" + likeEscaper.Replace(f.Query) + "%")
		where.where("(c.name ILIKE " + like + " OR c.description ILIKE " + like + ")")
	}
	if err := repo.DB.QueryRow(ctx, "SELECT count(*)"+collectionFrom+where.sql(), where.args...).Scan(&page.Total); err != nil {
		return page, err
	}

	query := collectionSelect + where.sql() + " ORDER BY " + collectionOrderings[f.Sort] + ", c.id"
	limit := where.arg(f.PageSize)
	offset := where.arg((f.Page - 1) * f.PageSize)
	rows, err := repo.DB.Query(ctx, query+" LIMIT "+limit+" OFFSET "+offset, where.args...)
	if err != nil {
		return page, err
	}
	page.Items, err = pgx.CollectRows(rows, func(row pgx.CollectableRow) (domain.Collection, error) { return scanCollection(row) })
	return page, err
}

// Fork copies the collection, forks its public items and files the copies in it,
// all in one transaction. Items forked earlier are reused rather than duplicated.
func (repo Collections) Fork(ctx context.Context, userID, sourceID string) (string, bool, error) {
	var id string
	created := false
	err := pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		err := tx.QueryRow(ctx, "SELECT id FROM collections WHERE user_id = $1 AND forked_from = $2", userID, sourceID).Scan(&id)
		if !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		var name, description, ownerID string
		if err := tx.QueryRow(ctx, `SELECT name, description, user_id FROM collections
			WHERE id = $1 AND visibility = 'public' AND user_id <> $2 FOR SHARE`, sourceID, userID).
			Scan(&name, &description, &ownerID); err != nil {
			return translate(err)
		}
		if name, err = freeName(ctx, tx, userID, name); err != nil {
			return err
		}
		if err := tx.QueryRow(ctx, `INSERT INTO collections (user_id, name, description, forked_at, forked_from, forked_from_user)
			VALUES ($1, $2, $3, now(), $4, $5) RETURNING id`, userID, name, description, sourceID, ownerID).Scan(&id); err != nil {
			return duplicateName(err)
		}
		created = true
		const members = "r.id IN (SELECT resource_id FROM collection_resources WHERE collection_id = $2)"
		if _, err := copyPublished(ctx, tx, userID, members, sourceID); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `INSERT INTO collection_resources (collection_id, resource_id, added_at)
			SELECT $1, mine.id, cr.added_at FROM collection_resources cr
			JOIN resources theirs ON theirs.id = cr.resource_id AND theirs.visibility = 'public'
			JOIN resources mine ON mine.forked_from = theirs.id AND mine.user_id = $2
			WHERE cr.collection_id = $3`, id, userID, sourceID)
		return err
	})
	return id, created, err
}

// freeName avoids clashing with a collection the person already has.
func freeName(ctx context.Context, tx pgx.Tx, userID, wanted string) (string, error) {
	base := []rune(wanted)
	base = base[:min(len(base), 70)]
	candidate := wanted
	for n := 1; n <= 50; n++ {
		var taken bool
		if err := tx.QueryRow(ctx, "SELECT EXISTS (SELECT 1 FROM collections WHERE user_id = $1 AND lower(name) = lower($2))",
			userID, candidate).Scan(&taken); err != nil {
			return "", err
		}
		if !taken {
			return candidate, nil
		}
		candidate = fmt.Sprintf("%s (fork %d)", string(base), n)
	}
	return "", domain.Conflict("name", "You have too many collections with this name.")
}
