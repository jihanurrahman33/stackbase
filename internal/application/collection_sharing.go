package application

import (
	"context"
	"time"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// SetCollectionVisibility publishes a collection and its items, or withdraws it.
func (l *Library) SetCollectionVisibility(ctx context.Context, user *domain.User, id string, v domain.Visibility) error {
	if err := v.Validate(); err != nil {
		return err
	}
	current, err := l.Collection(ctx, user.ID, id)
	if err != nil {
		return err
	}
	if err := mayPublish(user, v, current.Removal); err != nil {
		return err
	}
	return l.Collections.SetVisibility(ctx, user.ID, id, v)
}

// PublicCollection returns a shared collection as a visitor may see it.
func (l *Library) PublicCollection(ctx context.Context, id string) (*domain.Collection, error) {
	c, err := l.published(ctx, id)
	if err != nil {
		return nil, err
	}
	c.Anonymize()
	return c, nil
}

func (l *Library) published(ctx context.Context, id string) (*domain.Collection, error) {
	if !domain.ValidID(id) {
		return nil, domain.ErrNotFound
	}
	return l.Collections.Public(ctx, id)
}

// CollectionFeed lists shared collections.
func (l *Library) CollectionFeed(ctx context.Context, f domain.Filter) (domain.CollectionPage, error) {
	f.Author = domain.NormalizeUsername(f.Author)
	f.Normalize()
	if f.Sort != domain.SortForks && f.Sort != domain.SortTitle {
		f.Sort = domain.SortPublished
	}
	page, err := l.Collections.ListPublic(ctx, f)
	if err != nil {
		return page, err
	}
	for i := range page.Items {
		page.Items[i].Anonymize()
	}
	return page, nil
}

// PublicCollectionItems lists the public items of a shared collection. Items the
// owner keeps private stay out, even though they are filed in it.
func (l *Library) PublicCollectionItems(ctx context.Context, id string, f domain.Filter) (domain.Page, error) {
	if _, err := l.published(ctx, id); err != nil {
		return domain.Page{}, err
	}
	f.FavoriteOnly, f.AccessedOnly, f.Author, f.CollectionID = false, false, "", id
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

// ForkCollection copies someone else's shared collection into the caller's
// library. Forking it again returns the existing copy.
func (l *Library) ForkCollection(ctx context.Context, user *domain.User, sourceID string) (*domain.Collection, bool, error) {
	source, err := l.published(ctx, sourceID)
	if err != nil {
		return nil, false, err
	}
	if source.UserID == user.ID {
		return nil, false, domain.Invalid("collection", "This collection is already yours.")
	}
	allowed, err := l.Limiter.Allow(ctx, "fork-collection:"+user.ID, 15, time.Hour)
	if err != nil {
		return nil, false, err
	}
	if !allowed {
		return nil, false, domain.ErrRateLimited
	}
	id, created, err := l.Collections.Fork(ctx, user.ID, source.ID)
	if err != nil {
		return nil, false, err
	}
	fork, err := l.Collections.Get(ctx, user.ID, id)
	return fork, created, err
}
