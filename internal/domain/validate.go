package domain

import (
	"fmt"
	"net/mail"
	"net/url"
	"regexp"
	"strings"
	"unicode/utf8"
)

// Validator collects field problems so a form can show all of them at once.
type Validator struct{ fields map[string]string }

// Check records message against field when ok is false. The first problem per
// field wins.
func (v *Validator) Check(ok bool, field, message string) {
	if ok {
		return
	}
	if v.fields == nil {
		v.fields = map[string]string{}
	}
	if _, seen := v.fields[field]; !seen {
		v.fields[field] = message
	}
}

// Text checks that value has between min and max characters.
func (v *Validator) Text(value string, min, max int, field, label string) {
	n := utf8.RuneCountInString(value)
	if min > 0 {
		v.Check(n >= min, field, fmt.Sprintf("%s needs at least %d character(s).", label, min))
	}
	v.Check(n <= max, field, fmt.Sprintf("%s can be at most %d characters.", label, max))
}

// Email checks for a bare address such as dev@example.com.
func (v *Validator) Email(value, field string) {
	addr, err := mail.ParseAddress(value)
	v.Check(err == nil && addr.Address == value && len(value) <= 254, field, "Enter a valid email address.")
}

// WebURL only admits http and https, which keeps javascript: links out.
func (v *Validator) WebURL(value, field string) {
	u, err := url.Parse(value)
	ok := err == nil && (u.Scheme == "http" || u.Scheme == "https") && u.Host != "" && len(value) <= 2000
	v.Check(ok, field, "Enter a full web address starting with http:// or https://.")
}

// Err returns nil when every check passed.
func (v *Validator) Err() error {
	if len(v.fields) == 0 {
		return nil
	}
	return &Error{Code: CodeValidation, Message: "Some fields need attention.", Fields: v.fields}
}

var uuidPattern = regexp.MustCompile(`^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$`)

// ValidID reports whether s looks like an identifier we issued.
func ValidID(s string) bool { return uuidPattern.MatchString(s) }

// NormalizeTags lower-cases, hyphenates and de-duplicates tags, keeping order.
func NormalizeTags(tags []string) []string {
	out := make([]string, 0, len(tags))
	seen := map[string]bool{}
	for _, tag := range tags {
		tag = strings.Join(strings.Fields(strings.ToLower(strings.TrimPrefix(strings.TrimSpace(tag), "#"))), "-")
		if tag != "" && !seen[tag] {
			seen[tag] = true
			out = append(out, tag)
		}
	}
	return out
}
