import type { Metadata } from "next";
import Link from "next/link";
import { AsyncSection } from "@/components/ui/async-section";
import { buttonClass } from "@/components/ui/button";
import { ListSkeleton, Shimmer } from "@/components/ui/shimmer";
import { PageHeader } from "@/components/ui/surface";
import { CollectionList } from "@/features/collections/collection-grid";
import { Composition } from "@/features/dashboard/composition";
import { ResourceRows } from "@/features/resources/components/resource-row";
import { ALL_KINDS, KINDS, resourceHref } from "@/features/resources/kinds";
import { getDashboard } from "@/lib/api/queries";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Dashboard" };

async function Contents() {
  return <Composition counts={(await getDashboard()).counts} />;
}

const lists = [
  { key: "accessed", title: "Recently opened", empty: "Items you open will show up here." },
  { key: "recent", title: "Recently added", empty: "Nothing saved yet." },
] as const;

/** Favorites sit in the margin as a short list of names. */
async function Favorites() {
  const { favorites } = await getDashboard();
  if (!favorites.length) return <p className="text-muted">Star the things you reach for often.</p>;
  return (
    <ul className="border-ink border-t-2">
      {favorites.map((resource) => (
        <li key={resource.id} className="border-line border-b">
          <Link href={resourceHref(resource)} className="block py-3 underline-offset-4 hover:underline">
            <span className="block font-semibold">{resource.title}</span>
            <span className={cn("text-sm font-medium", KINDS[resource.kind].tone)}>{KINDS[resource.kind].label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function Lists() {
  const dashboard = await getDashboard();
  return lists.map(({ key, title, empty }) => (
    <section key={key}>
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      {dashboard[key].length ? <ResourceRows items={dashboard[key]} /> : <p className="text-muted">{empty}</p>}
    </section>
  ));
}

async function Collections() {
  const { collections } = await getDashboard();
  if (!collections?.length) {
    return (
      <p className="text-muted">
        Group related items around a topic.{" "}
        <Link href="/collections" className="text-accent underline underline-offset-4">
          Create a collection
        </Link>
      </p>
    );
  }
  return <CollectionList collections={collections} />;
}

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Your stack"
        actions={ALL_KINDS.map(({ slug, singular }, i) => (
          <Link key={slug} href={`/${slug}/new`} className={buttonClass({ variant: i === 0 ? "primary" : "secondary", size: "sm" })}>
            New {singular}
          </Link>
        ))}
      />
      <AsyncSection fallback={<Shimmer className="h-12" />} errorTitle="Totals did not load">
        <Contents />
      </AsyncSection>
      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
        <div className="space-y-12">
          <AsyncSection fallback={<ListSkeleton rows={4} />} errorTitle="Recent activity did not load">
            <Lists />
          </AsyncSection>
        </div>
        <aside className="space-y-12">
          <section>
            <h2 className="mb-3 text-xl font-bold">Collections</h2>
            <AsyncSection fallback={<ListSkeleton rows={3} />} errorTitle="Collections did not load">
              <Collections />
            </AsyncSection>
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold">Favorites</h2>
            <AsyncSection fallback={<ListSkeleton rows={3} />} errorTitle="Favorites did not load">
              <Favorites />
            </AsyncSection>
          </section>
        </aside>
      </div>
    </>
  );
}
