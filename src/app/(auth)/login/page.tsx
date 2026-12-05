import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/features/auth/auth-form";
import { RedirectSignedIn } from "@/features/auth/by-session";

export const metadata: Metadata = { title: "Sign in" };

async function Notice({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { expired, reset } = await searchParams;
  const message = reset ? "Password updated. Sign in with the new one." : expired ? "Your session ended. Please sign in again." : null;
  return message && <p className="bg-sunken mb-4 rounded-md px-3 py-2 text-sm">{message}</p>;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <RedirectSignedIn searchParams={searchParams} />
      <h1 className="mb-5 text-2xl font-bold">Sign in</h1>
      <Suspense>
        <Notice searchParams={searchParams} />
      </Suspense>
      <AuthForm flow="login" />
      <p className="text-muted mt-5 flex justify-between text-sm">
        <Link href="/forgot-password" className="hover:text-accent">
          Forgot password?
        </Link>
        <Link href="/register" className="hover:text-accent">
          Create account
        </Link>
      </p>
    </>
  );
}
