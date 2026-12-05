package httpapi

import (
	"net/http"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

func (a *API) collectionFeed(w http.ResponseWriter, r *http.Request) error {
	page, err := a.Library.CollectionFeed(r.Context(), readFilter(r))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, page)
	return nil
}

func (a *API) publicCollection(w http.ResponseWriter, r *http.Request) error {
	c, err := a.Library.PublicCollection(r.Context(), r.PathValue("id"))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, c)
	return nil
}

func (a *API) publicCollectionItems(w http.ResponseWriter, r *http.Request) error {
	page, err := a.Library.PublicCollectionItems(r.Context(), r.PathValue("id"), readFilter(r))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, page)
	return nil
}

func (a *API) setCollectionVisibility(w http.ResponseWriter, r *http.Request, who identity) error {
	var in struct {
		Visibility domain.Visibility `json:"visibility"`
	}
	if err := decode(w, r, &in); err != nil {
		return err
	}
	return noContent(w, a.Library.SetCollectionVisibility(r.Context(), who.user.ID, r.PathValue("id"), in.Visibility))
}

func (a *API) forkCollection(w http.ResponseWriter, r *http.Request, who identity) error {
	c, created, err := a.Library.ForkCollection(r.Context(), who.user, r.PathValue("id"))
	if err != nil {
		return err
	}
	status := http.StatusOK
	if created {
		status = http.StatusCreated
	}
	writeJSON(w, status, c)
	return nil
}
