package domain

import (
	"strings"
	"time"
)

// User owns a private library.
type User struct {
	ID           string    `json:"id"`
	Name         string    `json:"name"`
	Username     string    `json:"username"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	CreatedAt    time.Time `json:"createdAt"`
}

// NormalizeEmail makes addresses comparable.
func NormalizeEmail(email string) string { return strings.ToLower(strings.TrimSpace(email)) }

// ValidatePassword favours length over composition rules.
func ValidatePassword(v *Validator, password, field string) {
	v.Text(password, 10, 128, field, "Password")
}

// Collection groups resources of any kind.
type Collection struct {
	ID          string    `json:"id"`
	UserID      string    `json:"-"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	ItemCount   int       `json:"itemCount"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

// Prepare normalises and validates a collection.
func (c *Collection) Prepare() error {
	c.Name = strings.TrimSpace(c.Name)
	c.Description = strings.TrimSpace(c.Description)
	v := &Validator{}
	v.Text(c.Name, 1, 80, "name", "Name")
	v.Text(c.Description, 0, 500, "description", "Description")
	return v.Err()
}
