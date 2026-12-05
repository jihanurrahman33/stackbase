import Link from "next/link";
import { AsyncSection } from "@/components/ui/async-section";
import { ListSkeleton, Shimmer } from "@/components/ui/shimmer";
import { getFeed, getPublicCollections } from "@/lib/api/queries";
import { plural } from "@/lib/format";
import { CollectionList } from "../collections/collection-grid";
import { CodeBlock } from "../resources/components/code-block";
import { ResourceRows } from "../resources/components/resource-row";
import { commonTags, mostForkedSnippet } from "./summarize";

/** One request feeds every block below; identical reads are shared per render. */
const published = () => getFeed({ sort: "published", pageSize: 100 });

const heading = "mb-3 text-lg font-bold";
const more = "text-accent font-semibold underline underline-offset-4";

async function Featured() {
  const snippet = mostForkedSnippet((await published()).items);
  if (!snippet) return null;
  return (
    <section className="mb-12">
      <h2 className={heading}>Forked the most</h2>
      <p className="text-muted mb-3">
        <Link href={`/feed/${snippet.id}`} className="text-ink font-semibold underline underline-offset-4">
          {snippet.title}
        </Link>{" "}
        by{" "}
        <Link href={`/u/${snippet.author.username}`} className="underline-offset-4 hover:underline">
          @{snippet.author.username}
        </Link>
        , {plural(snippet.forkCount, "fork")}.
      </p>
      <CodeBlock code={snippet.details.code} language={snippet.details.language} />
    </section>
  );
}

async function Recent() {
  const page = await published();
  return (
    <section>
      <h2 className={heading}>Recently published</h2>
      {page.total === 0 ? (
        <p className="text-muted">Nothing has been published yet.</p>
      ) : (
        <>
          <ResourceRows items={page.items.slice(0, 8)} shared />
          <p className="mt-4">
            <Link href="/feed" className={more}>
              All {plural(page.total, "published item")}
            </Link>
          </p>
        </>
      )}
    </section>
  );
}

async function Tags() {
  const tags = commonTags((await published()).items, 18);
  if (tags.length === 0) return null;
  return (
    <section>
      <h2 className={heading}>Tags</h2>
      <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
        {tags.map(([tag, count]) => (
          <li key={tag}>
            <Link href={`/feed?tag=${encodeURIComponent(tag)}`} className="hover:text-accent underline-offset-4 hover:underline">
              #{tag} <span className="text-muted text-sm">{count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function Collections() {
  const page = await getPublicCollections({ sort: "forks", pageSize: 5 });
  if (page.total === 0) return null;
  return (
    <section>
      <h2 className={heading}>Collections to fork</h2>
      <CollectionList collections={page.items} shared />
      <p className="mt-4">
        <Link href="/feed/collections" className={more}>
          All shared collections
        </Link>
      </p>
    </section>
  );
}

/** The home page shows what is really in the product, not pictures of it. */
export function Community() {
  return (
    <div className="mx-auto grid max-w-6xl gap-14 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        <AsyncSection fallback={<Shimmer className="mb-12 h-64 rounded-lg" />} errorTitle="The featured snippet did not load">
          <Featured />
        </AsyncSection>
        <AsyncSection fallback={<ListSkeleton rows={6} />} errorTitle="Recent items did not load">
          <Recent />
        </AsyncSection>
      </div>
      <aside className="min-w-0 space-y-12">
        <AsyncSection fallback={<Shimmer className="h-28" />} errorTitle="Tags did not load">
          <Tags />
        </AsyncSection>
        <AsyncSection fallback={<ListSkeleton rows={4} />} errorTitle="Collections did not load">
          <Collections />
        </AsyncSection>
      </aside>
    </div>
  );
}
