// Package app is the composition root: the only place that knows which concrete
// adapters satisfy the domain's ports.
package app

import (
	"context"
	"net/http"
	"os"
	"strings"
	"sync"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jihanurrahman33/stackbase/internal/application"
	"github.com/jihanurrahman33/stackbase/internal/httpapi"
	"github.com/jihanurrahman33/stackbase/internal/mail"
	"github.com/jihanurrahman33/stackbase/internal/platform/database"
	"github.com/jihanurrahman33/stackbase/internal/postgres"
)

// Wire injects the Postgres adapters into the use cases.
func Wire(pool *pgxpool.Pool) *httpapi.API {
	return &httpapi.API{
		Auth: &application.Auth{
			Users:    postgres.Users{DB: pool},
			Sessions: postgres.Sessions{DB: pool},
			Resets:   postgres.Resets{DB: pool},
			Limiter:  postgres.RateLimiter{DB: pool},
			Mailer: mail.New(mail.Config{
				ResendAPIKey: os.Getenv("RESEND_API_KEY"),
				From:         os.Getenv("MAIL_FROM"),
				RevealBodies: os.Getenv("MAIL_LOG") == "true",
			}),
			AppURL: publicURL(),
		},
		Moderation: &application.Moderation{
			Reports: postgres.Reports{DB: pool},
			Limiter: postgres.RateLimiter{DB: pool},
		},
		Library: &application.Library{
			Resources:   postgres.Resources{DB: pool},
			Collections: postgres.Collections{DB: pool},
			Limiter:     postgres.RateLimiter{DB: pool},
		},
	}
}

// publicURL is where links in emails point. It never comes from request headers.
func publicURL() string {
	if url := os.Getenv("APP_URL"); url != "" {
		return strings.TrimRight(url, "/")
	}
	host := os.Getenv("VERCEL_URL")
	if os.Getenv("VERCEL_ENV") == "production" {
		host = os.Getenv("VERCEL_PROJECT_PRODUCTION_URL")
	}
	if host != "" {
		return "https://" + host
	}
	return "http://localhost:3000"
}

var (
	mu     sync.Mutex
	router http.Handler
)

// Handler serves the API, wiring it on the first request that can reach the
// database.
func Handler(ctx context.Context) (http.Handler, error) {
	mu.Lock()
	defer mu.Unlock()
	if router == nil {
		pool, err := database.Pool(ctx)
		if err != nil {
			return nil, err
		}
		router = Wire(pool).Router()
	}
	return router, nil
}

// Serve is the entry point shared by every route.go method.
func Serve(w http.ResponseWriter, r *http.Request) {
	h, err := Handler(r.Context())
	if err != nil {
		httpapi.Unavailable(w, r, err)
		return
	}
	h.ServeHTTP(w, r)
}
