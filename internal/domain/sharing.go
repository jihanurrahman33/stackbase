package domain

import (
	"regexp"
	"strings"
	"time"
)

// Visibility decides who may read a resource.
type Visibility string

const (
	Private Visibility = "private"
	Public  Visibility = "public"
)

// Validate rejects anything but the two known values.
func (v Visibility) Validate() error {
	if v == Private || v == Public {
		return nil
	}
	return Invalid("visibility", "Choose private or public.")
}

// Author is the public face of an account. It never carries an email address.
type Author struct {
	Username string `json:"username"`
	Name     string `json:"name"`
}

// ForkOrigin credits where a forked resource came from.
type ForkOrigin struct {
	// Username is empty once the original account has been deleted.
	Username string `json:"username"`
	// ResourceID and Title are only set while the original is still public.
	ResourceID string    `json:"resourceId"`
	Title      string    `json:"title"`
	At         time.Time `json:"at"`
}

// Profile is what anyone may see about an author.
type Profile struct {
	Username    string    `json:"username"`
	Name        string    `json:"name"`
	JoinedAt    time.Time `json:"joinedAt"`
	PublicCount int       `json:"publicCount"`
}

var usernamePattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$`)

var nonSlug = regexp.MustCompile(`[^a-z0-9]+`)

// NormalizeUsername lower-cases and trims a handle.
func NormalizeUsername(s string) string {
	return strings.ToLower(strings.TrimPrefix(strings.TrimSpace(s), "@"))
}

// ValidateUsername checks a handle that will appear in URLs and credits.
func ValidateUsername(v *Validator, username, field string) {
	v.Check(usernamePattern.MatchString(username), field,
		"Use 3 to 32 letters, numbers or hyphens, starting and ending with a letter or number.")
}

// SuggestUsername builds a handle from a display name and a random suffix.
func SuggestUsername(name, suffix string) string {
	base := nonSlug.ReplaceAllString(strings.ToLower(name), "-")
	base = strings.Trim(base[:min(len(base), 20)], "-")
	if base == "" {
		base = "dev"
	}
	return base + "-" + suffix
}
