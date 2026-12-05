"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api/client";
import { LIBRARY_TAG } from "@/lib/api/tags";
import type { Resource, Visibility } from "@/lib/api/types";
import { getSessionToken } from "@/lib/session";
import { resourceHref } from "../resources/kinds";

export async function setVisibility(id: string, visibility: Visibility): Promise<void> {
  await api(`/resources/${id}/visibility`, { method: "PUT", body: { visibility } });
  updateTag(LIBRARY_TAG);
  refresh();
}

export async function forkResource(id: string): Promise<void> {
  if (!(await getSessionToken())) redirect("/login");
  let fork: Resource;
  try {
    fork = await api<Resource>(`/resources/${encodeURIComponent(id)}/fork`, { method: "POST" });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login?expired=1");
    throw error;
  }
  updateTag(LIBRARY_TAG);
  redirect(resourceHref(fork));
}
