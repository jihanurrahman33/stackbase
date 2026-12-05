// Package route hands every /api/v1 request to the Go router (Adapter): Next.js
// owns the URL space, internal/httpapi owns the endpoints.
package route

import (
	"net/http"

	"github.com/jihanurrahman33/stackbase/internal/app"
)

const MaxDuration = 20

func GET(w http.ResponseWriter, r *http.Request)    { app.Serve(w, r) }
func POST(w http.ResponseWriter, r *http.Request)   { app.Serve(w, r) }
func PUT(w http.ResponseWriter, r *http.Request)    { app.Serve(w, r) }
func PATCH(w http.ResponseWriter, r *http.Request)  { app.Serve(w, r) }
func DELETE(w http.ResponseWriter, r *http.Request) { app.Serve(w, r) }
