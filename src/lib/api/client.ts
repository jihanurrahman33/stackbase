import "server-only";
import { cookies } from "next/headers";
import { getSessionToken } from "@/lib/session";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: Record<string, string> = {},
    readonly code = "",
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Where the Go routes are served. Never derived from the request's Host header. */
function baseUrl(): string {
  if (process.env.API_BASE_URL) return process.env.API_BASE_URL;
  const host =
    process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL;
  return host ? `https://${host}` : `http://127.0.0.1:${process.env.PORT ?? 3000}`;
}

/** Lets server rendering reach a preview deployment behind Vercel Authentication. */
async function protectionHeaders(): Promise<Record<string, string>> {
  if (process.env.VERCEL_ENV !== "preview") return {};
  const headers: Record<string, string> = {};
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  if (bypass) headers["x-vercel-protection-bypass"] = bypass;
  const jwt = (await cookies()).get("_vercel_jwt")?.value;
  if (jwt) headers.cookie = `_vercel_jwt=${jwt}`;
  return headers;
}

type Options = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown };

/** The single way the web app talks to the API. */
export async function api<T = void>(path: string, { method = "GET", body }: Options = {}): Promise<T> {
  const token = await getSessionToken();
  let response: Response;
  try {
    response = await fetch(`${baseUrl()}/api/v1${path}`, {
      method,
      headers: {
        ...(await protectionHeaders()),
        ...(token && { authorization: `Bearer ${token}` }),
        ...(body !== undefined && { "content-type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
  } catch (cause) {
    console.error("API unreachable", path, cause);
    throw new ApiError(503, "Stackbase could not reach its server. Please try again.");
  }

  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const { message = "The request failed.", fields, code } = payload?.error ?? {};
    throw new ApiError(response.status, message, fields, code);
  }
  return payload as T;
}
