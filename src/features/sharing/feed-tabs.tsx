import Link from "next/link";
import { cn } from "@/lib/cn";

const tabs = [
  { key: "items", label: "Items", href: "/feed" },
  { key: "collections", label: "Collections", href: "/feed/collections" },
] as const;

export function FeedTabs({ current }: { current: (typeof tabs)[number]["key"] }) {
  return (
    <nav aria-label="Feed sections" className="border-line mb-6 flex gap-6 border-b">
      {tabs.map(({ key, label, href }) => (
        <Link
          key={key}
          href={href}
          aria-current={key === current ? "page" : undefined}
          className={cn("-mb-px border-b-4 pb-2 font-semibold", key === current ? "border-accent" : "text-muted hover:text-ink border-transparent")}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
