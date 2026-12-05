// Command migrate brings the database in DATABASE_URL up to date.
package main

import (
	"context"
	"log/slog"
	"os"
	"time"

	"github.com/jihanurrahman33/stackbase/db"
	"github.com/jihanurrahman33/stackbase/internal/platform/database"
	"github.com/jihanurrahman33/stackbase/internal/platform/migrate"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancel()

	if err := run(ctx); err != nil {
		slog.Error("migration failed", "error", err)
		cancel()
		os.Exit(1)
	}
}

func run(ctx context.Context) error {
	pool, err := database.Pool(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()

	applied, err := migrate.Up(ctx, pool, db.Migrations)
	if err != nil {
		return err
	}
	pruned, err := migrate.Prune(ctx, pool)
	if err != nil {
		return err
	}
	slog.Info("database is up to date", "applied", applied, "expiredRowsRemoved", pruned)
	return nil
}
