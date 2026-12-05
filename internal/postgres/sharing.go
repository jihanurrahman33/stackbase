package postgres

import (
	"context"
	"errors"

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

// Fork copies the row and its details in one transaction. The source must still
// be public at that moment, and the copy starts out private.
func (repo Resources) Fork(ctx context.Context, userID, sourceID string) (string, bool, error) {
	var id string
	created := false
	err := pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		err := tx.QueryRow(ctx, `INSERT INTO resources
			(user_id, kind, title, description, tags, search_text, forked_at, forked_from, forked_from_user)
			SELECT $1, kind, title, description, tags, search_text, now(), id, user_id
			FROM resources WHERE id = $2 AND visibility = 'public' AND user_id <> $1
			ON CONFLICT (user_id, forked_from) WHERE forked_from IS NOT NULL DO NOTHING
			RETURNING id`, userID, sourceID).Scan(&id)
		if errors.Is(err, pgx.ErrNoRows) {
			return translate(tx.QueryRow(ctx, "SELECT id FROM resources WHERE user_id = $1 AND forked_from = $2",
				userID, sourceID).Scan(&id))
		}
		if err != nil {
			return err
		}
		created = true
		for _, copyDetails := range []string{
			"INSERT INTO snippets (resource_id, language, code) SELECT $1, language, code FROM snippets WHERE resource_id = $2",
			"INSERT INTO bookmarks (resource_id, url, category, notes) SELECT $1, url, category, notes FROM bookmarks WHERE resource_id = $2",
			"INSERT INTO notes (resource_id, category, body) SELECT $1, category, body FROM notes WHERE resource_id = $2",
		} {
			if _, err := tx.Exec(ctx, copyDetails, id, sourceID); err != nil {
				return err
			}
		}
		return nil
	})
	return id, created, err
}
