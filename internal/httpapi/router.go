package httpapi

import (
	"net/http"
	"time"

	"github.com/jihanurrahman33/stackbase/internal/application"
	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// API holds the use cases the endpoints call.
type API struct {
	Auth       *application.Auth
	Library    *application.Library
	Moderation *application.Moderation
}

// private resolves the bearer token before running h.
func (a *API) private(h authedHandler) http.Handler {
	return handler(func(w http.ResponseWriter, r *http.Request) error {
		token := bearer(r)
		user, err := a.Auth.Authenticate(r.Context(), token)
		if err != nil {
			return err
		}
		return h(w, r, identity{user: user, token: token})
	})
}

// Router maps every endpoint and wraps them in the shared middleware.
func (a *API) Router() http.Handler {
	mux := http.NewServeMux()
	const v1 = "/api/v1"

	mux.Handle("POST "+v1+"/auth/register", handler(a.register))
	mux.Handle("POST "+v1+"/auth/login", handler(a.login))
	mux.Handle("POST "+v1+"/auth/forgot-password", handler(a.forgotPassword))
	mux.Handle("POST "+v1+"/auth/reset-password", handler(a.resetPassword))
	mux.Handle("POST "+v1+"/auth/logout", a.private(a.logout))

	mux.Handle("GET "+v1+"/me", a.private(a.me))
	mux.Handle("PATCH "+v1+"/me", a.private(a.updateProfile))
	mux.Handle("DELETE "+v1+"/me", a.private(a.deleteAccount))
	mux.Handle("PUT "+v1+"/me/password", a.private(a.changePassword))

	// Anyone may read what owners have published.
	mux.Handle("GET "+v1+"/public/resources", handler(a.feed))
	mux.Handle("GET "+v1+"/public/resources/{id}", handler(a.publicResource))
	mux.Handle("GET "+v1+"/public/users/{username}", handler(a.profile))
	mux.Handle("PUT "+v1+"/resources/{id}/visibility", a.private(a.setVisibility))
	mux.Handle("POST "+v1+"/resources/{id}/fork", a.private(a.fork))

	mux.Handle("GET "+v1+"/public/collections", handler(a.collectionFeed))
	mux.Handle("GET "+v1+"/public/collections/{id}", handler(a.publicCollection))
	mux.Handle("GET "+v1+"/public/collections/{id}/resources", handler(a.publicCollectionItems))
	mux.Handle("PUT "+v1+"/collections/{id}/visibility", a.private(a.setCollectionVisibility))
	mux.Handle("POST "+v1+"/collections/{id}/fork", a.private(a.forkCollection))

	mux.Handle("POST "+v1+"/reports", a.private(a.report))
	mux.Handle("GET "+v1+"/moderation/reports", a.private(a.queue))
	mux.Handle("POST "+v1+"/moderation/reports/{id}/dismiss", a.private(a.dismissReport))
	mux.Handle("POST "+v1+"/moderation/reports/{id}/remove", a.private(a.removeReported))
	mux.Handle("POST "+v1+"/moderation/reports/{id}/restore", a.private(a.restoreReported))
	mux.Handle("GET "+v1+"/moderation/suspended", a.private(a.suspended))
	mux.Handle("DELETE "+v1+"/moderation/suspended/{username}", a.private(a.unsuspend))

	mux.Handle("GET "+v1+"/dashboard", a.private(a.dashboard))
	mux.Handle("GET "+v1+"/facets", a.private(a.facets))

	mux.Handle("GET "+v1+"/resources", a.private(a.listResources))
	mux.Handle("POST "+v1+"/resources", a.private(a.createResource))
	mux.Handle("GET "+v1+"/resources/{id}", a.private(a.getResource))
	mux.Handle("PUT "+v1+"/resources/{id}", a.private(a.updateResource))
	mux.Handle("DELETE "+v1+"/resources/{id}", a.private(a.deleteResource))
	mux.Handle("PUT "+v1+"/resources/{id}/favorite", a.private(a.setFavorite))
	mux.Handle("POST "+v1+"/resources/{id}/access", a.private(a.markAccessed))
	mux.Handle("GET "+v1+"/resources/{id}/collections", a.private(a.resourceCollections))

	mux.Handle("GET "+v1+"/collections", a.private(a.listCollections))
	mux.Handle("POST "+v1+"/collections", a.private(a.createCollection))
	mux.Handle("GET "+v1+"/collections/{id}", a.private(a.getCollection))
	mux.Handle("PUT "+v1+"/collections/{id}", a.private(a.updateCollection))
	mux.Handle("DELETE "+v1+"/collections/{id}", a.private(a.deleteCollection))
	mux.Handle("PUT "+v1+"/collections/{id}/items/{resourceId}", a.private(a.addToCollection))
	mux.Handle("DELETE "+v1+"/collections/{id}/items/{resourceId}", a.private(a.removeFromCollection))

	mux.Handle("/", handler(func(http.ResponseWriter, *http.Request) error {
		return &domain.Error{Code: domain.CodeNotFound, Message: "No such endpoint."}
	}))

	return chain(mux, requestLog, recoverer, privateHeaders, deadline(15*time.Second))
}
