import Link from "next/link";
import { AsyncSection } from "@/components/ui/async-section";
import { buttonClass } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { ListSkeleton, Shimmer } from "@/components/ui/shimmer";
import { EmptyState } from "@/components/ui/surface";
import { getPublicCollections } from "@/lib/api/queries";
import { plural } from "@/lib/format";
import { CollectionList } from "../collections/collection-grid";
import { FilterBar, FilterQuery, FilterSelect } from "../resources/components/filter-bar";
import { pageHref, readFilter, type RawParams } from "../resources/search-params";

type Props = { searchParams: Promise<RawParams> };

const path = "/feed/collections";

async function Filters({ searchParams }: Props) {
  const filter = readFilter(await searchParams);
  return (
    <FilterBar action={path}>
      <FilterQuery defaultValue={filter.q} placeholder="Search shared collections" />
      <FilterSelect
        name="sort"
        label="Sort by"
        defaultValue={filter.sort}
        options={[
          { value: "published", label: "Newest" },
          { value: "forks", label: "Most forked" },
          { value: "title", label: "Name A–Z" },
        ]}
      />
    </FilterBar>
  );
}

async function Results({ searchParams }: Props) {
  const params = await searchParams;
  const filter = readFilter(params);
  const page = await getPublicCollections({ q: filter.q, sort: filter.sort, page: filter.page });
  if (page.total === 0) {
    return (
      <EmptyState
        title={filter.q ? "Nothing matches" : "No shared collections yet"}
        action={
          <Link href={filter.q ? path : "/collections"} className={buttonClass({ variant: "secondary" })}>
            {filter.q ? "Clear search" : "Go to your collections"}
          </Link>
        }
      >
        {filter.q ? "Try fewer words." : "Open one of your collections and choose Share collection."}
      </EmptyState>
    );
  }
  return (
    <>
      <h2 className="sr-only">Results</h2>
      <p className="text-muted mb-3 text-sm">{plural(page.total, "shared collection")}</p>
      <CollectionList collections={page.items} shared />
      <Pagination page={page.page} pageSize={page.pageSize} total={page.total} hrefFor={(n) => pageHref(path, params, n)} />
    </>
  );
}

export function CollectionFeed(props: Props) {
  return (
    <>
      <AsyncSection fallback={<Shimmer className="mb-5 h-10" />} errorTitle="Filters did not load">
        <Filters {...props} />
      </AsyncSection>
      <AsyncSection fallback={<ListSkeleton />} errorTitle="Shared collections did not load">
        <Results {...props} />
      </AsyncSection>
    </>
  );
}
