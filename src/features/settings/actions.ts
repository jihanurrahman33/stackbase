"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { api } from "@/lib/api/client";
import { LIBRARY_TAG } from "@/lib/api/tags";
import type { FormState } from "@/lib/form-state";
import { submit, text } from "@/lib/forms";
import { clearSession } from "@/lib/session";

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const state = await submit(form, async () => {
    await api("/me", { method: "PATCH", body: { name: text(form, "name"), username: text(form, "username") } });
    return "Profile saved.";
  });
  if (state.ok) {
    updateTag(LIBRARY_TAG);
    refresh();
  }
  return state;
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  return submit(form, async () => {
    await api("/me/password", {
      method: "PUT",
      body: { currentPassword: text(form, "currentPassword"), newPassword: text(form, "newPassword") },
    });
    return "Password changed. Other devices have been signed out.";
  });
}

export async function deleteAccount(_: FormState, form: FormData): Promise<FormState> {
  const state = await submit(form, async () => {
    await api("/me", { method: "DELETE", body: { password: text(form, "password") } });
  });
  if (!state.ok) return state;
  await clearSession();
  updateTag(LIBRARY_TAG);
  redirect("/");
}
