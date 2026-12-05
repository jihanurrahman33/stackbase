// Command seed adds sample content.
//
//	DATABASE_URL=… go run ./cmd/seed -email you@example.com   # fill an empty library
//	DATABASE_URL=… go run ./cmd/seed -community              # sample public accounts
package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"log/slog"
	"os"
	"slices"
	"strings"
	"time"

	"github.com/jihanurrahman33/stackbase/internal/app"
	"github.com/jihanurrahman33/stackbase/internal/application"
	"github.com/jihanurrahman33/stackbase/internal/domain"
	"github.com/jihanurrahman33/stackbase/internal/platform/database"
)

func main() {
	email := flag.String("email", "", "address of the account to fill")
	samples := flag.Bool("community", false, "create labelled sample accounts with public content")
	flag.Parse()

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Minute)
	err := run(ctx, domain.NormalizeEmail(*email), *samples)
	cancel()
	if err != nil {
		slog.Error("seed failed", "error", err)
		os.Exit(1)
	}
}

func run(ctx context.Context, email string, samples bool) error {
	if email == "" && !samples {
		return errors.New("pass -email or -community")
	}
	pool, err := database.Pool(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()

	api := app.Wire(pool)
	if samples {
		return seedCommunity(ctx, api)
	}
	user, err := api.Auth.Users.ByEmail(ctx, email)
	if err != nil {
		return fmt.Errorf("find account: %w", err)
	}
	existing, err := api.Library.List(ctx, user.ID, domain.Filter{})
	if err != nil {
		return err
	}
	if existing.Total > 0 {
		return fmt.Errorf("library already holds %d item(s); refusing to mix sample data into it", existing.Total)
	}

	ids, err := ensureCollections(ctx, api.Library, user.ID)
	if err != nil {
		return err
	}
	// Insert oldest first so the first entry reads as the most recent.
	for _, e := range slices.Backward(entries) {
		if err := add(ctx, api.Library, user.ID, ids, e); err != nil {
			return fmt.Errorf("%q: %w", e.title, err)
		}
	}
	slog.Info("library seeded", "items", len(entries), "collections", len(ids))
	return nil
}

// ensureCollections reuses collections that already exist under the same name.
func ensureCollections(ctx context.Context, library *application.Library, userID string) (map[string]string, error) {
	current, err := library.Collections.List(ctx, userID)
	if err != nil {
		return nil, err
	}
	ids := map[string]string{}
	for _, c := range collections {
		if i := slices.IndexFunc(current, func(have domain.Collection) bool { return strings.EqualFold(have.Name, c.Name) }); i >= 0 {
			ids[c.Name] = current[i].ID
			continue
		}
		if err := library.CreateCollection(ctx, userID, &c); err != nil {
			return nil, err
		}
		ids[c.Name] = c.ID
	}
	return ids, nil
}

func add(ctx context.Context, library *application.Library, userID string, ids map[string]string, e entry) error {
	r := &domain.Resource{Title: e.title, Description: e.description, Tags: e.tags, Details: e.details}
	if err := library.Create(ctx, userID, r); err != nil {
		return err
	}
	for _, name := range e.collections {
		if err := library.SetMembership(ctx, userID, ids[name], r.ID, true); err != nil {
			return err
		}
	}
	if e.favorite {
		if err := library.SetFavorite(ctx, userID, r.ID, true); err != nil {
			return err
		}
	}
	if e.opened {
		return library.MarkAccessed(ctx, userID, r.ID)
	}
	return nil
}
