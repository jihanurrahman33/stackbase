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
  visibility: Visibility;
  publishedAt: string | null;
  author: Author;
  forkedFrom: ForkOrigin | null;
  forkCount: number;
};

export type Visibility = "private" | "public";
export type Author = { username: string; name: string };
/** Empty strings mean the original is gone or no longer public. */
export type ForkOrigin = { username: string; sourceId: string; title: string; at: string };
export type Profile = { username: string; name: string; joinedAt: string; publicCount: number };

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
  publicItemCount: number;
  createdAt: string;
  updatedAt: string;
  visibility: Visibility;
  publishedAt: string | null;
  author: Author;
  forkedFrom: ForkOrigin | null;
  forkCount: number;
};

export type Dashboard = {
  counts: { snippets: number; bookmarks: number; notes: number; favorites: number; collections: number };
  recent: Resource[];
  favorites: Resource[];
  accessed: Resource[];
  collections: Collection[] | null;
};

export type User = { id: string; name: string; username: string; email: string; createdAt: string };
export type Session = { token: string; expiresAt: string; user: User };
