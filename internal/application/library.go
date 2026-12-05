package application

import (
	"context"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// Library manages resources and collections for their owner.
type Library struct {
	Resources   domain.ResourceRepository
	Collections domain.CollectionRepository
	Limiter     domain.RateLimiter
}

// Create validates and stores a new resource.
func (l *Library) Create(ctx context.Context, userID string, r *domain.Resource) error {
	r.UserID, r.Kind = userID, r.Details.Kind()
	if err := r.Prepare(); err != nil {
		return err
	}
	if err := l.Resources.Create(ctx, r); err != nil {
		return err
	}
	// Read it back so the response carries the stored defaults and author.
	stored, err := l.Resources.Get(ctx, userID, r.ID)
	if err != nil {
		return err
	}
	*r = *stored
	return nil
}

// Update replaces the editable content of a resource. Its kind cannot change.
func (l *Library) Update(ctx context.Context, userID, id string, input *domain.Resource) (*domain.Resource, error) {
	current, err := l.Get(ctx, userID, id)
	if err != nil {
		return nil, err
	}
	if input.Details.Kind() != current.Kind {
		return nil, domain.Invalid("kind", "A resource cannot change its type.")
	}
	current.Title, current.Description, current.Tags, current.Details =
		input.Title, input.Description, input.Tags, input.Details
	if err := current.Prepare(); err != nil {
		return nil, err
	}
	return current, l.Resources.Update(ctx, current)
}

// Get returns one resource.
func (l *Library) Get(ctx context.Context, userID, id string) (*domain.Resource, error) {
	if !domain.ValidID(id) {
		return nil, domain.ErrNotFound
	}
	return l.Resources.Get(ctx, userID, id)
}

// List returns a filtered page.
func (l *Library) List(ctx context.Context, userID string, f domain.Filter) (domain.Page, error) {
	f.Author = ""
	f.Normalize()
	if f.CollectionID != "" && !domain.ValidID(f.CollectionID) {
		return domain.Page{}, domain.ErrNotFound
	}
	return l.Resources.List(ctx, userID, f)
}

// Delete removes a resource.
func (l *Library) Delete(ctx context.Context, userID, id string) error {
	if !domain.ValidID(id) {
		return domain.ErrNotFound
	}
	return l.Resources.Delete(ctx, userID, id)
}

// SetFavorite stars or unstars a resource.
func (l *Library) SetFavorite(ctx context.Context, userID, id string, favorite bool) error {
	if !domain.ValidID(id) {
		return domain.ErrNotFound
	}
	return l.Resources.SetFavorite(ctx, userID, id, favorite)
}

// MarkAccessed records that the owner opened a resource.
func (l *Library) MarkAccessed(ctx context.Context, userID, id string) error {
	if !domain.ValidID(id) {
		return domain.ErrNotFound
	}
	return l.Resources.MarkAccessed(ctx, userID, id)
}

// CreateCollection validates and stores a collection.
func (l *Library) CreateCollection(ctx context.Context, userID string, c *domain.Collection) error {
	c.UserID = userID
	if err := c.Prepare(); err != nil {
		return err
	}
	return l.Collections.Create(ctx, c)
}

// Collection returns one collection.
func (l *Library) Collection(ctx context.Context, userID, id string) (*domain.Collection, error) {
	if !domain.ValidID(id) {
		return nil, domain.ErrNotFound
	}
	return l.Collections.Get(ctx, userID, id)
}

// UpdateCollection renames or re-describes a collection.
func (l *Library) UpdateCollection(ctx context.Context, userID, id string, input *domain.Collection) (*domain.Collection, error) {
	current, err := l.Collection(ctx, userID, id)
	if err != nil {
		return nil, err
	}
	current.Name, current.Description = input.Name, input.Description
	if err := current.Prepare(); err != nil {
		return nil, err
	}
	return current, l.Collections.Update(ctx, current)
}

// DeleteCollection removes the grouping, never the resources inside it.
func (l *Library) DeleteCollection(ctx context.Context, userID, id string) error {
	if !domain.ValidID(id) {
		return domain.ErrNotFound
	}
	return l.Collections.Delete(ctx, userID, id)
}

// SetMembership adds a resource to, or removes it from, a collection.
func (l *Library) SetMembership(ctx context.Context, userID, collectionID, resourceID string, member bool) error {
	if !domain.ValidID(collectionID) || !domain.ValidID(resourceID) {
		return domain.ErrNotFound
	}
	if member {
		return l.Collections.Add(ctx, userID, collectionID, resourceID)
	}
	return l.Collections.Remove(ctx, userID, collectionID, resourceID)
}

// Dashboard is the overview of a library.
type Dashboard struct {
	Counts      domain.Counts       `json:"counts"`
	Recent      []domain.Resource   `json:"recent"`
	Favorites   []domain.Resource   `json:"favorites"`
	Accessed    []domain.Resource   `json:"accessed"`
	Collections []domain.Collection `json:"collections"`
}

// Dashboard gathers the overview.
func (l *Library) Dashboard(ctx context.Context, userID string) (*Dashboard, error) {
	var d Dashboard
	var err error
	if d.Counts, err = l.Resources.Counts(ctx, userID); err != nil {
		return nil, err
	}
	lists := []struct {
		into   *[]domain.Resource
		filter domain.Filter
	}{
		{&d.Recent, domain.Filter{Sort: domain.SortCreated}},
		{&d.Favorites, domain.Filter{FavoriteOnly: true, Sort: domain.SortUpdated}},
		{&d.Accessed, domain.Filter{AccessedOnly: true, Sort: domain.SortAccessed}},
	}
	for _, list := range lists {
		list.filter.PageSize = 5
		page, err := l.List(ctx, userID, list.filter)
		if err != nil {
			return nil, err
		}
		*list.into = page.Items
	}
	if d.Collections, err = l.Collections.List(ctx, userID); err != nil {
		return nil, err
	}
	d.Collections = d.Collections[:min(len(d.Collections), 6)]
	return &d, nil
}
