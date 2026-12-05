import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

/** Inside the app shell, which already provides the main landmark. */
export default function AppNotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-extrabold">This page is not in the stack</h1>
      <p className="text-muted mt-2">It may have been deleted, or the address has a typo.</p>
      <Link href="/dashboard" className={buttonClass({}, "mt-6")}>
        Go to your dashboard
      </Link>
    </div>
  );
}
