// Package route reports whether the API and its database are reachable.
package route

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"time"

	"github.com/jihanurrahman33/stackbase/internal/platform/database"
)

// GET answers 200 when Postgres responds to a ping, and 503 otherwise.
func GET(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	status, db := http.StatusOK, "up"
	if err := ping(ctx); err != nil {
		slog.ErrorContext(ctx, "health check failed", "error", err)
		status, db = http.StatusServiceUnavailable, "down"
	}

	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]string{"database": db, "runtime": "go"})
}

func ping(ctx context.Context) error {
	pool, err := database.Pool(ctx)
	if err != nil {
		return err
	}
	return pool.Ping(ctx)
}
