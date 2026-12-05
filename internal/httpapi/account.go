package httpapi

import "net/http"

type credentials struct {
	Name     string `json:"name"`
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (a *API) register(w http.ResponseWriter, r *http.Request) error {
	var in credentials
	if err := decode(w, r, &in); err != nil {
		return err
	}
	session, err := a.Auth.Register(r.Context(), in.Name, in.Email, in.Password)
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusCreated, session)
	return nil
}

func (a *API) login(w http.ResponseWriter, r *http.Request) error {
	var in credentials
	if err := decode(w, r, &in); err != nil {
		return err
	}
	session, err := a.Auth.Login(r.Context(), in.Email, in.Password)
	if err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, session)
	return nil
}

func (a *API) forgotPassword(w http.ResponseWriter, r *http.Request) error {
	var in credentials
	if err := decode(w, r, &in); err != nil {
		return err
	}
	if err := a.Auth.ForgotPassword(r.Context(), in.Email); err != nil {
		return err
	}
	w.WriteHeader(http.StatusNoContent)
	return nil
}

func (a *API) resetPassword(w http.ResponseWriter, r *http.Request) error {
	var in struct {
		Token    string `json:"token"`
		Password string `json:"password"`
	}
	if err := decode(w, r, &in); err != nil {
		return err
	}
	if err := a.Auth.ResetPassword(r.Context(), in.Token, in.Password); err != nil {
		return err
	}
	w.WriteHeader(http.StatusNoContent)
	return nil
}

func (a *API) logout(w http.ResponseWriter, r *http.Request, who identity) error {
	if err := a.Auth.Logout(r.Context(), who.token); err != nil {
		return err
	}
	w.WriteHeader(http.StatusNoContent)
	return nil
}

func (a *API) me(w http.ResponseWriter, _ *http.Request, who identity) error {
	writeJSON(w, http.StatusOK, who.user)
	return nil
}

func (a *API) updateProfile(w http.ResponseWriter, r *http.Request, who identity) error {
	var in credentials
	if err := decode(w, r, &in); err != nil {
		return err
	}
	if err := a.Auth.UpdateProfile(r.Context(), who.user, in.Name, in.Username); err != nil {
		return err
	}
	writeJSON(w, http.StatusOK, who.user)
	return nil
}

func (a *API) changePassword(w http.ResponseWriter, r *http.Request, who identity) error {
	var in struct {
		Current string `json:"currentPassword"`
		Next    string `json:"newPassword"`
	}
	if err := decode(w, r, &in); err != nil {
		return err
	}
	if err := a.Auth.ChangePassword(r.Context(), who.user, who.token, in.Current, in.Next); err != nil {
		return err
	}
	w.WriteHeader(http.StatusNoContent)
	return nil
}

func (a *API) deleteAccount(w http.ResponseWriter, r *http.Request, who identity) error {
	var in credentials
	if err := decode(w, r, &in); err != nil {
		return err
	}
	if err := a.Auth.DeleteAccount(r.Context(), who.user, in.Password); err != nil {
		return err
	}
	w.WriteHeader(http.StatusNoContent)
	return nil
}
