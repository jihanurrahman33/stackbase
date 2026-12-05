import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme";

export function SiteNavbar() {
  return (
    <header className="border-line bg-paper/90 sticky top-0 z-20 border-b backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
        <Logo />
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <Link href="/login" className={buttonClass({ variant: "ghost", size: "sm" })}>
            Sign in
          </Link>
          <Link href="/register" className={buttonClass({ size: "sm" })}>
            Get started
          </Link>
        </div>
      </nav>
    </header>
  );
}
