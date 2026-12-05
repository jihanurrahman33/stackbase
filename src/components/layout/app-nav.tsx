"use client";

import { Bookmark, Code2, Folders, LayoutDashboard, NotebookPen, Settings, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const sections = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/snippets", label: "Snippets", Icon: Code2 },
  { href: "/bookmarks", label: "Bookmarks", Icon: Bookmark },
  { href: "/notes", label: "Notes", Icon: NotebookPen },
  { href: "/collections", label: "Collections", Icon: Folders },
  { href: "/favorites", label: "Favorites", Icon: Star },
  { href: "/settings", label: "Settings", Icon: Settings },
] as const;

export function NavList({ pathname }: { pathname: string }) {
  return (
    <ul className="flex gap-1 overflow-x-auto">
      {sections.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href} className="last:ml-auto">
            <Link
              href={href}
              prefetch="navigation"
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-t-lg px-3.5 py-2.5 text-[0.9375rem] font-medium whitespace-nowrap focus-visible:-outline-offset-4",
                // The current tab opens onto the page below it.
                active ? "bg-paper text-ink" : "text-[#dfe3ff] hover:bg-brand-deep hover:text-white",
              )}
            >
              <Icon className={cn("size-4", active && "text-accent")} aria-hidden />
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
