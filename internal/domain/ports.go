package domain

import (
	"context"
	"time"
)

// UserRepository persists accounts.
type UserRepository interface {
	Create(ctx context.Context, u *User) error
	ByEmail(ctx context.Context, email string) (*User, error)
	ByID(ctx context.Context, id string) (*User, error)
	UpdateProfile(ctx context.Context, id, name, username string) error
	Profile(ctx context.Context, username string) (*Profile, error)
	UpdatePassword(ctx context.Context, id, hash string) error
	Delete(ctx context.Context, id string) error
}

// SessionRepository persists sign-ins. Only token hashes are ever stored.
type SessionRepository interface {
	Create(ctx context.Context, userID string, tokenHash []byte, expires time.Time) error
	User(ctx context.Context, tokenHash []byte) (*User, error)
	Delete(ctx context.Context, tokenHash []byte) error
	// DeleteAll removes a user's sessions except keep, which may be nil.
	DeleteAll(ctx context.Context, userID string, keep []byte) error
}

// ResetRepository persists single-use password reset tokens.
type ResetRepository interface {
	Create(ctx context.Context, userID string, tokenHash []byte, expires time.Time) error
	// Consume deletes a live token and returns its owner.
	Consume(ctx context.Context, tokenHash []byte) (string, error)
}

// ResourceRepository persists library entries. Every method is owner-scoped.
type ResourceRepository interface {
	Create(ctx context.Context, r *Resource) error
	Update(ctx context.Context, r *Resource) error
	Delete(ctx context.Context, userID, id string) error
	Get(ctx context.Context, userID, id string) (*Resource, error)
	List(ctx context.Context, userID string, f Filter) (Page, error)
	SetFavorite(ctx context.Context, userID, id string, favorite bool) error
	MarkAccessed(ctx context.Context, userID, id string) error
	Facets(ctx context.Context, userID string, kind Kind) (Facets, error)
	Counts(ctx context.Context, userID string) (Counts, error)
	SetVisibility(ctx context.Context, userID, id string, v Visibility) error
	// Public and ListPublic only ever return public resources.
	Public(ctx context.Context, id string) (*Resource, error)
	ListPublic(ctx context.Context, f Filter) (Page, error)
	// Fork copies a public resource into userID's library, once. It returns the
	// id of the copy and whether this call made it.
	Fork(ctx context.Context, userID, sourceID string) (string, bool, error)
}

// CollectionRepository persists collections and their membership.
type CollectionRepository interface {
	Create(ctx context.Context, c *Collection) error
	Update(ctx context.Context, c *Collection) error
	Delete(ctx context.Context, userID, id string) error
	Get(ctx context.Context, userID, id string) (*Collection, error)
	List(ctx context.Context, userID string) ([]Collection, error)
	ContainingIDs(ctx context.Context, userID, resourceID string) ([]string, error)
	Add(ctx context.Context, userID, collectionID, resourceID string) error
	Remove(ctx context.Context, userID, collectionID, resourceID string) error
	// SetVisibility publishes or withdraws a collection. Publishing also
	// publishes the items in it at that moment.
	SetVisibility(ctx context.Context, userID, id string, v Visibility) error
	Public(ctx context.Context, id string) (*Collection, error)
	ListPublic(ctx context.Context, f Filter) (CollectionPage, error)
	// Fork copies a public collection and its public items, once. It returns the
	// id of the copy and whether this call made it.
	Fork(ctx context.Context, userID, sourceID string) (string, bool, error)
}

// RateLimiter counts attempts in a fixed window.
type RateLimiter interface {
	Allow(ctx context.Context, key string, limit int, window time.Duration) (bool, error)
}

// Message is a plain-text email.
type Message struct {
	To, Subject, Text string
}

// Mailer delivers email (Strategy: provider chosen from configuration).
type Mailer interface {
	Send(ctx context.Context, m Message) error
}
