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

func TestModeration(t *testing.T) {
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
	emails := []string{
		fmt.Sprintf("mod-%d@example.com", run), fmt.Sprintf("spammer-%d@example.com", run), fmt.Sprintf("witness-%d@example.com", run),
	}
	t.Cleanup(func() { _, _ = pool.Exec(ctx, "DELETE FROM users WHERE email = ANY($1)", emails) })
	mod := newClient(t, router, emails[0])
	spammer := newClient(t, router, emails[1])
	witness := newClient(t, router, emails[2])
	guest := client{t: t, h: router}
	if _, err := pool.Exec(ctx, "UPDATE users SET role = 'moderator' WHERE email = $1", emails[0]); err != nil {
		t.Fatal(err)
	}

	publish := func(title string) string {
		id := spammer.call("POST", "/resources",
			fmt.Sprintf(`{"kind":"note","title":%q,"details":{"body":"buy now"}}`, title), http.StatusCreated)["id"].(string)
		spammer.call("PUT", "/resources/"+id+"/visibility", `{"visibility":"public"}`, http.StatusNoContent)
		return id
	}
	bad, other := publish("Bad"), publish("Other")
	copyID := witness.call("POST", "/resources/"+bad+"/fork", "", http.StatusCreated)["id"].(string)
	witness.call("PUT", "/resources/"+copyID+"/visibility", `{"visibility":"public"}`, http.StatusNoContent)

	body := fmt.Sprintf(`{"targetType":"resource","targetId":%q,"reason":"spam","details":"ad"}`, bad)
	guest.call("POST", "/reports", body, http.StatusUnauthorized)
	spammer.call("POST", "/reports", body, http.StatusNotFound) // not your own
	witness.call("POST", "/reports", body, http.StatusNoContent)
	witness.call("POST", "/reports", body, http.StatusNoContent) // repeating is harmless
	witness.call("POST", "/reports", fmt.Sprintf(`{"targetType":"resource","targetId":%q,"reason":"rude"}`, bad), http.StatusUnprocessableEntity)

	witness.call("GET", "/moderation/reports", "", http.StatusForbidden)
	reportFor := func(target string) string {
		for _, item := range mod.call("GET", "/moderation/reports", "", http.StatusOK)["items"].([]any) {
			if r := item.(map[string]any); r["targetId"] == target {
				return r["id"].(string)
			}
		}
		t.Fatalf("no open report for %s", target)
		return ""
	}
	report := reportFor(bad)
	witness.call("POST", "/moderation/reports/"+report+"/remove", `{}`, http.StatusForbidden)

	mod.call("POST", "/moderation/reports/"+report+"/remove", `{"includeForks":true}`, http.StatusNoContent)
	guest.call("GET", "/public/resources/"+bad, "", http.StatusNotFound)
	guest.call("GET", "/public/resources/"+copyID, "", http.StatusNotFound)
	guest.call("GET", "/public/resources/"+other, "", http.StatusOK)
	if removal := spammer.call("GET", "/resources/"+bad, "", http.StatusOK)["removal"]; removal == nil {
		t.Error("the owner is not told about the takedown")
	}
	spammer.call("PUT", "/resources/"+bad+"/visibility", `{"visibility":"public"}`, http.StatusForbidden)
	// Filing it in a collection and publishing that must not bring it back.
	cid := spammer.call("POST", "/collections", `{"name":"Back door"}`, http.StatusCreated)["id"].(string)
	spammer.call("PUT", "/collections/"+cid+"/items/"+bad, "", http.StatusNoContent)
	spammer.call("PUT", "/collections/"+cid+"/visibility", `{"visibility":"public"}`, http.StatusNoContent)
	guest.call("GET", "/public/resources/"+bad, "", http.StatusNotFound)

	mod.call("POST", "/moderation/reports/"+report+"/restore", "", http.StatusNoContent)
	spammer.call("PUT", "/resources/"+bad+"/visibility", `{"visibility":"public"}`, http.StatusNoContent)

	// Suspension withdraws everything and blocks publishing until lifted.
	witness.call("POST", "/reports", fmt.Sprintf(`{"targetType":"collection","targetId":%q,"reason":"spam"}`, cid), http.StatusNoContent)
	mod.call("POST", "/moderation/reports/"+reportFor(cid)+"/remove", `{"suspendAuthor":true}`, http.StatusNoContent)
	guest.call("GET", "/public/resources/"+other, "", http.StatusNotFound)
	spammer.call("PUT", "/resources/"+other+"/visibility", `{"visibility":"public"}`, http.StatusForbidden)
	handle := spammer.call("GET", "/me", "", http.StatusOK)["username"].(string)
	mod.call("DELETE", "/moderation/suspended/"+handle, "", http.StatusNoContent)
	spammer.call("PUT", "/resources/"+other+"/visibility", `{"visibility":"public"}`, http.StatusNoContent)

	witness.call("POST", "/reports", fmt.Sprintf(`{"targetType":"resource","targetId":%q,"reason":"other"}`, other), http.StatusNoContent)
	mod.call("POST", "/moderation/reports/"+reportFor(other)+"/dismiss", "", http.StatusNoContent)
	guest.call("GET", "/public/resources/"+other, "", http.StatusOK)
}
