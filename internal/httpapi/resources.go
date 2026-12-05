package httpapi

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

type resourceInput struct {
	Kind        domain.Kind     `json:"kind"`
	Title       string          `json:"title"`
	Description string          `json:"description"`
	Tags        []string        `json:"tags"`
	Details     json.RawMessage `json:"details"`
}

// readResource decodes a body whose details shape depends on its kind.
func readResource(w http.ResponseWriter, r *http.Request) (*domain.Resource, error) {
	var in resourceInput
	if err := decode(w, r, &in); err != nil {
		return nil, err
	}
	details, err := domain.NewDetails(in.Kind)
	if err != nil {
		return nil, err
	}
	if err := json.Unmarshal(in.Details, details); err != nil {
		return nil, domain.Invalid("details", "The details do not match this type.")
	}
	return &domain.Resource{Title: in.Title, Description: in.Description, Tags: in.Tags, Details: details}, nil
}

func readFilter(r *http.Request) domain.Filter {
	q := r.URL.Query()
	page, _ := strconv.Atoi(q.Get("page"))
	size, _ := strconv.Atoi(q.Get("pageSize"))
	return domain.Filter{
		Kind:         domain.Kind(q.Get("kind")),
		Query:        q.Get("q"),
		Language:     q.Get("language"),
		Category:     q.Get("category"),
		Tag:          q.Get("tag"),
		Author:       q.Get("author"),
		CollectionID: q.Get("collection"),
		FavoriteOnly: q.Get("favorite") == "true",
		Sort:         domain.Sort(q.Get("sort")),
		Page:         page,
		PageSize:     size,
	}
}

func (a *API) listResources(w http.ResponseWriter, r *http.Request, who identity) error {
	page, err := a.Library.List(r.Context(), who.user.ID, readFilter(r))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, page)
	return nil
}

func (a *API) createResource(w http.ResponseWriter, r *http.Request, who identity) error {
	res, err := readResource(w, r)
	if err != nil {
		return err
	}
	if err := a.Library.Create(r.Context(), who.user.ID, res); err != nil {
		return err
	}
	writeJSON(w, http.StatusCreated, res)
	return nil
}

func (a *API) getResource(w http.ResponseWriter, r *http.Request, who identity) error {
	res, err := a.Library.Get(r.Context(), who.user.ID, r.PathValue("id"))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, res)
	return nil
}

func (a *API) updateResource(w http.ResponseWriter, r *http.Request, who identity) error {
	input, err := readResource(w, r)
	if err != nil {
		return err
	}
	res, err := a.Library.Update(r.Context(), who.user.ID, r.PathValue("id"), input)
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, res)
	return nil
}

func (a *API) deleteResource(w http.ResponseWriter, r *http.Request, who identity) error {
	return noContent(w, a.Library.Delete(r.Context(), who.user.ID, r.PathValue("id")))
}

func (a *API) setFavorite(w http.ResponseWriter, r *http.Request, who identity) error {
	var in struct {
		Favorite bool `json:"favorite"`
	}
	if err := decode(w, r, &in); err != nil {
		return err
	}
	return noContent(w, a.Library.SetFavorite(r.Context(), who.user.ID, r.PathValue("id"), in.Favorite))
}

func (a *API) markAccessed(w http.ResponseWriter, r *http.Request, who identity) error {
	return noContent(w, a.Library.MarkAccessed(r.Context(), who.user.ID, r.PathValue("id")))
}

func (a *API) dashboard(w http.ResponseWriter, r *http.Request, who identity) error {
	d, err := a.Library.Dashboard(r.Context(), who.user.ID)
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, d)
	return nil
}

func (a *API) facets(w http.ResponseWriter, r *http.Request, who identity) error {
	f, err := a.Library.Resources.Facets(r.Context(), who.user.ID, domain.Kind(r.URL.Query().Get("kind")))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, f)
	return nil
}

// noContent answers 204 when a command succeeded.
func noContent(w http.ResponseWriter, err error) error {
	if err == nil {
		w.WriteHeader(http.StatusNoContent)
	}
	return err
}
