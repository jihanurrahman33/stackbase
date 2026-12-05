import Link from "next/link";
import { AsyncSection } from "@/components/ui/async-section";
import { ListSkeleton } from "@/components/ui/shimmer";
import { getFeed, getPublicCollections } from "@/lib/api/queries";
import { CollectionList } from "../collections/collection-grid";
import { ResourceRows } from "../resources/components/resource-row";

async function Items() {
  const page = await getFeed({ sort: "forks", pageSize: 4 });
  if (page.total === 0) return <p className="text-muted">Nothing has been published yet. Yours could be first.</p>;
  return <ResourceRows items={page.items} shared />;
}

async function Collections() {
  const page = await getPublicCollections({ sort: "forks", pageSize: 4 });
  if (page.total === 0) return <p className="text-muted">No shared collections yet.</p>;
  return <CollectionList collections={page.items} shared />;
}

const heading = "mb-3 flex items-baseline justify-between gap-3 text-xl font-bold";
const more = "text-accent text-sm font-semibold underline underline-offset-4";

/** Real published content, not a mock-up of it. */
export function LiveFeed() {
  return (
    <section aria-labelledby="live" className="border-line border-t">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <h2 id="live" className="text-4xl font-extrabold sm:text-5xl">
          Borrow from other stacks
        </h2>
        <p className="text-muted mt-4 max-w-xl text-lg leading-8">
          This is the public feed, live. Fork anything into your own library and the credit stays attached. Accounts named
          “Sample” are ours, there to show how it works.
        </p>
        <div className="mt-12 grid gap-14 lg:grid-cols-[3fr_2fr]">
          <div className="min-w-0">
            <h3 className={heading}>
              Most forked
              <Link href="/feed?sort=forks" className={more}>
                See the whole feed
              </Link>
            </h3>
            <AsyncSection fallback={<ListSkeleton rows={4} />} errorTitle="The feed did not load">
              <Items />
            </AsyncSection>
          </div>
          <div className="min-w-0">
            <h3 className={heading}>
              Whole collections
              <Link href="/feed/collections" className={more}>
                Browse all
              </Link>
            </h3>
            <AsyncSection fallback={<ListSkeleton rows={4} />} errorTitle="Collections did not load">
              <Collections />
            </AsyncSection>
          </div>
        </div>
      </div>
    </section>
  );
}
