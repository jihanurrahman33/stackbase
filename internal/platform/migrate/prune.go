package migrate

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

// Prune deletes rows that can no longer matter. Nothing else removes them, so it
// runs with each deployment's migrations.
func Prune(ctx context.Context, pool *pgxpool.Pool) (int64, error) {
	var removed int64
	for _, statement := range []string{
		"DELETE FROM sessions WHERE expires_at < now()",
		"DELETE FROM password_resets WHERE expires_at < now()",
		// The longest rate-limit window is one day.
		"DELETE FROM rate_limits WHERE window_start < now() - interval '2 days'",
	} {
		tag, err := pool.Exec(ctx, statement)
		if err != nil {
			return removed, fmt.Errorf("prune: %w", err)
		}
		removed += tag.RowsAffected()
	}
	return removed, nil
}
