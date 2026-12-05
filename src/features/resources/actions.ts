"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { api } from "@/lib/api/client";
import { toSearchParams } from "@/lib/api/queries";
import { LIBRARY_TAG } from "@/lib/api/tags";
import type { Kind, Page, Resource } from "@/lib/api/types";
import type { FormState } from "@/lib/form-state";
import { submit, text } from "@/lib/forms";
import { KINDS, resourceHref } from "./kinds";

/** Builds the kind-specific part of the payload from form fields (Strategy). */
const readDetails: Record<Kind, (form: FormData) => Record<string, string>> = {
  snippet: (form) => ({ language: text(form, "language"), code: text(form, "code") }),
  bookmark: (form) => ({ url: text(form, "url"), category: text(form, "category"), notes: text(form, "notes") }),
  note: (form) => ({ category: text(form, "category"), body: text(form, "body") }),
};

export async function saveResource(kind: Kind, id: string | null, _: FormState, form: FormData): Promise<FormState> {
  let saved: Resource | undefined;
  const state = await submit(form, async () => {
    saved = await api<Resource>(id ? `/resources/${id}` : "/resources", {
      method: id ? "PUT" : "POST",
      body: {
        kind,
        title: text(form, "title"),
        description: text(form, "description"),
        tags: text(form, "tags").split(",").filter((tag) => tag.trim()),
        details: readDetails[kind](form),
      },
    });
  });
  if (!saved) return state;
  updateTag(LIBRARY_TAG);
  redirect(resourceHref(saved));
}

export async function deleteResource(kind: Kind, id: string): Promise<void> {
  await api(`/resources/${id}`, { method: "DELETE" });
  updateTag(LIBRARY_TAG);
  redirect(`/${KINDS[kind].slug}`);
}

export async function setFavorite(id: string, favorite: boolean): Promise<void> {
  await api(`/resources/${id}/favorite`, { method: "PUT", body: { favorite } });
  updateTag(LIBRARY_TAG);
  refresh();
}

export async function recordAccess(id: string): Promise<void> {
  // Losing a "recently opened" entry is not worth surfacing an error for.
  await api(`/resources/${id}/access`, { method: "POST" }).catch(() => undefined);
}

export async function setMembership(resourceId: string, collectionId: string, member: boolean): Promise<void> {
  await api(`/collections/${collectionId}/items/${resourceId}`, { method: member ? "PUT" : "DELETE" });
  updateTag(LIBRARY_TAG);
  refresh();
}

export async function quickSearch(q: string): Promise<Resource[]> {
  if (!q.trim()) return [];
  const page = await api<Page<Resource>>(`/resources?${toSearchParams({ q, pageSize: 8 })}`);
  return page.items;
}
