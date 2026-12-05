import { Folders, LayoutDashboard, Layers, LogIn, Rss } from "lucide-react";
import Link from "next/link";
import { BySession } from "@/features/auth/by-session";
import { UserMenu } from "@/features/auth/user-menu";
import { getOptionalUser } from "@/lib/api/queries";
import { Logo } from "./logo";

const solid = "rounded-md bg-white px-4 py-2 text-[#101a3a] hover:bg-[#ffd84d]";
const plain = "underline-offset-4 hover:underline";

const links = [
  { href: "/#how-it-works", label: "How it works", Icon: Layers },
  { href: "/feed", label: "Feed", Icon: Rss },
  { href: "/feed/collections", label: "Collections", Icon: Folders },
] as const;

async function Member() {
  const user = await getOptionalUser();
  if (!user) return null;
  return (
    <>
      <Link href="/dashboard" className={`${solid} flex items-center gap-2 max-sm:hidden`}>
        <LayoutDashboard className="size-4" aria-hidden /> Open your library
      </Link>
      <UserMenu name={user.name} username={user.username} moderator={user.role === "moderator"} />
    </>
  );
}

export function SiteNavbar() {
  return (
    <header className="on-brand bg-brand text-white">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 px-5 py-4 text-[0.9375rem] font-medium">
        <Logo />
        {/* A second row on phones, inline from tablets up. */}
        <ul className="order-last flex w-full gap-6 overflow-x-auto pt-3 whitespace-nowrap md:order-none md:w-auto md:pt-0">
          {links.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link href={href} className={`${plain} flex items-center gap-2`}>
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex h-10 items-center justify-end gap-3 whitespace-nowrap sm:gap-5">
          <BySession
            fallback={<span aria-hidden className="h-10 w-36 rounded-md bg-white/15" />}
            member={<Member />}
            guest={
              <>
                <Link href="/login" className={`${plain} flex items-center gap-2`}>
                  <LogIn className="size-4" aria-hidden /> Sign in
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
