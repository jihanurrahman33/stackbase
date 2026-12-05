// Package httpapi adapts HTTP to the application's use cases.
package httpapi

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

const maxBody = 512 << 10

type errorBody struct {
	Code    domain.Code       `json:"code"`
	Message string            `json:"message"`
	Fields  map[string]string `json:"fields,omitempty"`
}

var statuses = map[domain.Code]int{
	domain.CodeValidation:     http.StatusUnprocessableEntity,
	domain.CodeUnauthorized:   http.StatusUnauthorized,
	domain.CodeNotFound:       http.StatusNotFound,
	domain.CodeConflict:       http.StatusConflict,
	domain.CodeRateLimited:    http.StatusTooManyRequests,
	domain.CodeForbidden:      http.StatusForbidden,
	domain.CodeBadCredentials: http.StatusUnauthorized,
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(v); err != nil {
		slog.Error("encode response", "error", err)
	}
}

// writeError shows domain errors as they are and hides everything else.
func writeError(w http.ResponseWriter, r *http.Request, err error) {
	var de *domain.Error
	if errors.As(err, &de) {
		writeJSON(w, statuses[de.Code], map[string]errorBody{"error": {de.Code, de.Message, de.Fields}})
		return
	}
	slog.ErrorContext(r.Context(), "request failed", "method", r.Method, "path", r.URL.Path, "error", err)
	writeJSON(w, http.StatusInternalServerError, map[string]errorBody{
		"error": {Code: "internal", Message: "Something went wrong on our side. Please try again."},
	})
}

// Unavailable reports that the API could not start.
func Unavailable(w http.ResponseWriter, r *http.Request, err error) {
	writeError(w, r, err)
}

func decode(w http.ResponseWriter, r *http.Request, v any) error {
	r.Body = http.MaxBytesReader(w, r.Body, maxBody)
	if err := json.NewDecoder(r.Body).Decode(v); err != nil {
		return &domain.Error{Code: domain.CodeValidation, Message: "The request body is not valid JSON or is too large."}
	}
	return nil
}
