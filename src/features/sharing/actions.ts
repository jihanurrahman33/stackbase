"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api/client";
import { LIBRARY_TAG } from "@/lib/api/tags";
import type { Collection, Resource, Visibility } from "@/lib/api/types";
import { getSessionToken } from "@/lib/session";
import { resourceHref } from "../resources/kinds";

export async function setVisibility(id: string, visibility: Visibility): Promise<void> {
  await api(`/resources/${id}/visibility`, { method: "PUT", body: { visibility } });
  updateTag(LIBRARY_TAG);
  refresh();
}

export async function setCollectionVisibility(id: string, visibility: Visibility): Promise<void> {
  await api(`/collections/${id}/visibility`, { method: "PUT", body: { visibility } });
  updateTag(LIBRARY_TAG);
  refresh();
}

/** Forks as the signed-in user, sending anyone else to sign in. */
async function fork<T>(path: string): Promise<T> {
  if (!(await getSessionToken())) redirect("/login");
  try {
    const copy = await api<T>(`${path}/fork`, { method: "POST" });
    updateTag(LIBRARY_TAG);
    return copy;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login?expired=1");
    throw error;
  }
}

export async function forkResource(id: string): Promise<void> {
  redirect(resourceHref(await fork<Resource>(`/resources/${encodeURIComponent(id)}`)));
}

export async function forkCollection(id: string): Promise<void> {
  const copy = await fork<Collection>(`/collections/${encodeURIComponent(id)}`);
  redirect(`/collections/${copy.id}`);
}
