package httpapi

import (
	"net/http"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

type collectionInput struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

func (a *API) listCollections(w http.ResponseWriter, r *http.Request, who identity) error {
	list, err := a.Library.Collections.List(r.Context(), who.user.ID)
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, list)
	return nil
}

func (a *API) createCollection(w http.ResponseWriter, r *http.Request, who identity) error {
	var in collectionInput
	if err := decode(w, r, &in); err != nil {
		return err
	}
	c := &domain.Collection{Name: in.Name, Description: in.Description}
	if err := a.Library.CreateCollection(r.Context(), who.user.ID, c); err != nil {
		return err
	}
	writeJSON(w, http.StatusCreated, c)
	return nil
}

func (a *API) getCollection(w http.ResponseWriter, r *http.Request, who identity) error {
	c, err := a.Library.Collection(r.Context(), who.user.ID, r.PathValue("id"))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, c)
	return nil
}

func (a *API) updateCollection(w http.ResponseWriter, r *http.Request, who identity) error {
	var in collectionInput
	if err := decode(w, r, &in); err != nil {
		return err
	}
	c, err := a.Library.UpdateCollection(r.Context(), who.user.ID, r.PathValue("id"),
		&domain.Collection{Name: in.Name, Description: in.Description})
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, c)
	return nil
}

func (a *API) deleteCollection(w http.ResponseWriter, r *http.Request, who identity) error {
	return noContent(w, a.Library.DeleteCollection(r.Context(), who.user.ID, r.PathValue("id")))
}

func (a *API) addToCollection(w http.ResponseWriter, r *http.Request, who identity) error {
	return noContent(w, a.Library.SetMembership(r.Context(), who.user.ID, r.PathValue("id"), r.PathValue("resourceId"), true))
}

func (a *API) removeFromCollection(w http.ResponseWriter, r *http.Request, who identity) error {
	return noContent(w, a.Library.SetMembership(r.Context(), who.user.ID, r.PathValue("id"), r.PathValue("resourceId"), false))
}

func (a *API) resourceCollections(w http.ResponseWriter, r *http.Request, who identity) error {
	id := r.PathValue("id")
	if !domain.ValidID(id) {
		return domain.ErrNotFound
	}
	ids, err := a.Library.Collections.ContainingIDs(r.Context(), who.user.ID, id)
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, ids)
	return nil
}
