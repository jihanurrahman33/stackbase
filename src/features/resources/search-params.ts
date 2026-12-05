import { toSearchParams, type ResourceFilter } from "@/lib/api/queries";
import type { Kind } from "@/lib/api/types";

export type RawParams = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) || undefined;

/** Parses a page's query string into a filter. The API clamps anything odd. */
export function readFilter(params: RawParams, fixed: ResourceFilter = {}): ResourceFilter {
  return {
    q: one(params.q),
    kind: one(params.kind) as Kind | undefined,
    language: one(params.language),
    category: one(params.category),
    tag: one(params.tag),
    sort: one(params.sort),
    author: one(params.author),
    favorite: one(params.favorite) === "true",
    page: Math.max(1, Number.parseInt(one(params.page) ?? "1", 10) || 1),
    ...fixed,
  };
}

/** The URL of another page of the same listing. Fixed filters stay in the path. */
export function pageHref(path: string, params: RawParams, page: number): string {
  const filter = readFilter(params);
  return `${path}?${toSearchParams({ ...filter, page })}`;
}

export const isFiltered = (f: ResourceFilter) => Boolean(f.q || f.language || f.category || f.tag);
