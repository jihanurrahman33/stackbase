package domain

import (
	"errors"
	"slices"
	"testing"
)

func TestNormalizeTags(t *testing.T) {
	got := NormalizeTags([]string{" #Go ", "go", "System  Design", ""})
	if want := []string{"go", "system-design"}; !slices.Equal(got, want) {
		t.Fatalf("got %v, want %v", got, want)
	}
}

func TestResourcePrepare(t *testing.T) {
	tests := []struct {
		name    string
		details Details
		field   string
	}{
		{"valid snippet", &Snippet{Code: "fmt.Println()"}, ""},
		{"empty code", &Snippet{Code: "  "}, "code"},
		{"javascript url", &Bookmark{URL: "javascript:alert(1)"}, "url"},
		{"valid bookmark", &Bookmark{URL: "https://go.dev"}, ""},
		{"empty note", &Note{}, "body"},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			r := &Resource{Title: "Title", Details: tc.details}
			err := r.Prepare()
			if tc.field == "" {
				if err != nil {
					t.Fatalf("unexpected error: %v", err)
				}
				return
			}
			var de *Error
			if !errors.As(err, &de) || de.Fields[tc.field] == "" {
				t.Fatalf("want a problem on %q, got %v", tc.field, err)
			}
		})
	}
}

func TestFilterNormalize(t *testing.T) {
	f := Filter{Page: -3, PageSize: 10_000, Sort: "id; DROP TABLE"}
	f.Normalize()
	if f.Page != 1 || f.PageSize != 100 || f.Sort != SortCreated {
		t.Fatalf("not clamped: %+v", f)
	}
}
