import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Shimmer } from "@/components/ui/shimmer";
import { AuthForm } from "@/features/auth/auth-form";

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };

async function Reset({ searchParams }: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return (
      <p className="text-sm">
        This link is incomplete.{" "}
        <Link href="/forgot-password" className="text-accent underline">
          Request a new one
        </Link>
        .
      </p>
    );
  }
  return <AuthForm flow="reset" token={token} />;
}

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">Choose a new password</h1>
      <Suspense fallback={<Shimmer className="h-28" />}>
        <Reset searchParams={searchParams} />
      </Suspense>
    </>
  );
}
