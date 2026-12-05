import { Library, Rss } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/surface";
import { cn } from "@/lib/cn";
import { ALL_KINDS } from "../resources/kinds";

const tabs = [
  { key: "mine", label: "My posts", href: "/dashboard", Icon: Library },
  { key: "feed", label: "Feed", href: "/dashboard/feed", Icon: Rss },
] as const;

export function DashboardHeader({ current }: { current: (typeof tabs)[number]["key"] }) {
  return (
    <>
      <PageHeader
        title="Your stack"
        actions={ALL_KINDS.map(({ slug, singular, Icon }, i) => (
          <Link key={slug} href={`/${slug}/new`} className={buttonClass({ variant: i === 0 ? "primary" : "secondary", size: "sm" })}>
            <Icon className="size-4" aria-hidden /> New {singular}
          </Link>
        ))}
      />
      <nav aria-label="Dashboard views" className="border-line mb-8 flex gap-8 border-b">
        {tabs.map(({ key, label, href, Icon }) => (
          <Link
            key={key}
            href={href}
            prefetch="navigation"
            aria-current={key === current ? "page" : undefined}
            className={cn("-mb-px flex items-center gap-2 border-b-4 pb-2 text-lg font-bold", key === current ? "border-accent" : "text-muted hover:text-ink border-transparent")}
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
