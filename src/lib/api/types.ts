/** Wire types of the Go API. Keep in step with internal/domain. */
export type Kind = "snippet" | "bookmark" | "note";

export type SnippetDetails = { language: string; code: string };
export type BookmarkDetails = { url: string; category: string; notes: string };
export type NoteDetails = { category: string; body: string };

type Base = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  lastAccessedAt: string | null;
};

export type Resource =
  | (Base & { kind: "snippet"; details: SnippetDetails })
  | (Base & { kind: "bookmark"; details: BookmarkDetails })
  | (Base & { kind: "note"; details: NoteDetails });

export type Page<T> = { items: T[]; total: number; page: number; pageSize: number };

export type Facet = { value: string; count: number };
export type Facets = { tags: Facet[] | null; languages: Facet[] | null; categories: Facet[] | null };

export type Collection = {
  id: string;
  name: string;
  description: string;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
};

export type Dashboard = {
  counts: { snippets: number; bookmarks: number; notes: number; favorites: number; collections: number };
  recent: Resource[];
  favorites: Resource[];
  accessed: Resource[];
  collections: Collection[] | null;
};

export type User = { id: string; name: string; email: string; createdAt: string };
export type Session = { token: string; expiresAt: string; user: User };
