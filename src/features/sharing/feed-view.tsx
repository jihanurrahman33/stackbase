import Link from "next/link";
import { AsyncSection } from "@/components/ui/async-section";
import { buttonClass } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { ListSkeleton, Shimmer } from "@/components/ui/shimmer";
import { EmptyState } from "@/components/ui/surface";
import { getFeed, getPublicCollectionItems, type ResourceFilter } from "@/lib/api/queries";
import { plural } from "@/lib/format";
import { FilterBar, FilterQuery, FilterSelect } from "../resources/components/filter-bar";
import { ResourceRows } from "../resources/components/resource-row";
import { ALL_KINDS } from "../resources/kinds";
import { pageHref, readFilter, type RawParams } from "../resources/search-params";

type Props = { path: string; searchParams: Promise<RawParams>; fixed?: ResourceFilter };

/** Published items, searchable. Used by the feed and by author pages. */
export function FeedView(props: Props) {
  return (
    <>
      <AsyncSection fallback={<Shimmer className="mb-5 h-10" />} errorTitle="Filters did not load">
        <Filters {...props} />
      </AsyncSection>
      <AsyncSection fallback={<ListSkeleton />} errorTitle="The feed did not load">
        <Results {...props} />
      </AsyncSection>
    </>
  );
}

async function Filters({ path, searchParams, fixed }: Props) {
  const filter = readFilter(await searchParams, fixed);
  return (
    <FilterBar action={path}>
      <FilterQuery defaultValue={filter.q} placeholder="Search published items" />
      <FilterSelect
        name="kind"
        label="Type"
        defaultValue={filter.kind}
        options={[{ value: "", label: "All types" }, ...ALL_KINDS.map((m) => ({ value: m.kind, label: m.plural }))]}
      />
      <FilterSelect
        name="sort"
        label="Sort by"
        defaultValue={filter.sort}
        options={[
          { value: "published", label: "Newest" },
          { value: "forks", label: "Most forked" },
          { value: "title", label: "Title A–Z" },
        ]}
      />
    </FilterBar>
  );
}

async function Results({ path, searchParams, fixed }: Props) {
  const params = await searchParams;
  const filter = readFilter(params, fixed);
  const { collection, ...rest } = filter;
  const page = await (collection ? getPublicCollectionItems(collection, rest) : getFeed(rest));

  if (page.total === 0) {
    const narrowed = Boolean(filter.q || filter.kind || filter.tag);
    return (
      <EmptyState
        title={narrowed ? "Nothing matches" : "Nothing published yet"}
        action={
          <Link href={narrowed ? path : "/dashboard"} className={buttonClass({ variant: "secondary" })}>
            {narrowed ? "Clear filters" : "Go to your library"}
          </Link>
        }
      >
        {narrowed ? "Try fewer words, or another type." : "Open something in your library and choose Make public."}
      </EmptyState>
    );
  }

  return (
    <>
      <h2 className="sr-only">Results</h2>
      <p className="text-muted mb-3 text-sm">
        {plural(page.total, "published item")}
        {filter.tag && ` tagged #${filter.tag}`}
      </p>
      <ResourceRows items={page.items} term={filter.q} shared />
      <Pagination page={page.page} pageSize={page.pageSize} total={page.total} hrefFor={(n) => pageHref(path, params, n)} />
    </>
  );
}
