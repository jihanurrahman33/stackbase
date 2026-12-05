// Package domain holds Stackbase's entities, rules and ports. It depends on
// nothing but the standard library.
package domain

import "errors"

// Code classifies a failure so adapters can translate it without string matching.
type Code string

const (
	CodeValidation   Code = "validation"
	CodeUnauthorized Code = "unauthorized"
	CodeNotFound     Code = "not_found"
	CodeConflict     Code = "conflict"
	CodeRateLimited  Code = "rate_limited"
	CodeForbidden    Code = "forbidden"
	// CodeBadCredentials is a rejected sign-in, as opposed to a missing session.
	CodeBadCredentials Code = "invalid_credentials"
)

// Error is a failure that is safe to show to the person using the product.
type Error struct {
	Code    Code
	Message string
	Fields  map[string]string
}

func (e *Error) Error() string { return string(e.Code) + ": " + e.Message }

// Is matches on Code, so errors.Is(err, ErrNotFound) works for any not-found.
func (e *Error) Is(target error) bool {
	var other *Error
	return errors.As(target, &other) && other.Code == e.Code
}

var (
	ErrForbidden    = &Error{Code: CodeForbidden, Message: "You are not allowed to do that."}
	ErrNotFound     = &Error{Code: CodeNotFound, Message: "That item does not exist, or it is not yours."}
	ErrUnauthorized = &Error{Code: CodeUnauthorized, Message: "Please sign in to continue."}
	ErrRateLimited  = &Error{Code: CodeRateLimited, Message: "Too many attempts. Wait a few minutes and try again."}
)

// Invalid builds a validation error for a single field.
func Invalid(field, message string) *Error {
	return &Error{Code: CodeValidation, Message: message, Fields: map[string]string{field: message}}
}

// Conflict builds a uniqueness error attached to a field.
func Conflict(field, message string) *Error {
	return &Error{Code: CodeConflict, Message: message, Fields: map[string]string{field: message}}
}
