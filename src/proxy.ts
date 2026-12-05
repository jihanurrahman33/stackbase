import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";

/**
 * An optimistic gate: it only checks that a session cookie exists. The Go API
 * is the authority and rejects stale or forged tokens on every request.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/snippets/:path*",
    "/bookmarks/:path*",
    "/notes/:path*",
    "/collections/:path*",
    "/favorites/:path*",
    "/search/:path*",
    "/settings/:path*",
    "/moderation/:path*",
  ],
};
