import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getOptionalUser } from "@/lib/api/queries";

type Props = { guest: ReactNode; member: ReactNode; fallback: ReactNode };

async function Pick({ guest, member }: Omit<Props, "fallback">) {
  return (await getOptionalUser()) ? member : guest;
}

/**
 * Streams the right call to action into an otherwise static page. The fallback
 * should reserve space without guessing, so nobody sees the wrong button flash.
 */
export function BySession({ fallback, ...props }: Props) {
  return (
    <Suspense fallback={fallback}>
      <Pick {...props} />
    </Suspense>
  );
}

async function Redirect({ unless }: { unless?: Promise<Record<string, unknown>> }) {
  // An expired session must be allowed to reach the form again.
  if (unless && (await unless).expired) return null;
  if (await getOptionalUser()) redirect("/dashboard");
  return null;
}

/** Sends people who are already signed in past the sign-in forms. */
export function RedirectSignedIn({ searchParams }: { searchParams?: Promise<Record<string, unknown>> }) {
  return (
    <Suspense>
      <Redirect unless={searchParams} />
    </Suspense>
  );
}
