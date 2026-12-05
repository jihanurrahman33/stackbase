import type { Metadata } from "next";
import Link from "next/link";
import { AsyncSection } from "@/components/ui/async-section";
import { buttonClass } from "@/components/ui/button";
import { CardGridSkeleton, ListSkeleton } from "@/components/ui/shimmer";
import { EmptyState, PageHeader } from "@/components/ui/surface";
import { CollectionGrid } from "@/features/collections/collection-grid";
import { ResourceRows } from "@/features/resources/components/resource-row";
import { ALL_KINDS } from "@/features/resources/kinds";
import { getDashboard } from "@/lib/api/queries";
import type { Dashboard } from "@/lib/api/types";

export const metadata: Metadata = { title: "Dashboard" };

async function Totals() {
  const { counts } = await getDashboard();
  const tiles = [
    ...ALL_KINDS.map((meta) => ({ label: meta.plural, href: `/${meta.slug}`, value: counts[meta.slug] })),
    { label: "Favorites", href: "/favorites", value: counts.favorites },
    { label: "Collections", href: "/collections", value: counts.collections },
  ];
  return (
    <ul className="border-line bg-line grid grid-cols-2 gap-px overflow-hidden rounded-lg border sm:grid-cols-5">
      {tiles.map(({ label, href, value }) => (
        <li key={label} className="bg-surface last:max-sm:col-span-2">
          <Link href={href} className="hover:bg-sunken block p-4">
            <span className="font-display block text-3xl font-semibold">{value}</span>
            <span className="text-muted text-sm">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const lists: Array<{ key: "recent" | "accessed" | "favorites"; title: string; empty: string }> = [
  { key: "recent", title: "Recently added", empty: "Nothing saved yet." },
  { key: "accessed", title: "Recently opened", empty: "Items you open will show up here." },
  { key: "favorites", title: "Favorites", empty: "Star the things you reach for often." },
];

async function Lists() {
  const dashboard: Dashboard = await getDashboard();
  return lists.map(({ key, title, empty }) => (
    <section key={key} className="mt-10">
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {dashboard[key].length ? <ResourceRows items={dashboard[key]} /> : <p className="text-muted text-sm">{empty}</p>}
    </section>
  ));
}

async function QuickCollections() {
  const { collections } = await getDashboard();
  return collections?.length ? (
    <CollectionGrid collections={collections} />
  ) : (
    <EmptyState
      title="No collections yet"
      action={
        <Link href="/collections" className={buttonClass({ variant: "secondary" })}>
          Create a collection
        </Link>
      }
    >
      Group related snippets, links and notes around a topic.
    </EmptyState>
  );
}

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Your stack"
        description="Everything you have collected, at a glance."
        actions={ALL_KINDS.map(({ slug, singular, Icon }) => (
          <Link key={slug} href={`/${slug}/new`} className={buttonClass({ variant: "secondary", size: "sm" })}>
            <Icon className="size-4" aria-hidden /> New {singular}
          </Link>
        ))}
      />
      <AsyncSection fallback={<CardGridSkeleton cards={3} />} errorTitle="Totals did not load">
        <Totals />
      </AsyncSection>
      <section className="mt-10">
        <h2 className="mb-3 text-xl font-semibold">Collections</h2>
        <AsyncSection fallback={<CardGridSkeleton cards={3} />} errorTitle="Collections did not load">
          <QuickCollections />
        </AsyncSection>
      </section>
      <AsyncSection fallback={<div className="mt-10"><ListSkeleton rows={4} /></div>} errorTitle="Recent activity did not load">
        <Lists />
      </AsyncSection>
    </>
  );
}
