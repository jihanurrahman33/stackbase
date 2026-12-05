import Link from "next/link";
import { BySession } from "@/features/auth/by-session";
import { Logo } from "./logo";

const solid = "rounded-md bg-white px-4 py-2 text-[#101a3a] hover:bg-[#ffd84d]";

export function SiteNavbar() {
  return (
    <header className="on-brand bg-brand text-white">
      <nav aria-label="Main" className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        <Link href="/feed" className="mr-auto text-[0.9375rem] font-medium underline-offset-4 hover:underline sm:ml-4">
          Feed
        </Link>
        <div className="flex h-10 items-center justify-end gap-3 text-[0.9375rem] font-medium whitespace-nowrap sm:gap-5">
          <BySession
            fallback={<span aria-hidden className="h-10 w-36 rounded-md bg-white/15" />}
            member={
              <Link href="/dashboard" className={solid}>
                Open your library
              </Link>
            }
            guest={
              <>
                <Link href="/login" className="underline-offset-4 hover:underline">
                  Sign in
                </Link>
                <Link href="/register" className={`${solid} max-[26rem]:hidden`}>
                  Create account
                </Link>
              </>
            }
          />
        </div>
      </nav>
    </header>
  );
}
