import { Bookmark, Code2, NotebookPen, type LucideIcon } from "lucide-react";
import type { Kind } from "@/lib/api/types";

export type KindMeta = {
  kind: Kind;
  slug: "snippets" | "bookmarks" | "notes";
  singular: string;
  /** Singular, capitalised, for naming one entry. */
  label: string;
  plural: string;
  description: string;
  emptyHint: string;
  Icon: LucideIcon;
  tone: string;
};

/** The registry every screen consults instead of branching on kind. */
export const KINDS: Record<Kind, KindMeta> = {
  snippet: {
    kind: "snippet",
    slug: "snippets",
    singular: "snippet",
    label: "Snippet",
    plural: "Snippets",
    description: "Code you want to reuse without rewriting it.",
    emptyHint: "Save the helper you keep copying out of an old project.",
    Icon: Code2,
    tone: "text-accent",
  },
  bookmark: {
    kind: "bookmark",
    slug: "bookmarks",
    singular: "bookmark",
    label: "Bookmark",
    plural: "Bookmarks",
    description: "Docs, repositories, articles and tools worth returning to.",
    emptyHint: "Add the documentation page you search for every other week.",
    Icon: Bookmark,
    tone: "text-pine",
  },
  note: {
    kind: "note",
    slug: "notes",
    singular: "note",
    label: "Note",
    plural: "Notes",
    description: "Debugging stories, decisions and ideas, written in Markdown.",
    emptyHint: "Write down how you fixed that last stubborn bug.",
    Icon: NotebookPen,
    tone: "text-plum",
  },
};

export const ALL_KINDS = Object.values(KINDS);

export const kindFromSlug = (slug: string): KindMeta | undefined => ALL_KINDS.find((meta) => meta.slug === slug);

export const LANGUAGES = [
  "bash", "c", "cpp", "csharp", "css", "dart", "dockerfile", "go", "html", "java", "javascript", "json", "kotlin",
  "markdown", "php", "python", "ruby", "rust", "sql", "swift", "text", "tsx", "typescript", "yaml",
];

export const resourceHref = (resource: { kind: Kind; id: string }) => `/${KINDS[resource.kind].slug}/${resource.id}`;
