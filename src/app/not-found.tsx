import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="m-auto px-6 py-24 text-center">
      <p className="text-accent font-mono text-sm">404</p>
      <h1 className="mt-2 text-3xl font-semibold">This page is not in the stack</h1>
      <p className="text-muted mt-2">It may have been deleted, or the address has a typo.</p>
      <Link href="/dashboard" className={buttonClass({}, "mt-6")}>
        Go to your dashboard
      </Link>
    </main>
  );
}
