"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { api } from "@/lib/api/client";
import { LIBRARY_TAG } from "@/lib/api/tags";
import type { Session } from "@/lib/api/types";
import type { FormState } from "@/lib/form-state";
import { submit, text } from "@/lib/forms";
import { clearSession, setSession } from "@/lib/session";

async function signIn(path: "login" | "register", form: FormData): Promise<FormState> {
  let session: Session | undefined;
  const state = await submit(form, async () => {
    session = await api<Session>(`/auth/${path}`, {
      method: "POST",
      body: { name: text(form, "name"), email: text(form, "email"), password: text(form, "password") },
    });
  });
  if (!session) return state;
  await setSession(session.token, session.expiresAt);
  updateTag(LIBRARY_TAG);
  redirect("/dashboard");
}

export async function login(_: FormState, form: FormData) {
  return signIn("login", form);
}

export async function register(_: FormState, form: FormData) {
  return signIn("register", form);
}

export async function logout(): Promise<void> {
  // The cookie is cleared even if the server cannot be told.
  await api("/auth/logout", { method: "POST" }).catch(() => undefined);
  await clearSession();
  updateTag(LIBRARY_TAG);
  redirect("/login");
}

export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  return submit(form, async () => {
    await api("/auth/forgot-password", { method: "POST", body: { email: text(form, "email") } });
    return "If an account exists for that address, a reset link is on its way.";
  });
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const state = await submit(form, async () => {
    await api("/auth/reset-password", {
      method: "POST",
      body: { token: text(form, "token"), password: text(form, "password") },
    });
  });
  if (!state.ok) return { ...state, message: state.fields?.token ?? state.message };
  await clearSession();
  redirect("/login?reset=1");
}
