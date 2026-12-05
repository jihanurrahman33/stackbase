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
    <ul className="flex gap-1 overflow-x-auto md:flex-col">
      {sections.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              prefetch="navigation"
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm whitespace-nowrap",
                active ? "bg-surface text-ink border-line border font-medium" : "text-muted hover:text-ink border border-transparent",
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
