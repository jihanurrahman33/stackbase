package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"

	"github.com/jihanurrahman33/stackbase/internal/domain"
	"github.com/jihanurrahman33/stackbase/internal/httpapi"
	"github.com/jihanurrahman33/stackbase/internal/security"
)

const sampleDomain = "@samples.stackbase.invalid"

type member struct {
	user         *domain.User
	items        map[string]string
	collectionID string
}

// seedCommunity creates the sample accounts once. Their passwords are random
// and discarded, so nobody can sign in as them.
func seedCommunity(ctx context.Context, api *httpapi.API) error {
	_, err := api.Auth.Users.ByEmail(ctx, community[0].handle+sampleDomain)
	if err == nil {
		slog.Info("sample community already exists")
		return nil
	}
	if !errors.Is(err, domain.ErrNotFound) {
		return err
	}

	members := map[string]*member{}
	for _, p := range community {
		m, err := create(ctx, api, p)
		if err != nil {
			return fmt.Errorf("%s: %w", p.handle, err)
		}
		members[p.handle] = m
	}
	for _, plan := range forks {
		user := members[plan.by].user
		fork, _, err := api.Library.Fork(ctx, user, members[plan.from].items[plan.title])
		if err != nil {
			return fmt.Errorf("fork %q: %w", plan.title, err)
		}
		if plan.publish {
			if err := api.Library.SetVisibility(ctx, user, fork.ID, domain.Public); err != nil {
				return err
			}
		}
	}
	for _, plan := range collectionForks {
		if _, _, err := api.Library.ForkCollection(ctx, members[plan.by].user, members[plan.from].collectionID); err != nil {
			return fmt.Errorf("fork collection of %s: %w", plan.from, err)
		}
	}
	slog.Info("sample community created", "accounts", len(members))
	return nil
}

func create(ctx context.Context, api *httpapi.API, p persona) (*member, error) {
	password, _, err := security.NewToken()
	if err != nil {
		return nil, err
	}
	session, err := api.Auth.Register(ctx, p.name, p.handle+sampleDomain, password)
	if err != nil {
		return nil, err
	}
	if err := api.Auth.Logout(ctx, session.Token); err != nil {
		return nil, err
	}
	m := &member{user: session.User, items: map[string]string{}}
	if err := api.Auth.UpdateProfile(ctx, m.user, p.name, p.handle); err != nil {
		return nil, err
	}

	collection := p.collection
	if err := api.Library.CreateCollection(ctx, m.user.ID, &collection); err != nil {
		return nil, err
	}
	m.collectionID = collection.ID
	for _, e := range p.entries {
		r := &domain.Resource{Title: e.title, Description: e.description, Tags: e.tags, Details: e.details}
		if err := api.Library.Create(ctx, m.user.ID, r); err != nil {
			return nil, err
		}
		if err := api.Library.SetMembership(ctx, m.user.ID, collection.ID, r.ID, true); err != nil {
			return nil, err
		}
		m.items[e.title] = r.ID
	}
	return m, api.Library.SetCollectionVisibility(ctx, m.user, collection.ID, domain.Public)
}
