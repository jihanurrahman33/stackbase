import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { getSessionToken } from "@/lib/session";
import { api, ApiError } from "./client";
import { LIBRARY_TAG } from "./tags";
import type { Author, Collection, Dashboard, Facets, Kind, Page, Profile, Report, Resource, User } from "./types";

type Result<T> = { ok: true; data: T } | { ok: false; status: number; message: string };

/**
 * Reads are cached privately: the result lives only in the visitor's browser
 * router cache, never in a shared server cache. Failures cross the cache
 * boundary as values because error classes do not survive it.
 */
async function read<T>(path: string): Promise<Result<T>> {
  "use cache: private";
  cacheTag(LIBRARY_TAG);
  try {
    const data = await api<T>(path);
    cacheLife({ stale: 60 });
    return { ok: true, data };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    cacheLife("seconds");
    return { ok: false, status: error.status, message: error.message };
  }
}

async function query<T>(path: string): Promise<T> {
  const result = await read<T>(path);
  if (result.ok) return result.data;
  if (result.status === 401) redirect("/login?expired=1");
  if (result.status === 404) notFound();
  throw new Error(result.message);
}

export type ResourceFilter = {
  kind?: Kind;
  q?: string;
  language?: string;
  category?: string;
  tag?: string;
  collection?: string;
  favorite?: boolean;
  author?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
};

export function toSearchParams(filter: ResourceFilter): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filter)) {
    if (value) params.set(key, String(value));
  }
  return params.toString();
}

export const getUser = () => query<User>("/me");

/** The signed-in user on public pages, where being signed out is not an error. */
export async function getOptionalUser(): Promise<User | null> {
  if (!(await getSessionToken())) return null;
  const result = await read<User>("/me");
  return result.ok ? result.data : null;
}
export const getDashboard = () => query<Dashboard>("/dashboard");

// Published content, readable without an account.
export const getFeed = (filter: ResourceFilter) => query<Page<Resource>>(`/public/resources?${toSearchParams(filter)}`);
export const getPublicResource = (id: string) => query<Resource>(`/public/resources/${encodeURIComponent(id)}`);
export const getPublicCollections = (filter: ResourceFilter) =>
  query<Page<Collection>>(`/public/collections?${toSearchParams(filter)}`);
export const getPublicCollection = (id: string) => query<Collection>(`/public/collections/${encodeURIComponent(id)}`);
export const getPublicCollectionItems = (id: string, filter: ResourceFilter) =>
  query<Page<Resource>>(`/public/collections/${encodeURIComponent(id)}/resources?${toSearchParams(filter)}`);
export const getReports = (status: "open" | "resolved", page: number) =>
  query<Page<Report>>(`/moderation/reports?status=${status}&page=${page}`);
export const getSuspended = () => query<Author[] | null>("/moderation/suspended").then((list) => list ?? []);
export const getProfile = (username: string) => query<Profile>(`/public/users/${encodeURIComponent(username)}`);
export const getResources = (filter: ResourceFilter) => query<Page<Resource>>(`/resources?${toSearchParams(filter)}`);
export const getResource = (id: string) => query<Resource>(`/resources/${encodeURIComponent(id)}`);
export const getFacets = (kind?: Kind) => query<Facets>(`/facets?kind=${kind ?? ""}`);
export const getCollections = () => query<Collection[] | null>("/collections").then((list) => list ?? []);
export const getCollection = (id: string) => query<Collection>(`/collections/${encodeURIComponent(id)}`);
export const getMemberships = (id: string) =>
  query<string[] | null>(`/resources/${encodeURIComponent(id)}/collections`).then((ids) => ids ?? []);
