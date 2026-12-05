// Package mail provides the available domain.Mailer strategies.
package mail

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"time"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// Config selects a strategy. Leave the API key empty until a provider is set up.
type Config struct {
	ResendAPIKey string
	From         string
	// RevealBodies logs message contents when no provider is configured. Only
	// enable it for local development: bodies contain reset links.
	RevealBodies bool
}

// New returns the Resend mailer when configured, and a logging stand-in if not.
func New(cfg Config) domain.Mailer {
	if cfg.ResendAPIKey != "" && cfg.From != "" {
		return &resend{key: cfg.ResendAPIKey, from: cfg.From, client: &http.Client{Timeout: 10 * time.Second}}
	}
	return logMailer{reveal: cfg.RevealBodies}
}

// ErrNotConfigured reports that a message could not be delivered.
var ErrNotConfigured = errors.New("mail: no provider configured (set RESEND_API_KEY and MAIL_FROM)")

type logMailer struct{ reveal bool }

func (l logMailer) Send(ctx context.Context, m domain.Message) error {
	if l.reveal {
		slog.InfoContext(ctx, "email (not delivered: no provider)", "subject", m.Subject, "body", m.Text)
		return nil
	}
	return ErrNotConfigured
}

type resend struct {
	key, from string
	client    *http.Client
}

func (r *resend) Send(ctx context.Context, m domain.Message) error {
	payload, err := json.Marshal(map[string]any{
		"from": r.from, "to": []string{m.To}, "subject": m.Subject, "text": m.Text,
	})
	if err != nil {
		return fmt.Errorf("mail: encode: %w", err)
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "https://api.resend.com/emails", bytes.NewReader(payload))
	if err != nil {
		return fmt.Errorf("mail: request: %w", err)
	}
	req.Header.Set("Authorization", "Bearer "+r.key)
	req.Header.Set("Content-Type", "application/json")

	res, err := r.client.Do(req)
	if err != nil {
		return fmt.Errorf("mail: send: %w", err)
	}
	defer res.Body.Close()
	if res.StatusCode >= 300 {
		detail, _ := io.ReadAll(io.LimitReader(res.Body, 512))
		return fmt.Errorf("mail: provider answered %d: %s", res.StatusCode, detail)
	}
	return nil
}
