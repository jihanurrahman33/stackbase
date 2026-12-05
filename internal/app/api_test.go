package app

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jihanurrahman33/stackbase/db"
	"github.com/jihanurrahman33/stackbase/internal/platform/migrate"
)

// client drives the real router against a real database.
type client struct {
	t     *testing.T
	h     http.Handler
	token string
}

func (c client) call(method, path, body string, wantStatus int) map[string]any {
	c.t.Helper()
	req := httptest.NewRequest(method, "/api/v1"+path, strings.NewReader(body))
	if c.token != "" {
		req.Header.Set("Authorization", "Bearer "+c.token)
	}
	rec := httptest.NewRecorder()
	c.h.ServeHTTP(rec, req)
	if rec.Code != wantStatus {
		c.t.Fatalf("%s %s = %d, want %d: %s", method, path, rec.Code, wantStatus, rec.Body)
	}
	var out map[string]any
	_ = json.Unmarshal(rec.Body.Bytes(), &out)
	return out
}

func newClient(t *testing.T, h http.Handler, email string) client {
	c := client{t: t, h: h}
	session := c.call("POST", "/auth/register",
		fmt.Sprintf(`{"name":"Ada","email":%q,"password":"long-enough-password"}`, email), http.StatusCreated)
	c.token = session["token"].(string)
	return c
}

func TestLibraryFlow(t *testing.T) {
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
	ownerEmail := fmt.Sprintf("owner-%d@example.com", run)
	strangerEmail := fmt.Sprintf("stranger-%d@example.com", run)
	t.Cleanup(func() {
		_, _ = pool.Exec(ctx, "DELETE FROM users WHERE email = ANY($1)", []string{ownerEmail, strangerEmail})
	})
	owner := newClient(t, router, ownerEmail)
	stranger := newClient(t, router, strangerEmail)

	client{t: t, h: router}.call("GET", "/resources", "", http.StatusUnauthorized)
	owner.call("POST", "/resources", `{"kind":"snippet","title":"","details":{}}`, http.StatusUnprocessableEntity)

	created := owner.call("POST", "/resources",
		`{"kind":"snippet","title":"Graceful shutdown","tags":["Go"],"details":{"language":"go","code":"signal.NotifyContext"}}`,
		http.StatusCreated)
	id := created["id"].(string)

	for _, query := range []string{"q=graceful", "q=NotifyCon", "tag=go", "language=go", "kind=snippet"} {
		if got := owner.call("GET", "/resources?"+query, "", http.StatusOK)["total"]; got != float64(1) {
			t.Errorf("search %s found %v, want 1", query, got)
		}
	}
	owner.call("PUT", "/resources/"+id+"/favorite", `{"favorite":true}`, http.StatusNoContent)
	owner.call("POST", "/resources/"+id+"/access", "", http.StatusNoContent)

	collection := owner.call("POST", "/collections", `{"name":"Go Backend"}`, http.StatusCreated)
	cid := collection["id"].(string)
	owner.call("PUT", "/collections/"+cid+"/items/"+id, "", http.StatusNoContent)
	owner.call("POST", "/collections", `{"name":"go backend"}`, http.StatusConflict)
	if got := owner.call("GET", "/resources?collection="+cid, "", http.StatusOK)["total"]; got != float64(1) {
		t.Errorf("collection holds %v, want 1", got)
	}
	owner.call("GET", "/dashboard", "", http.StatusOK)
	owner.call("GET", "/facets", "", http.StatusOK)

	// Another account must not see or touch any of it.
	stranger.call("GET", "/resources/"+id, "", http.StatusNotFound)
	stranger.call("DELETE", "/resources/"+id, "", http.StatusNotFound)
	stranger.call("PUT", "/collections/"+cid+"/items/"+id, "", http.StatusNotFound)
	stranger.call("GET", "/resources/not-an-id", "", http.StatusNotFound)

	owner.call("PUT", "/me/password", `{"currentPassword":"nope","newPassword":"another-long-password"}`, http.StatusUnprocessableEntity)
	owner.call("POST", "/auth/forgot-password", fmt.Sprintf(`{"email":%q}`, ownerEmail), http.StatusNoContent)
	owner.call("DELETE", "/resources/"+id, "", http.StatusNoContent)
	owner.call("POST", "/auth/logout", "", http.StatusNoContent)
	owner.call("GET", "/me", "", http.StatusUnauthorized)
}
