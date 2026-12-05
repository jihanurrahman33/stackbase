package postgres

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// Collections implements domain.CollectionRepository.
type Collections struct{ DB *pgxpool.Pool }

// As with resources, the source join only matches public originals.
const collectionFrom = ` FROM collections c
	JOIN users u ON u.id = c.user_id
	LEFT JOIN users fu ON fu.id = c.forked_from_user
	LEFT JOIN collections src ON src.id = c.forked_from AND src.visibility = 'public'`

const collectionSelect = `SELECT c.id, c.user_id, c.name, c.description,
	(SELECT count(*) FROM collection_resources cr WHERE cr.collection_id = c.id),
	(SELECT count(*) FROM collection_resources cr JOIN resources r ON r.id = cr.resource_id
		WHERE cr.collection_id = c.id AND r.visibility = 'public'),
	c.created_at, c.updated_at, c.visibility, c.published_at, u.username, u.name,
	c.forked_at, coalesce(fu.username, ''), coalesce(src.id::text, ''), coalesce(src.name, ''),
	(SELECT count(*) FROM collections f WHERE f.forked_from = c.id) AS fork_count,
	c.removed_at, c.removal_reason` + collectionFrom

func scanCollection(row pgx.Row) (domain.Collection, error) {
	var c domain.Collection
	var forkedAt, removedAt *time.Time
	var removalReason string
	var origin domain.ForkOrigin
	err := row.Scan(&c.ID, &c.UserID, &c.Name, &c.Description, &c.ItemCount, &c.PublicItemCount,
		&c.CreatedAt, &c.UpdatedAt, &c.Visibility, &c.PublishedAt, &c.Author.Username, &c.Author.Name,
		&forkedAt, &origin.Username, &origin.SourceID, &origin.Title, &c.ForkCount, &removedAt, &removalReason)
	c.Removal = removal(removedAt, removalReason)
	if forkedAt != nil {
		origin.At = *forkedAt
		c.ForkedFrom = &origin
	}
	return c, translate(err)
}

func duplicateName(err error) error {
	if isUniqueViolation(err) {
		return domain.Conflict("name", "You already have a collection with this name.")
	}
	return translate(err)
}

func (repo Collections) Create(ctx context.Context, c *domain.Collection) error {
	return duplicateName(repo.DB.QueryRow(ctx,
		"INSERT INTO collections (user_id, name, description) VALUES ($1, $2, $3) RETURNING id, created_at, updated_at",
		c.UserID, c.Name, c.Description).Scan(&c.ID, &c.CreatedAt, &c.UpdatedAt))
}

func (repo Collections) Update(ctx context.Context, c *domain.Collection) error {
	return duplicateName(repo.DB.QueryRow(ctx,
		"UPDATE collections SET name = $3, description = $4, updated_at = now() WHERE id = $1 AND user_id = $2 RETURNING updated_at",
		c.ID, c.UserID, c.Name, c.Description).Scan(&c.UpdatedAt))
}

func (repo Collections) Delete(ctx context.Context, userID, id string) error {
	return affected(repo.DB.Exec(ctx, "DELETE FROM collections WHERE id = $1 AND user_id = $2", id, userID))
}

func (repo Collections) Get(ctx context.Context, userID, id string) (*domain.Collection, error) {
	c, err := scanCollection(repo.DB.QueryRow(ctx, collectionSelect+" WHERE c.id = $1 AND c.user_id = $2", id, userID))
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (repo Collections) List(ctx context.Context, userID string) ([]domain.Collection, error) {
	rows, err := repo.DB.Query(ctx, collectionSelect+" WHERE c.user_id = $1 ORDER BY c.updated_at DESC, c.id", userID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (domain.Collection, error) { return scanCollection(row) })
}

func (repo Collections) ContainingIDs(ctx context.Context, userID, resourceID string) ([]string, error) {
	rows, err := repo.DB.Query(ctx, `SELECT cr.collection_id::text FROM collection_resources cr
		JOIN collections c ON c.id = cr.collection_id WHERE c.user_id = $1 AND cr.resource_id = $2`, userID, resourceID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowTo[string])
}

// Add is idempotent. Both sides must belong to userID.
func (repo Collections) Add(ctx context.Context, userID, collectionID, resourceID string) error {
	return pgx.BeginFunc(ctx, repo.DB, func(tx pgx.Tx) error {
		if err := affected(tx.Exec(ctx, `UPDATE collections SET updated_at = now() WHERE id = $1 AND user_id = $2
			AND EXISTS (SELECT 1 FROM resources WHERE id = $3 AND user_id = $2)`, collectionID, userID, resourceID)); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, "INSERT INTO collection_resources (collection_id, resource_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
			collectionID, resourceID)
		return err
	})
}

func (repo Collections) Remove(ctx context.Context, userID, collectionID, resourceID string) error {
	return affected(repo.DB.Exec(ctx, `DELETE FROM collection_resources cr USING collections c
		WHERE cr.collection_id = c.id AND c.user_id = $1 AND c.id = $2 AND cr.resource_id = $3`, userID, collectionID, resourceID))
}
