"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const sections = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/snippets", label: "Snippets" },
  { href: "/bookmarks", label: "Bookmarks" },
  { href: "/notes", label: "Notes" },
  { href: "/collections", label: "Collections" },
  { href: "/favorites", label: "Favorites" },
  { href: "/feed", label: "Feed" },
  { href: "/settings", label: "Settings" },
] as const;

export function NavList({ pathname }: { pathname: string }) {
  return (
    <ul className="flex gap-1 overflow-x-auto">
      {sections.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href} className="last:ml-auto">
            <Link
              href={href}
              prefetch="navigation"
              aria-current={active ? "page" : undefined}
              className={cn(
                "block rounded-t-lg px-4 py-2.5 text-[0.9375rem] font-medium whitespace-nowrap focus-visible:-outline-offset-4",
                // The current tab opens onto the page below it.
                active ? "bg-paper text-ink" : "text-[#dfe3ff] hover:bg-brand-deep hover:text-white",
              )}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function AppNav() {
  return <NavList pathname={usePathname()} />;
}
