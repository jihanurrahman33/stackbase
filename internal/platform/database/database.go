// Package database owns the process-wide Postgres connection pool.
package database

import (
	"context"
	"errors"
	"fmt"
	"os"
	"sync"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// ErrNotConfigured is returned when DATABASE_URL is missing.
var ErrNotConfigured = errors.New("database: DATABASE_URL is not set")

var (
	mu   sync.Mutex
	pool *pgxpool.Pool
)

// Pool returns the shared pool, creating it on first use. A failed attempt is
// not cached, so a later request can retry.
func Pool(ctx context.Context) (*pgxpool.Pool, error) {
	mu.Lock()
	defer mu.Unlock()
	if pool != nil {
		return pool, nil
	}

	url := os.Getenv("DATABASE_URL")
	if url == "" {
		return nil, ErrNotConfigured
	}
	cfg, err := pgxpool.ParseConfig(url)
	if err != nil {
		return nil, fmt.Errorf("database: parse config: %w", err)
	}
	// Serverless instances are numerous and short-lived; Neon's pooler does the
	// heavy lifting, so each process keeps only a few connections.
	cfg.MaxConns = 5
	cfg.MaxConnIdleTime = time.Minute

	p, err := pgxpool.NewWithConfig(context.WithoutCancel(ctx), cfg)
	if err != nil {
		return nil, fmt.Errorf("database: connect: %w", err)
	}
	pool = p
	return pool, nil
}
