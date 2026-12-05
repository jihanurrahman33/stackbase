package app

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jihanurrahman33/stackbase/db"
	"github.com/jihanurrahman33/stackbase/internal/platform/migrate"
)

func TestSharingAndForks(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL is not set")
	}
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	if _, err := migrate.Up(ctx, pool, db.Migrations); err != nil {
		t.Fatal(err)
	}

	router := Wire(pool).Router()
	run := time.Now().UnixNano()
	authorEmail := fmt.Sprintf("author-%d@example.com", run)
	readerEmail := fmt.Sprintf("reader-%d@example.com", run)
	t.Cleanup(func() {
		_, _ = pool.Exec(ctx, "DELETE FROM users WHERE email = ANY($1)", []string{authorEmail, readerEmail})
	})
	author := newClient(t, router, authorEmail)
	reader := newClient(t, router, readerEmail)
	guest := client{t: t, h: router}
	handle := author.call("GET", "/me", "", http.StatusOK)["username"].(string)
	feed := "/public/resources?author=" + handle

	id := author.call("POST", "/resources",
		`{"kind":"snippet","title":"Shared helper","details":{"language":"go","code":"x := 1"}}`, http.StatusCreated)["id"].(string)

	// Private by default: invisible to everyone else, and not forkable.
	if got := guest.call("GET", feed, "", http.StatusOK)["total"]; got != float64(0) {
		t.Fatalf("private item in feed: %v", got)
	}
	guest.call("GET", "/public/resources/"+id, "", http.StatusNotFound)
	reader.call("POST", "/resources/"+id+"/fork", "", http.StatusNotFound)
	reader.call("PUT", "/resources/"+id+"/visibility", `{"visibility":"public"}`, http.StatusNotFound)

	author.call("PUT", "/resources/"+id+"/favorite", `{"favorite":true}`, http.StatusNoContent)
	author.call("PUT", "/resources/"+id+"/visibility", `{"visibility":"public"}`, http.StatusNoContent)
	shared := guest.call("GET", "/public/resources/"+id, "", http.StatusOK)
	if shared["favorite"] != false {
		t.Error("the owner's favorite flag leaked")
	}
	if body := fmt.Sprint(shared); strings.Contains(body, authorEmail) {
		t.Error("the author's email leaked")
	}
	// Owner-only filters must not narrow the public feed.
	if got := guest.call("GET", feed+"&favorite=true", "", http.StatusOK)["total"]; got != float64(1) {
		t.Errorf("feed total = %v, want 1", got)
	}

	guest.call("POST", "/resources/"+id+"/fork", "", http.StatusUnauthorized)
	author.call("POST", "/resources/"+id+"/fork", "", http.StatusUnprocessableEntity)
	fork := reader.call("POST", "/resources/"+id+"/fork", "", http.StatusCreated)
	forkID := fork["id"].(string)
	if again := reader.call("POST", "/resources/"+id+"/fork", "", http.StatusOK)["id"]; again != forkID {
		t.Errorf("second fork made a new copy: %v", again)
	}
	origin := fork["forkedFrom"].(map[string]any)
	if fork["visibility"] != "private" || origin["username"] != handle || origin["title"] != "Shared helper" {
		t.Errorf("fork = %v", fork)
	}
	if code := fork["details"].(map[string]any)["code"]; code != "x := 1" {
		t.Errorf("content not copied: %v", code)
	}

	// Taking the original back keeps the credit but hides its title.
	author.call("PUT", "/resources/"+id+"/visibility", `{"visibility":"private"}`, http.StatusNoContent)
	origin = reader.call("GET", "/resources/"+forkID, "", http.StatusOK)["forkedFrom"].(map[string]any)
	if origin["username"] != handle || origin["title"] != "" || origin["resourceId"] != "" {
		t.Errorf("origin after unpublish = %v", origin)
	}

	// Deleting the author leaves the fork intact.
	author.call("DELETE", "/me", `{"password":"long-enough-password"}`, http.StatusNoContent)
	origin = reader.call("GET", "/resources/"+forkID, "", http.StatusOK)["forkedFrom"].(map[string]any)
	if origin["username"] != "" {
		t.Errorf("deleted author still named: %v", origin)
	}

	reader.call("PATCH", "/me", `{"name":"Reader","username":"No Spaces!"}`, http.StatusUnprocessableEntity)
}
