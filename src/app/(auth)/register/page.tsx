import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/features/auth/auth-form";
import { RedirectSignedIn } from "@/features/auth/by-session";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <RedirectSignedIn />
      <h1 className="text-2xl font-bold">Start your library</h1>
      <p className="text-muted mt-1 mb-5 text-sm">Only you can see what you save.</p>
      <AuthForm flow="register" />
      <p className="text-muted mt-5 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="text-accent underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
