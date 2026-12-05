package postgres

import (
	"fmt"
	"strings"

	"github.com/jihanurrahman33/stackbase/internal/domain"
)

// spec accumulates WHERE conditions and their arguments (Specification /
// Builder). User input only ever travels as arguments, never as SQL text.
type spec struct {
	conds []string
	args  []any
}

// arg registers a value and returns its placeholder.
func (s *spec) arg(v any) string {
	s.args = append(s.args, v)
	return fmt.Sprintf("$%d", len(s.args))
}

func (s *spec) where(cond string) { s.conds = append(s.conds, cond) }

func (s *spec) sql() string { return " WHERE " + strings.Join(s.conds, " AND ") }

var likeEscaper = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)

var orderings = map[domain.Sort]string{
	domain.SortCreated:   "r.created_at DESC",
	domain.SortUpdated:   "r.updated_at DESC",
	domain.SortTitle:     "lower(r.title) ASC",
	domain.SortAccessed:  "r.last_accessed_at DESC NULLS LAST",
	domain.SortForks:     "fork_count DESC, r.created_at DESC",
	domain.SortPublished: "r.published_at DESC NULLS LAST",
}

// owned limits a query to one person's library.
func owned(userID string) *spec {
	s := &spec{}
	s.where("r.user_id = " + s.arg(userID))
	return s
}

// build adds a filter's conditions to a scope and chooses the ordering.
func build(s *spec, f domain.Filter) (orderBy string) {
	if f.Author != "" {
		s.where("u.username = " + s.arg(f.Author))
	}
	if f.Kind != "" {
		s.where("r.kind = " + s.arg(string(f.Kind)))
	}
	if f.FavoriteOnly {
		s.where("r.is_favorite")
	}
	if f.AccessedOnly {
		s.where("r.last_accessed_at IS NOT NULL")
	}
	if f.Tag != "" {
		s.where("r.tags @> ARRAY[" + s.arg(f.Tag) + "]::text[]")
	}
	if f.Language != "" {
		s.where("s.language = " + s.arg(f.Language))
	}
	if f.Category != "" {
		p := s.arg(f.Category)
		s.where("(b.category = " + p + " OR n.category = " + p + ")")
	}
	if f.CollectionID != "" {
		s.where("EXISTS (SELECT 1 FROM collection_resources cr WHERE cr.resource_id = r.id AND cr.collection_id = " + s.arg(f.CollectionID) + ")")
	}

	orderBy = orderings[f.Sort]
	if f.Query != "" {
		q := s.arg(f.Query)
		like := s.arg("%" + likeEscaper.Replace(f.Query) + "%")
		// Full-text matches whole words; ILIKE (trigram-indexed) catches fragments.
		s.where("(r.search @@ websearch_to_tsquery('simple', " + q + ") OR r.search_text ILIKE " + like + ")")
		orderBy = "(r.title ILIKE " + like + ") DESC, ts_rank(r.search, websearch_to_tsquery('simple', " + q + ")) DESC, " + orderBy
	}
	return " ORDER BY " + orderBy + ", r.id"
}
