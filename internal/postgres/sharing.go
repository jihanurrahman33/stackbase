package postgres

import (
	"context"

	"github.com/jackc/pgx/v5"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// published limits a query to what owners chose to share.
func published() *spec {
	s := &spec{}
	s.where("r.visibility = 'public'")
	return s
}

func (repo Resources) ListPublic(ctx context.Context, f domain.Filter) (domain.Page, error) {
	return repo.page(ctx, published(), f)
}

func (repo Resources) Public(ctx context.Context, id string) (*domain.Resource, error) {
	return scanResource(repo.DB.QueryRow(ctx,
		"SELECT "+resourceColumns+resourceFrom+" WHERE r.id = $1 AND r.visibility = 'public'", id))
}

func (repo Resources) SetVisibility(ctx context.Context, userID, id string, v domain.Visibility) error {
	return affected(repo.DB.Exec(ctx, `UPDATE resources SET visibility = $3,
		published_at = CASE WHEN $3 = 'public' THEN coalesce(published_at, now()) END
		WHERE id = $1 AND user_id = $2`, id, userID, string(v)))
}

// copyPublished forks every public resource matching condition into userID's
// library, skipping ones already forked, and returns the new ids. The condition
// is a constant from this package; its value travels as $2.
func copyPublished(ctx context.Context, tx pgx.Tx, userID, condition, value string) ([]string, error) {
	rows, err := tx.Query(ctx, `INSERT INTO resources
		(user_id, kind, title, description, tags, search_text, forked_at, forked_from, forked_from_user)
		SELECT $1, r.kind, r.title, r.description, r.tags, r.search_text, now(), r.id, r.user_id
		FROM resources r WHERE `+condition+` AND r.visibility = 'public' AND r.user_id <> $1
		ON CONFLICT (user_id, forked_from) WHERE forked_from IS NOT NULL DO NOTHING
		RETURNING id`, userID, value)
	if err != nil {
		return nil, err
	}
	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil || len(ids) == 0 {
		return ids, err
	}
	for _, statement := range []string{
		`INSERT INTO snippets (resource_id, language, code)
			SELECT r.id, d.language, d.code FROM resources r JOIN snippets d ON d.resource_id = r.forked_from WHERE r.id = ANY($1::uuid[])`,
		`INSERT INTO bookmarks (resource_id, url, category, notes)
			SELECT r.id, d.url, d.category, d.notes FROM resources r JOIN bookmarks d ON d.resource_id = r.forked_from WHERE r.id = ANY($1::uuid[])`,
		`INSERT INTO notes (resource_id, category, body)
			SELECT r.id, d.category, d.body FROM resources r JOIN notes d ON d.resource_id = r.forked_from WHERE r.id = ANY($1::uuid[])`,
	} {
		if _, err := tx.Exec(ctx, statement, ids); err != nil {
			return nil, err
		}
	}
	return ids, nil
}

// Fork copies the row and its details in one transaction. The source must still
// be public at that moment, and the copy starts out private.
func (repo Resources) Fork(ctx context.Context, userID, sourceID string) (string, bool, error) {
	var id string
	created := false
	err := pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		copied, err := copyPublished(ctx, tx, userID, "r.id = $2", sourceID)
		if err != nil {
			return err
		}
		if len(copied) == 1 {
			id, created = copied[0], true
			return nil
		}
		return translate(tx.QueryRow(ctx, "SELECT id FROM resources WHERE user_id = $1 AND forked_from = $2",
			userID, sourceID).Scan(&id))
	})
	return id, created, err
}
