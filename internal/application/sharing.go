package application

import (
	"context"
	"time"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// SetVisibility publishes a resource or takes it back.
func (l *Library) SetVisibility(ctx context.Context, user *domain.User, id string, v domain.Visibility) error {
	if err := v.Validate(); err != nil {
		return err
	}
	current, err := l.Get(ctx, user.ID, id)
	if err != nil {
		return err
	}
	if err := mayPublish(user, v, current.Removal); err != nil {
		return err
	}
	return l.Resources.SetVisibility(ctx, user.ID, id, v)
}

// PublicResource returns something its owner chose to share.
func (l *Library) PublicResource(ctx context.Context, id string) (*domain.Resource, error) {
	if !domain.ValidID(id) {
		return nil, domain.ErrNotFound
	}
	r, err := l.Resources.Public(ctx, id)
	if err != nil {
		return nil, err
	}
	r.Anonymize()
	return r, nil
}

// Feed lists public resources. Owner-only filters are discarded so they cannot
// be used to probe someone else's library.
func (l *Library) Feed(ctx context.Context, f domain.Filter) (domain.Page, error) {
	f.FavoriteOnly, f.AccessedOnly, f.CollectionID = false, false, ""
	f.Author = domain.NormalizeUsername(f.Author)
	f.Normalize()
	if f.Sort != domain.SortForks && f.Sort != domain.SortTitle {
		f.Sort = domain.SortPublished
	}
	page, err := l.Resources.ListPublic(ctx, f)
	if err != nil {
		return page, err
	}
	for i := range page.Items {
		page.Items[i].Anonymize()
	}
	return page, nil
}

// Fork copies someone else's public resource into the caller's library. Forking
// the same thing again returns the existing copy.
func (l *Library) Fork(ctx context.Context, user *domain.User, sourceID string) (*domain.Resource, bool, error) {
	source, err := l.PublicResource(ctx, sourceID)
	if err != nil {
		return nil, false, err
	}
	if source.UserID == user.ID {
		return nil, false, domain.Invalid("resource", "This is already in your library.")
	}
	allowed, err := l.Limiter.Allow(ctx, "fork:"+user.ID, 60, time.Hour)
	if err != nil {
		return nil, false, err
	}
	if !allowed {
		return nil, false, domain.ErrRateLimited
	}
	id, created, err := l.Resources.Fork(ctx, user.ID, source.ID)
	if err != nil {
		return nil, false, err
	}
	fork, err := l.Resources.Get(ctx, user.ID, id)
	return fork, created, err
}
