package httpapi

import (
	"net/http"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

func (a *API) feed(w http.ResponseWriter, r *http.Request) error {
	page, err := a.Library.Feed(r.Context(), readFilter(r))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, page)
	return nil
}

func (a *API) publicResource(w http.ResponseWriter, r *http.Request) error {
	res, err := a.Library.PublicResource(r.Context(), r.PathValue("id"))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, res)
	return nil
}

func (a *API) profile(w http.ResponseWriter, r *http.Request) error {
	p, err := a.Auth.Users.Profile(r.Context(), domain.NormalizeUsername(r.PathValue("username")))
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, p)
	return nil
}

func (a *API) setVisibility(w http.ResponseWriter, r *http.Request, who identity) error {
	var in struct {
		Visibility domain.Visibility `json:"visibility"`
	}
	if err := decode(w, r, &in); err != nil {
		return err
	}
	return noContent(w, a.Library.SetVisibility(r.Context(), who.user.ID, r.PathValue("id"), in.Visibility))
}

func (a *API) fork(w http.ResponseWriter, r *http.Request, who identity) error {
	res, created, err := a.Library.Fork(r.Context(), who.user, r.PathValue("id"))
	if err != nil {
		return err
	}
	status := http.StatusOK
	if created {
		status = http.StatusCreated
	}
	writeJSON(w, status, res)
	return nil
}
