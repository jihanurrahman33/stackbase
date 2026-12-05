package domain

import (
	"strings"
	"time"
	"unicode/utf8"
)

// Kind discriminates the three things a library can hold.
type Kind string

const (
	KindSnippet  Kind = "snippet"
	KindBookmark Kind = "bookmark"
	KindNote     Kind = "note"
)

// Details is the part of a resource that differs per kind (Strategy): each
// implementation owns its own normalisation, validation and searchable text.
type Details interface {
	Kind() Kind
	Normalize()
	Validate(v *Validator)
	SearchText() string
}

// NewDetails is the factory for empty details of a given kind.
func NewDetails(kind Kind) (Details, error) {
	switch kind {
	case KindSnippet:
		return &Snippet{}, nil
	case KindBookmark:
		return &Bookmark{}, nil
	case KindNote:
		return &Note{}, nil
	}
	return nil, Invalid("kind", "Choose snippet, bookmark or note.")
}

const maxContent = 100_000

// Snippet is a reusable piece of code.
type Snippet struct {
	Language string `json:"language"`
	Code     string `json:"code"`
}

func (*Snippet) Kind() Kind { return KindSnippet }

func (s *Snippet) Normalize() {
	s.Language = strings.ToLower(strings.TrimSpace(s.Language))
	if s.Language == "" {
		s.Language = "text"
	}
}

func (s *Snippet) Validate(v *Validator) {
	v.Text(s.Language, 1, 40, "language", "Language")
	v.Check(strings.TrimSpace(s.Code) != "", "code", "Paste or write some code.")
	v.Text(s.Code, 0, maxContent, "code", "Code")
}

func (s *Snippet) SearchText() string { return s.Language + "\n" + s.Code }

// Bookmark is a saved web resource with the reader's own notes.
type Bookmark struct {
	URL      string `json:"url"`
	Category string `json:"category"`
	Notes    string `json:"notes"`
}

func (*Bookmark) Kind() Kind { return KindBookmark }

func (b *Bookmark) Normalize() {
	b.URL = strings.TrimSpace(b.URL)
	b.Category = strings.TrimSpace(b.Category)
}

func (b *Bookmark) Validate(v *Validator) {
	v.WebURL(b.URL, "url")
	v.Text(b.Category, 0, 60, "category", "Category")
	v.Text(b.Notes, 0, 10_000, "notes", "Notes")
}

func (b *Bookmark) SearchText() string { return b.URL + "\n" + b.Category + "\n" + b.Notes }

// Note is a Markdown document.
type Note struct {
	Category string `json:"category"`
	Body     string `json:"body"`
}

func (*Note) Kind() Kind { return KindNote }

func (n *Note) Normalize() { n.Category = strings.TrimSpace(n.Category) }

func (n *Note) Validate(v *Validator) {
	v.Text(n.Category, 0, 60, "category", "Category")
	v.Check(strings.TrimSpace(n.Body) != "", "body", "Write something in the note.")
	v.Text(n.Body, 0, maxContent, "body", "Note")
}

func (n *Note) SearchText() string { return n.Category + "\n" + n.Body }

// Resource is one entry in a personal library.
type Resource struct {
	ID             string     `json:"id"`
	UserID         string     `json:"-"`
	Kind           Kind       `json:"kind"`
	Title          string     `json:"title"`
	Description    string     `json:"description"`
	Tags           []string   `json:"tags"`
	Favorite       bool       `json:"favorite"`
	Details        Details    `json:"details"`
	CreatedAt      time.Time  `json:"createdAt"`
	UpdatedAt      time.Time  `json:"updatedAt"`
	LastAccessedAt *time.Time `json:"lastAccessedAt"`
	Visibility     Visibility `json:"visibility"`
	PublishedAt    *time.Time `json:"publishedAt"`
	Author         Author     `json:"author"`
	// ForkedFrom is nil for original work.
	ForkedFrom *ForkOrigin `json:"forkedFrom"`
	ForkCount  int         `json:"forkCount"`
	// Removal is set after a moderator took this out of public view.
	Removal *Removal `json:"removal"`
}

// Anonymize removes what only the owner may know, for public readers.
func (r *Resource) Anonymize() {
	r.Favorite, r.LastAccessedAt = false, nil
}

// Prepare normalises user input and validates it.
func (r *Resource) Prepare() error {
	r.Title = strings.TrimSpace(r.Title)
	r.Description = strings.TrimSpace(r.Description)
	r.Tags = NormalizeTags(r.Tags)
	r.Details.Normalize()

	v := &Validator{}
	v.Text(r.Title, 1, 160, "title", "Title")
	v.Text(r.Description, 0, 500, "description", "Description")
	v.Check(len(r.Tags) <= 12, "tags", "Use at most 12 tags.")
	for _, tag := range r.Tags {
		v.Check(utf8.RuneCountInString(tag) <= 32, "tags", "Each tag can be at most 32 characters.")
	}
	r.Details.Validate(v)
	return v.Err()
}

// SearchText is everything full-text search should look at besides the title.
func (r *Resource) SearchText() string {
	return strings.Join([]string{r.Title, r.Description, strings.Join(r.Tags, " "), r.Details.SearchText()}, "\n")
}

// Sort orders a listing.
type Sort string

const (
	SortCreated  Sort = "created"
	SortUpdated  Sort = "updated"
	SortTitle    Sort = "title"
	SortAccessed Sort = "accessed"
	SortForks    Sort = "forks"
	// SortPublished orders the public feed.
	SortPublished Sort = "published"
)

// Filter describes which resources a listing wants. Zero values mean "any".
type Filter struct {
	Kind         Kind
	Query        string
	Language     string
	Category     string
	Tag          string
	CollectionID string
	FavoriteOnly bool
	AccessedOnly bool
	// Author narrows a public listing to one username.
	Author   string
	Sort     Sort
	Page     int
	PageSize int
}

// Normalize clamps paging and defaults the sort order.
func (f *Filter) Normalize() {
	f.Query = strings.TrimSpace(f.Query)
	if r := []rune(f.Query); len(r) > 200 {
		f.Query = string(r[:200])
	}
	f.Page = min(max(f.Page, 1), 10_000)
	if f.PageSize <= 0 {
		f.PageSize = 20
	}
	f.PageSize = min(f.PageSize, 100)
	switch f.Sort {
	case SortCreated, SortUpdated, SortTitle, SortAccessed, SortForks, SortPublished:
	default:
		f.Sort = SortCreated
	}
}

// Page is one slice of a larger result.
type Page struct {
	Items    []Resource `json:"items"`
	Total    int        `json:"total"`
	Page     int        `json:"page"`
	PageSize int        `json:"pageSize"`
}

// Facet is a value that can be filtered on, with how often it occurs.
type Facet struct {
	Value string `json:"value"`
	Count int    `json:"count"`
}

// Facets lists the filter values present in a library.
type Facets struct {
	Tags       []Facet `json:"tags"`
	Languages  []Facet `json:"languages"`
	Categories []Facet `json:"categories"`
}

// Counts summarises the size of a library.
type Counts struct {
	Snippets    int `json:"snippets"`
	Bookmarks   int `json:"bookmarks"`
	Notes       int `json:"notes"`
	Favorites   int `json:"favorites"`
	Collections int `json:"collections"`
}
