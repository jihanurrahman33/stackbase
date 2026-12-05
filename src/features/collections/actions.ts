"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { api } from "@/lib/api/client";
import { LIBRARY_TAG } from "@/lib/api/tags";
import type { FormState } from "@/lib/form-state";
import { submit, text } from "@/lib/forms";

export async function saveCollection(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  const state = await submit(form, async () => {
    await api(id ? `/collections/${id}` : "/collections", {
      method: id ? "PUT" : "POST",
      body: { name: text(form, "name"), description: text(form, "description") },
    });
    return id ? "Saved." : "Collection created.";
  });
  if (!state.ok) return state;
  updateTag(LIBRARY_TAG);
  refresh();
  return state;
}

export async function deleteCollection(id: string): Promise<void> {
  await api(`/collections/${id}`, { method: "DELETE" });
  updateTag(LIBRARY_TAG);
  redirect("/collections");
}
