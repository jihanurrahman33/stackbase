import "server-only";
import { redirect } from "next/navigation";
import { ApiError } from "./api/client";
import type { FormState } from "./form-state";

export function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

/** Echo submitted values so a rejected form keeps what was typed. Never passwords. */
function echo(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of form) {
    if (typeof value === "string" && !/password|token|^\$/i.test(key)) values[key] = value;
  }
  return values;
}

/**
 * Runs a mutation and turns expected API failures into form state. Unexpected
 * errors keep propagating to the nearest error boundary.
 */
export async function submit(form: FormData, run: () => Promise<string | void>): Promise<FormState> {
  try {
    const message = await run();
    return { ok: true, message: message ?? undefined };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    // An unauthorized answer on a signed-in form means the session ended.
    if (error.status === 401 && !error.message.includes("incorrect")) redirect("/login?expired=1");
    return { ok: false, message: error.message, fields: error.fields, values: echo(form) };
  }
}
