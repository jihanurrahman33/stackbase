import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/features/auth/auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Start your library</h1>
      <p className="text-muted mt-1 mb-5 text-sm">Private to you. No feed, no followers.</p>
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
