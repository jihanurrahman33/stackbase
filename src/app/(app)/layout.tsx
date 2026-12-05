import Link from "next/link";
import { Suspense } from "react";
import { AppNav, NavList } from "@/components/layout/app-nav";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme";
import { SectionBoundary } from "@/components/ui/error-panel";
import { SubmitButton } from "@/components/ui/submit-button";
import { logout } from "@/features/auth/actions";
import { CommandPalette } from "@/features/search/command-palette";
import { getUser } from "@/lib/api/queries";

async function Account() {
  const user = await getUser();
  return (
    <div className="flex items-center gap-4 text-sm font-medium">
      {user.role === "moderator" && (
        <Link href="/moderation" className="underline underline-offset-4">
          Moderation
        </Link>
      )}
      <span className="hidden max-w-40 truncate lg:block">{user.name}</span>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#content" className="bg-mark text-mark-ink sr-only rounded px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">
        Skip to content
      </a>
      <header className="on-brand bg-brand text-white">
        <div className="mx-auto max-w-5xl px-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
            <Logo href="/dashboard" />
            <div className="order-last w-full md:order-none md:w-auto md:flex-1">
              <CommandPalette />
            </div>
            <div className="ml-auto flex items-center gap-3">
              <div>
                <SectionBoundary title="Account unavailable">
                  <Suspense fallback={<span className="block h-4 w-20 rounded bg-white/20" />}>
                    <Account />
                  </Suspense>
                </SectionBoundary>
              </div>
              <form action={logout}>
                <SubmitButton variant="onBrand" size="sm">
                  Sign out
                </SubmitButton>
              </form>
            </div>
          </div>
          <nav aria-label="Library">
            <Suspense fallback={<NavList pathname="" />}>
              <AppNav />
            </Suspense>
          </nav>
        </div>
      </header>
      <main id="content" className="mx-auto w-full max-w-5xl flex-1 px-5 py-10">
        {children}
      </main>
      <footer className="border-line border-t">
        <div className="text-muted mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-4 text-sm">
          <span>Your knowledge. Your stack. One place.</span>
          <ThemeToggle />
        </div>
      </footer>
    </>
  );
}
