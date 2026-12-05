// Package application implements Stackbase's use cases against domain ports.
package application

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"log/slog"
	"strings"
	"sync"
	"time"

	"github.com/jihanurrahman33/stackbase/internal/domain"
	"github.com/jihanurrahman33/stackbase/internal/security"
)

const (
	sessionTTL = 30 * 24 * time.Hour
	resetTTL   = time.Hour
)

// Session is a fresh sign-in. Token is shown once and never stored.
type Session struct {
	Token     string       `json:"token"`
	ExpiresAt time.Time    `json:"expiresAt"`
	User      *domain.User `json:"user"`
}

// Auth covers accounts, sessions and passwords.
type Auth struct {
	Users    domain.UserRepository
	Sessions domain.SessionRepository
	Resets   domain.ResetRepository
	Limiter  domain.RateLimiter
	Mailer   domain.Mailer
	AppURL   string
}

// Register creates an account and signs it in.
func (a *Auth) Register(ctx context.Context, name, email, password string) (*Session, error) {
	name, email = strings.TrimSpace(name), domain.NormalizeEmail(email)
	v := &domain.Validator{}
	v.Text(name, 1, 80, "name", "Name")
	v.Email(email, "email")
	domain.ValidatePassword(v, password, "password")
	if err := v.Err(); err != nil {
		return nil, err
	}
	if err := a.throttle(ctx, "register:"+email, 5, time.Hour); err != nil {
		return nil, err
	}
	if err := a.throttle(ctx, "register:all", 200, time.Hour); err != nil {
		return nil, err
	}

	hash, err := security.HashPassword(password)
	if err != nil {
		return nil, err
	}
	suffix := make([]byte, 3)
	if _, err := rand.Read(suffix); err != nil {
		return nil, err
	}
	username := domain.SuggestUsername(name, hex.EncodeToString(suffix))
	user := &domain.User{Name: name, Username: username, Email: email, PasswordHash: hash}
	if err := a.Users.Create(ctx, user); err != nil {
		return nil, err
	}
	return a.startSession(ctx, user)
}

// Login checks credentials without revealing whether the account exists.
func (a *Auth) Login(ctx context.Context, email, password string) (*Session, error) {
	email = domain.NormalizeEmail(email)
	if err := a.throttle(ctx, "login:"+email, 10, 15*time.Minute); err != nil {
		return nil, err
	}
	rejected := &domain.Error{Code: domain.CodeBadCredentials, Message: "Email or password is incorrect."}
	if len(password) > 512 {
		return nil, rejected
	}

	user, err := a.Users.ByEmail(ctx, email)
	switch {
	case errors.Is(err, domain.ErrNotFound):
		// Spend the same time as a real check to blunt account probing.
		_, _ = security.VerifyPassword(password, decoyHash())
		return nil, rejected
	case err != nil:
		return nil, err
	}
	ok, err := security.VerifyPassword(password, user.PasswordHash)
	if err != nil {
		return nil, err
	}
	if !ok {
		return nil, rejected
	}
	return a.startSession(ctx, user)
}

var decoyHash = sync.OnceValue(func() string {
	hash, _ := security.HashPassword("decoy-password-for-timing")
	return hash
})

// Authenticate resolves a bearer token to its user.
func (a *Auth) Authenticate(ctx context.Context, token string) (*domain.User, error) {
	if token == "" {
		return nil, domain.ErrUnauthorized
	}
	user, err := a.Sessions.User(ctx, security.HashToken(token))
	if errors.Is(err, domain.ErrNotFound) {
		return nil, domain.ErrUnauthorized
	}
	return user, err
}

// Logout ends one session.
func (a *Auth) Logout(ctx context.Context, token string) error {
	return a.Sessions.Delete(ctx, security.HashToken(token))
}

// ForgotPassword emails a reset link. It reports success for unknown addresses
// and delivery failures alike, so it cannot be used to discover accounts.
func (a *Auth) ForgotPassword(ctx context.Context, email string) error {
	email = domain.NormalizeEmail(email)
	v := &domain.Validator{}
	v.Email(email, "email")
	if err := v.Err(); err != nil {
		return err
	}
	if err := a.throttle(ctx, "forgot:"+email, 3, time.Hour); err != nil {
		return err
	}

	user, err := a.Users.ByEmail(ctx, email)
	if errors.Is(err, domain.ErrNotFound) {
		return nil
	}
	if err != nil {
		return err
	}
	token, hash, err := security.NewToken()
	if err != nil {
		return err
	}
	if err := a.Resets.Create(ctx, user.ID, hash, time.Now().Add(resetTTL)); err != nil {
		return err
	}
	msg := domain.Message{
		To:      user.Email,
		Subject: "Reset your Stackbase password",
		Text: fmt.Sprintf("Hi %s,\n\nUse this link within an hour to choose a new password:\n%s/reset-password?token=%s\n\n"+
			"If you did not ask for this, you can ignore this email.\n", user.Name, a.AppURL, token),
	}
	if err := a.Mailer.Send(ctx, msg); err != nil {
		slog.ErrorContext(ctx, "password reset email not delivered", "error", err)
	}
	return nil
}

// ResetPassword spends a reset token and signs the account out everywhere.
func (a *Auth) ResetPassword(ctx context.Context, token, password string) error {
	v := &domain.Validator{}
	domain.ValidatePassword(v, password, "password")
	if err := v.Err(); err != nil {
		return err
	}
	userID, err := a.Resets.Consume(ctx, security.HashToken(token))
	if errors.Is(err, domain.ErrNotFound) {
		return domain.Invalid("token", "This reset link is invalid or has expired. Request a new one.")
	}
	if err != nil {
		return err
	}
	return a.setPassword(ctx, userID, password, nil)
}

// ChangePassword keeps the current session and ends all others.
func (a *Auth) ChangePassword(ctx context.Context, user *domain.User, token, current, next string) error {
	if err := a.confirmPassword(ctx, user, current, "currentPassword"); err != nil {
		return err
	}
	v := &domain.Validator{}
	domain.ValidatePassword(v, next, "newPassword")
	if err := v.Err(); err != nil {
		return err
	}
	return a.setPassword(ctx, user.ID, next, security.HashToken(token))
}

// UpdateProfile changes the display name and public handle.
func (a *Auth) UpdateProfile(ctx context.Context, user *domain.User, name, username string) error {
	name, username = strings.TrimSpace(name), domain.NormalizeUsername(username)
	if username == "" {
		username = user.Username
	}
	v := &domain.Validator{}
	v.Text(name, 1, 80, "name", "Name")
	domain.ValidateUsername(v, username, "username")
	if err := v.Err(); err != nil {
		return err
	}
	if err := a.Users.UpdateProfile(ctx, user.ID, name, username); err != nil {
		return err
	}
	user.Name, user.Username = name, username
	return nil
}

// DeleteAccount removes the user and, by cascade, their whole library.
func (a *Auth) DeleteAccount(ctx context.Context, user *domain.User, password string) error {
	if err := a.confirmPassword(ctx, user, password, "password"); err != nil {
		return err
	}
	return a.Users.Delete(ctx, user.ID)
}

func (a *Auth) confirmPassword(ctx context.Context, user *domain.User, password, field string) error {
	if err := a.throttle(ctx, "confirm:"+user.ID, 10, 15*time.Minute); err != nil {
		return err
	}
	stored, err := a.Users.ByID(ctx, user.ID)
	if err != nil {
		return err
	}
	ok, err := security.VerifyPassword(password, stored.PasswordHash)
	if err != nil {
		return err
	}
	if !ok {
		return domain.Invalid(field, "That password is not correct.")
	}
	return nil
}

func (a *Auth) setPassword(ctx context.Context, userID, password string, keep []byte) error {
	hash, err := security.HashPassword(password)
	if err != nil {
		return err
	}
	if err := a.Users.UpdatePassword(ctx, userID, hash); err != nil {
		return err
	}
	return a.Sessions.DeleteAll(ctx, userID, keep)
}

func (a *Auth) startSession(ctx context.Context, user *domain.User) (*Session, error) {
	token, hash, err := security.NewToken()
	if err != nil {
		return nil, err
	}
	expires := time.Now().Add(sessionTTL)
	if err := a.Sessions.Create(ctx, user.ID, hash, expires); err != nil {
		return nil, err
	}
	return &Session{Token: token, ExpiresAt: expires, User: user}, nil
}

func (a *Auth) throttle(ctx context.Context, key string, limit int, window time.Duration) error {
	ok, err := a.Limiter.Allow(ctx, key, limit, window)
	if err != nil {
		return err
	}
	if !ok {
		return domain.ErrRateLimited
	}
	return nil
}
