package httpapi

import (
	"net/http"
	"strconv"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

func (a *API) report(w http.ResponseWriter, r *http.Request, who identity) error {
	var in struct {
		TargetType domain.TargetType `json:"targetType"`
		TargetID   string            `json:"targetId"`
		Reason     string            `json:"reason"`
		Details    string            `json:"details"`
	}
	if err := decode(w, r, &in); err != nil {
		return err
	}
	return noContent(w, a.Moderation.Report(r.Context(), who.user,
		domain.NewReport{TargetType: in.TargetType, TargetID: in.TargetID, Reason: in.Reason, Details: in.Details}))
}

func (a *API) queue(w http.ResponseWriter, r *http.Request, who identity) error {
	page, _ := strconv.Atoi(r.URL.Query().Get("page"))
	reports, err := a.Moderation.Queue(r.Context(), who.user, r.URL.Query().Get("status") != "resolved", page)
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, reports)
	return nil
}

func (a *API) dismissReport(w http.ResponseWriter, r *http.Request, who identity) error {
	return noContent(w, a.Moderation.Dismiss(r.Context(), who.user, r.PathValue("id")))
}

func (a *API) removeReported(w http.ResponseWriter, r *http.Request, who identity) error {
	var opts domain.TakedownOptions
	if err := decode(w, r, &opts); err != nil {
		return err
	}
	return noContent(w, a.Moderation.Remove(r.Context(), who.user, r.PathValue("id"), opts))
}

func (a *API) restoreReported(w http.ResponseWriter, r *http.Request, who identity) error {
	return noContent(w, a.Moderation.Restore(r.Context(), who.user, r.PathValue("id")))
}

func (a *API) suspended(w http.ResponseWriter, r *http.Request, who identity) error {
	authors, err := a.Moderation.Suspended(r.Context(), who.user)
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, authors)
	return nil
}

func (a *API) unsuspend(w http.ResponseWriter, r *http.Request, who identity) error {
	return noContent(w, a.Moderation.Unsuspend(r.Context(), who.user, r.PathValue("username")))
}
