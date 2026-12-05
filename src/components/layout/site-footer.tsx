import Link from "next/link";
import { LogoMark } from "./logo";

export const REPOSITORY_URL = "https://github.com/jihanurrahman33/stackbase";

export function SiteFooter() {
  return (
    <footer className="border-line mt-auto border-t">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm">
        <p className="text-muted flex items-center gap-2">
          <LogoMark className="size-4" />
          Stackbase. Stop losing what you learn.
        </p>
        <nav aria-label="Footer" className="flex gap-5">
          <Link href="/login" className="hover:text-accent">
            Sign in
          </Link>
          <Link href="/register" className="hover:text-accent">
            Create account
          </Link>
          <a href={REPOSITORY_URL} className="hover:text-accent" rel="noreferrer">
            Source on GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
