package application

import (
	"context"
	"strings"
	"time"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// Moderation handles reports from readers and decisions by moderators. Every
// method past Report refuses anyone who is not a moderator.
type Moderation struct {
	Reports domain.ModerationRepository
	Limiter domain.RateLimiter
}

// Report files a complaint about public content.
func (m *Moderation) Report(ctx context.Context, user *domain.User, r domain.NewReport) error {
	r.ReporterID, r.Details = user.ID, strings.TrimSpace(r.Details)
	if err := r.Validate(); err != nil {
		return err
	}
	allowed, err := m.Limiter.Allow(ctx, "report:"+user.ID, 20, 24*time.Hour)
	if err != nil {
		return err
	}
	if !allowed {
		return domain.ErrRateLimited
	}
	return m.Reports.File(ctx, r)
}

// Queue lists open or settled reports.
func (m *Moderation) Queue(ctx context.Context, user *domain.User, open bool, page int) (domain.ReportPage, error) {
	if err := requireModerator(user); err != nil {
		return domain.ReportPage{}, err
	}
	return m.Reports.Queue(ctx, open, min(max(page, 1), 10_000), 20)
}

// Dismiss closes a report without action.
func (m *Moderation) Dismiss(ctx context.Context, user *domain.User, reportID string) error {
	if err := m.decision(user, reportID); err != nil {
		return err
	}
	return m.Reports.Dismiss(ctx, user.ID, reportID)
}

// Remove takes the reported content out of public view.
func (m *Moderation) Remove(ctx context.Context, user *domain.User, reportID string, opts domain.TakedownOptions) error {
	if err := m.decision(user, reportID); err != nil {
		return err
	}
	return m.Reports.Remove(ctx, user.ID, reportID, opts)
}

// Restore lifts a takedown.
func (m *Moderation) Restore(ctx context.Context, user *domain.User, reportID string) error {
	if err := m.decision(user, reportID); err != nil {
		return err
	}
	return m.Reports.Restore(ctx, user.ID, reportID)
}

// Suspended lists authors who may not publish.
func (m *Moderation) Suspended(ctx context.Context, user *domain.User) ([]domain.Author, error) {
	if err := requireModerator(user); err != nil {
		return nil, err
	}
	return m.Reports.Suspended(ctx)
}

// Unsuspend lets an author publish again.
func (m *Moderation) Unsuspend(ctx context.Context, user *domain.User, username string) error {
	if err := requireModerator(user); err != nil {
		return err
	}
	return m.Reports.Unsuspend(ctx, domain.NormalizeUsername(username))
}

func (m *Moderation) decision(user *domain.User, reportID string) error {
	if err := requireModerator(user); err != nil {
		return err
	}
	if !domain.ValidID(reportID) {
		return domain.ErrNotFound
	}
	return nil
}

func requireModerator(user *domain.User) error {
	if user.Role != domain.Moderator {
		return domain.ErrForbidden
	}
	return nil
}

// mayPublish refuses authors who have had publishing suspended.
func mayPublish(user *domain.User, v domain.Visibility, removal *domain.Removal) error {
	if v != domain.Public {
		return nil
	}
	if user.PublishingSuspended {
		return &domain.Error{Code: domain.CodeForbidden, Message: "Publishing is suspended on your account."}
	}
	if removal != nil {
		return &domain.Error{Code: domain.CodeForbidden, Message: "A moderator removed this from public view."}
	}
	return nil
}
