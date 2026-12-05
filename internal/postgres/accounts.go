// Package postgres implements the domain ports on top of pgx (Adapter).
package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// translate maps driver errors onto domain errors.
func translate(err error) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.ErrNotFound
	}
	return err
}

func isUniqueViolation(err error) bool {
	var pg *pgconn.PgError
	return errors.As(err, &pg) && pg.Code == "23505"
}

// affected turns "no row matched" into domain.ErrNotFound.
func affected(tag pgconn.CommandTag, err error) error {
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return domain.ErrNotFound
	}
	return nil
}

// Users implements domain.UserRepository.
type Users struct{ DB *pgxpool.Pool }

func (u Users) Create(ctx context.Context, user *domain.User) error {
	err := u.DB.QueryRow(ctx,
		`INSERT INTO users (name, username, email, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, created_at, role`,
		user.Name, user.Username, user.Email, user.PasswordHash).Scan(&user.ID, &user.CreatedAt, &user.Role)
	if isUniqueViolation(err) {
		return domain.Conflict("email", "An account with this email already exists.")
	}
	return err
}

const userColumns = "u.id, u.name, u.username, u.email, u.password_hash, u.created_at, u.role, u.publishing_suspended_at IS NOT NULL"

func scanUser(row pgx.Row) (*domain.User, error) {
	var user domain.User
	if err := row.Scan(&user.ID, &user.Name, &user.Username, &user.Email, &user.PasswordHash, &user.CreatedAt,
		&user.Role, &user.PublishingSuspended); err != nil {
		return nil, translate(err)
	}
	return &user, nil
}

func (u Users) ByEmail(ctx context.Context, email string) (*domain.User, error) {
	return scanUser(u.DB.QueryRow(ctx, "SELECT "+userColumns+" FROM users u WHERE u.email = $1", email))
}

func (u Users) ByID(ctx context.Context, id string) (*domain.User, error) {
	return scanUser(u.DB.QueryRow(ctx, "SELECT "+userColumns+" FROM users u WHERE u.id = $1", id))
}

func (u Users) UpdateProfile(ctx context.Context, id, name, username string) error {
	err := affected(u.DB.Exec(ctx, "UPDATE users SET name = $2, username = $3, updated_at = now() WHERE id = $1", id, name, username))
	if isUniqueViolation(err) {
		return domain.Conflict("username", "That username is taken.")
	}
	return err
}

func (u Users) Profile(ctx context.Context, username string) (*domain.Profile, error) {
	var p domain.Profile
	err := u.DB.QueryRow(ctx, `SELECT u.username, u.name, u.created_at,
		(SELECT count(*) FROM resources r WHERE r.user_id = u.id AND r.visibility = 'public')
		FROM users u WHERE u.username = $1`, username).Scan(&p.Username, &p.Name, &p.JoinedAt, &p.PublicCount)
	if err != nil {
		return nil, translate(err)
	}
	return &p, nil
}

func (u Users) UpdatePassword(ctx context.Context, id, hash string) error {
	return affected(u.DB.Exec(ctx, "UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1", id, hash))
}

func (u Users) Delete(ctx context.Context, id string) error {
	return affected(u.DB.Exec(ctx, "DELETE FROM users WHERE id = $1", id))
}

// Sessions implements domain.SessionRepository.
type Sessions struct{ DB *pgxpool.Pool }

func (s Sessions) Create(ctx context.Context, userID string, hash []byte, expires time.Time) error {
	_, err := s.DB.Exec(ctx, "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", hash, userID, expires)
	return err
}

func (s Sessions) User(ctx context.Context, hash []byte) (*domain.User, error) {
	return scanUser(s.DB.QueryRow(ctx, "SELECT "+userColumns+
		" FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > now()", hash))
}

func (s Sessions) Delete(ctx context.Context, hash []byte) error {
	_, err := s.DB.Exec(ctx, "DELETE FROM sessions WHERE token_hash = $1", hash)
	return err
}

func (s Sessions) DeleteAll(ctx context.Context, userID string, keep []byte) error {
	_, err := s.DB.Exec(ctx, "DELETE FROM sessions WHERE user_id = $1 AND ($2::bytea IS NULL OR token_hash <> $2)", userID, keep)
	return err
}

// Resets implements domain.ResetRepository.
type Resets struct{ DB *pgxpool.Pool }

// Create replaces any earlier token, so only the newest link works.
func (r Resets) Create(ctx context.Context, userID string, hash []byte, expires time.Time) error {
	return pgx.BeginFunc(ctx, r.DB, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, "DELETE FROM password_resets WHERE user_id = $1", userID); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, "INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", hash, userID, expires)
		return err
	})
}

func (r Resets) Consume(ctx context.Context, hash []byte) (string, error) {
	var userID string
	err := r.DB.QueryRow(ctx,
		"DELETE FROM password_resets WHERE token_hash = $1 AND expires_at > now() RETURNING user_id", hash).Scan(&userID)
	return userID, translate(err)
}

// RateLimiter implements domain.RateLimiter. Serverless instances share no
// memory, so the counter lives in the database.
type RateLimiter struct{ DB *pgxpool.Pool }

func (l RateLimiter) Allow(ctx context.Context, key string, limit int, window time.Duration) (bool, error) {
	var hits int
	err := l.DB.QueryRow(ctx, `
		INSERT INTO rate_limits AS r (key, window_start, hits) VALUES ($1, now(), 1)
		ON CONFLICT (key) DO UPDATE SET
			hits = CASE WHEN r.window_start < now() - $2::interval THEN 1 ELSE r.hits + 1 END,
			window_start = CASE WHEN r.window_start < now() - $2::interval THEN now() ELSE r.window_start END
		RETURNING hits`, key, window).Scan(&hits)
	return hits <= limit, err
}
