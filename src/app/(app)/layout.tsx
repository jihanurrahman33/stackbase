import { LogOut } from "lucide-react";
import { Suspense } from "react";
import { AppNav, NavList } from "@/components/layout/app-nav";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme";
import { SectionBoundary } from "@/components/ui/error-panel";
import { Shimmer } from "@/components/ui/shimmer";
import { SubmitButton } from "@/components/ui/submit-button";
import { logout } from "@/features/auth/actions";
import { CommandPalette } from "@/features/search/command-palette";
import { getUser } from "@/lib/api/queries";

async function Account() {
  const user = await getUser();
  return <span className="max-w-40 truncate text-sm font-medium">{user.name}</span>;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <a href="#content" className="bg-accent text-accent-ink sr-only rounded px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">
        Skip to content
      </a>
      <aside className="border-line bg-sunken flex flex-col gap-4 border-b p-3 md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:border-r md:border-b-0 md:p-4">
        <Logo href="/dashboard" />
        <nav aria-label="Library">
          <Suspense fallback={<NavList pathname="" />}>
            <AppNav />
          </Suspense>
        </nav>
        <div className="mt-auto hidden md:block">
          <ThemeToggle />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-line flex items-center gap-3 border-b px-5 py-3">
          <CommandPalette />
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:block">
              <SectionBoundary title="Account unavailable">
                <Suspense fallback={<Shimmer className="h-4 w-24" />}>
                  <Account />
                </Suspense>
              </SectionBoundary>
            </div>
            <form action={logout}>
              <SubmitButton variant="ghost" size="sm">
                <LogOut className="size-4" aria-hidden />
                <span className="sr-only sm:not-sr-only">Sign out</span>
              </SubmitButton>
            </form>
          </div>
        </header>
        <main id="content" className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">
          {children}
        </main>
        <footer className="border-line text-muted flex items-center justify-between gap-3 border-t px-5 py-3 text-xs">
          <span>Stackbase. Your knowledge. Your stack. One place.</span>
          <div className="md:hidden">
            <ThemeToggle />
          </div>
        </footer>
      </div>
    </div>
  );
}
