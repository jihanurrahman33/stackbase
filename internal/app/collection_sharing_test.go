package app

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jihanurrahman33/stackbase/db"
	"github.com/jihanurrahman33/stackbase/internal/platform/migrate"
)

func TestCollectionSharing(t *testing.T) {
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
	emails := []string{fmt.Sprintf("curator-%d@example.com", run), fmt.Sprintf("forker-%d@example.com", run)}
	t.Cleanup(func() { _, _ = pool.Exec(ctx, "DELETE FROM users WHERE email = ANY($1)", emails) })
	curator := newClient(t, router, emails[0])
	forker := newClient(t, router, emails[1])
	guest := client{t: t, h: router}

	snippet := curator.call("POST", "/resources",
		`{"kind":"snippet","title":"One","details":{"language":"go","code":"a()"}}`, http.StatusCreated)["id"].(string)
	note := curator.call("POST", "/resources",
		`{"kind":"note","title":"Two","details":{"body":"text"}}`, http.StatusCreated)["id"].(string)
	cid := curator.call("POST", "/collections", `{"name":"Shared Set"}`, http.StatusCreated)["id"].(string)
	curator.call("PUT", "/collections/"+cid+"/items/"+snippet, "", http.StatusNoContent)
	curator.call("PUT", "/collections/"+cid+"/items/"+note, "", http.StatusNoContent)

	public := "/public/collections/" + cid
	guest.call("GET", public, "", http.StatusNotFound)
	guest.call("GET", public+"/resources", "", http.StatusNotFound)
	forker.call("POST", "/collections/"+cid+"/fork", "", http.StatusNotFound)
	forker.call("PUT", "/collections/"+cid+"/visibility", `{"visibility":"public"}`, http.StatusNotFound)

	// Publishing shares what is in it now.
	curator.call("PUT", "/collections/"+cid+"/visibility", `{"visibility":"public"}`, http.StatusNoContent)
	if got := guest.call("GET", public+"/resources", "", http.StatusOK)["total"]; got != float64(2) {
		t.Fatalf("published items = %v, want 2", got)
	}

	// Filing something later does not publish it.
	late := curator.call("POST", "/resources",
		`{"kind":"note","title":"Secret","details":{"body":"hidden"}}`, http.StatusCreated)["id"].(string)
	curator.call("PUT", "/collections/"+cid+"/items/"+late, "", http.StatusNoContent)
	if got := guest.call("GET", public+"/resources", "", http.StatusOK)["total"]; got != float64(2) {
		t.Errorf("a later private item leaked: %v", got)
	}
	if got := guest.call("GET", public, "", http.StatusOK)["itemCount"]; got != float64(2) {
		t.Errorf("public item count = %v, want 2", got)
	}
	guest.call("GET", "/public/resources/"+late, "", http.StatusNotFound)

	// An item forked on its own is reused, and a clashing name gets a suffix.
	forker.call("POST", "/resources/"+snippet+"/fork", "", http.StatusCreated)
	forker.call("POST", "/collections", `{"name":"Shared Set"}`, http.StatusCreated)
	curator.call("POST", "/collections/"+cid+"/fork", "", http.StatusUnprocessableEntity)
	fork := forker.call("POST", "/collections/"+cid+"/fork", "", http.StatusCreated)
	forkID := fork["id"].(string)
	if fork["name"] != "Shared Set (fork 1)" || fork["itemCount"] != float64(2) || fork["visibility"] != "private" {
		t.Errorf("fork = %v", fork)
	}
	if fork["forkedFrom"].(map[string]any)["title"] != "Shared Set" {
		t.Errorf("credit = %v", fork["forkedFrom"])
	}
	if got := forker.call("GET", "/resources", "", http.StatusOK)["total"]; got != float64(2) {
		t.Errorf("forker holds %v items, want 2", got)
	}
	if again := forker.call("POST", "/collections/"+cid+"/fork", "", http.StatusOK)["id"]; again != forkID {
		t.Errorf("second fork made a new copy: %v", again)
	}

	curator.call("PUT", "/collections/"+cid+"/visibility", `{"visibility":"private"}`, http.StatusNoContent)
	guest.call("GET", public, "", http.StatusNotFound)
	origin := forker.call("GET", "/collections/"+forkID, "", http.StatusOK)["forkedFrom"].(map[string]any)
	if origin["title"] != "" || origin["username"] == "" {
		t.Errorf("origin after withdrawal = %v", origin)
	}
}
