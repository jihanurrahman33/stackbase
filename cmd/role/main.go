// Command role grants or revokes moderation rights. It is the only way to do so:
// email addresses are not verified, so nothing is granted by matching one.
//
//	DATABASE_URL=… go run ./cmd/role -email you@example.com -role moderator
package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"log/slog"
	"os"
	"time"

	"github.com/jihanurrahman33/stackbase/internal/domain"
	"github.com/jihanurrahman33/stackbase/internal/platform/database"
)

func main() {
	email := flag.String("email", "", "address of an existing account")
	role := flag.String("role", string(domain.Moderator), "moderator or member")
	flag.Parse()

	ctx, cancel := context.WithTimeout(context.Background(), time.Minute)
	err := run(ctx, domain.NormalizeEmail(*email), domain.Role(*role))
	cancel()
	if err != nil {
		slog.Error("role change failed", "error", err)
		os.Exit(1)
	}
}

func run(ctx context.Context, email string, role domain.Role) error {
	if email == "" || (role != domain.Moderator && role != domain.Member) {
		return errors.New("pass -email and -role moderator|member")
	}
	pool, err := database.Pool(ctx)
	if err != nil {
		return err
	}
	defer pool.Close()
	tag, err := pool.Exec(ctx, "UPDATE users SET role = $2 WHERE email = $1", email, string(role))
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return fmt.Errorf("no account with address %s", email)
	}
	slog.Info("role updated", "role", role)
	return nil
}
