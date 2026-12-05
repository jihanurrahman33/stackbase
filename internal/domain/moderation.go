package domain

import (
	"context"
	"slices"
	"time"
)

// Role grants abilities beyond managing one's own library.
type Role string

const (
	Member    Role = "member"
	Moderator Role = "moderator"
)

// Removal marks content a moderator took out of public view.
type Removal struct {
	At     time.Time `json:"at"`
	Reason string    `json:"reason"`
}

// Reasons a reader may give.
var Reasons = []string{"spam", "secrets", "harmful", "copyright", "other"}

// TargetType says what a report is about.
type TargetType string

const (
	TargetResource   TargetType = "resource"
	TargetCollection TargetType = "collection"
)

// NewReport is what a reader submits.
type NewReport struct {
	ReporterID string
	TargetType TargetType
	TargetID   string
	Reason     string
	Details    string
}

// Validate checks a submission.
func (r *NewReport) Validate() error {
	if r.TargetType != TargetResource && r.TargetType != TargetCollection {
		return Invalid("targetType", "Unknown kind of content.")
	}
	if !ValidID(r.TargetID) {
		return ErrNotFound
	}
	v := &Validator{}
	v.Check(slices.Contains(Reasons, r.Reason), "reason", "Choose a reason.")
	v.Text(r.Details, 0, 1000, "details", "Details")
	return v.Err()
}

// Report is an entry in the moderation queue.
type Report struct {
	ID         string     `json:"id"`
	TargetType TargetType `json:"targetType"`
	TargetID   string     `json:"targetId"`
	Title      string     `json:"title"`
	Snapshot   string     `json:"snapshot"`
	Author     string     `json:"author"`
	Reporter   string     `json:"reporter"`
	Reason     string     `json:"reason"`
	Details    string     `json:"details"`
	Status     string     `json:"status"`
	Public     bool       `json:"public"`
	CreatedAt  time.Time  `json:"createdAt"`
	ResolvedAt *time.Time `json:"resolvedAt"`
	ResolvedBy string     `json:"resolvedBy"`
}

// ReportPage is one slice of the queue.
type ReportPage struct {
	Items    []Report `json:"items"`
	Total    int      `json:"total"`
	Page     int      `json:"page"`
	PageSize int      `json:"pageSize"`
}

// TakedownOptions widens a removal.
type TakedownOptions struct {
	IncludeForks  bool `json:"includeForks"`
	SuspendAuthor bool `json:"suspendAuthor"`
}

// ModerationRepository persists reports and carries out decisions.
type ModerationRepository interface {
	// File records a report about someone else's public content.
	File(ctx context.Context, r NewReport) error
	Queue(ctx context.Context, open bool, page, pageSize int) (ReportPage, error)
	// Dismiss and Remove settle every open report about the same target.
	Dismiss(ctx context.Context, moderatorID, reportID string) error
	Remove(ctx context.Context, moderatorID, reportID string, opts TakedownOptions) error
	// Restore lifts a takedown. The content stays private until its owner
	// publishes it again.
	Restore(ctx context.Context, moderatorID, reportID string) error
	Suspended(ctx context.Context) ([]Author, error)
	Unsuspend(ctx context.Context, username string) error
}
