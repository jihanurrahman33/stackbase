"use server";

import { refresh, updateTag } from "next/cache";
import { api } from "@/lib/api/client";
import { LIBRARY_TAG } from "@/lib/api/tags";
import type { TargetType } from "@/lib/api/types";
import type { FormState } from "@/lib/form-state";
import { submit, text } from "@/lib/forms";

export async function fileReport(targetType: TargetType, targetId: string, _: FormState, form: FormData): Promise<FormState> {
  return submit(form, async () => {
    await api("/reports", {
      method: "POST",
      body: { targetType, targetId, reason: text(form, "reason"), details: text(form, "details") },
    });
    return "Thanks. A moderator will look at it.";
  });
}

/** The API refuses anyone who is not a moderator; these only forward. */
async function decide(path: string, method: "POST" | "DELETE", body?: unknown): Promise<void> {
  await api(`/moderation/${path}`, { method, body });
  updateTag(LIBRARY_TAG);
  refresh();
}

export async function dismissReport(id: string): Promise<void> {
  await decide(`reports/${id}/dismiss`, "POST");
}

export async function removeReported(id: string, form: FormData): Promise<void> {
  await decide(`reports/${id}/remove`, "POST", {
    includeForks: form.get("includeForks") === "on",
    suspendAuthor: form.get("suspendAuthor") === "on",
  });
}

export async function restoreReported(id: string): Promise<void> {
  await decide(`reports/${id}/restore`, "POST");
}

export async function unsuspend(username: string): Promise<void> {
  await decide(`suspended/${encodeURIComponent(username)}`, "DELETE");
}
