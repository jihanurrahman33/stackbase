import Link from "next/link";
import type { ReactNode } from "react";
import { AsyncSection } from "@/components/ui/async-section";
import { buttonClass } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { ListSkeleton, Shimmer } from "@/components/ui/shimmer";
import { EmptyState } from "@/components/ui/surface";
import { getFacets, getResources, type ResourceFilter } from "@/lib/api/queries";
import { plural } from "@/lib/format";
import { ALL_KINDS, KINDS } from "../kinds";
import { isFiltered, pageHref, readFilter, type RawParams } from "../search-params";
import { FilterBar, FilterFacet, FilterFavorites, FilterQuery, FilterSelect, FilterSort } from "./filter-bar";
import { ResourceRows } from "./resource-row";

type Props = {
  /** Path the filter form and pagination point at. */
  path: string;
  searchParams: Promise<RawParams>;
  fixed?: ResourceFilter;
  empty: { title: string; hint: string; action?: ReactNode };
};

/** The filterable, paginated listing shared by every library screen. */
export function LibraryView(props: Props) {
  return (
    <>
      <AsyncSection fallback={<Shimmer className="mb-5 h-10 w-full" />} errorTitle="Filters did not load">
        <Filters {...props} />
      </AsyncSection>
      <AsyncSection fallback={<ListSkeleton />} errorTitle="Your list did not load">
        <Results {...props} />
      </AsyncSection>
    </>
  );
}

async function Filters({ path, searchParams, fixed }: Props) {
  const filter = readFilter(await searchParams, fixed);
  const facets = await getFacets(fixed?.kind);
  return (
    <FilterBar action={path}>
      <FilterQuery defaultValue={filter.q} placeholder="Search title, content or tag" />
      {!fixed?.kind && (
        <FilterSelect
          name="kind"
          label="Type"
          defaultValue={filter.kind}
          options={[{ value: "", label: "All types" }, ...ALL_KINDS.map((m) => ({ value: m.kind, label: m.plural }))]}
        />
      )}
      {fixed?.kind !== "bookmark" && fixed?.kind !== "note" && (
        <FilterFacet name="language" label="Language" anyLabel="Any language" defaultValue={filter.language} facets={facets.languages} />
      )}
      {fixed?.kind !== "snippet" && (
        <FilterFacet name="category" label="Category" anyLabel="Any category" defaultValue={filter.category} facets={facets.categories} />
      )}
      <FilterFacet name="tag" label="Tag" anyLabel="Any tag" defaultValue={filter.tag} facets={facets.tags} />
      <FilterSort defaultValue={filter.sort} />
      {!fixed?.favorite && <FilterFavorites key={String(filter.favorite)} defaultChecked={filter.favorite} />}
    </FilterBar>
  );
}

async function Results({ path, searchParams, fixed, empty }: Props) {
  const params = await searchParams;
  const filter = readFilter(params, fixed);
  const page = await getResources(filter);

  if (page.total === 0) {
    return isFiltered(filter) || (filter.favorite && !fixed?.favorite) ? (
      <EmptyState
        title="Nothing matches"
        action={
          <Link href={path} className={buttonClass({ variant: "secondary" })}>
            Clear filters
          </Link>
        }
      >
        Try fewer words, or remove one of the filters.
      </EmptyState>
    ) : (
      <EmptyState title={empty.title} action={empty.action}>
        {empty.hint}
      </EmptyState>
    );
  }

  return (
    <>
      <h2 className="sr-only">Results</h2>
      <p className="text-muted mb-3 text-sm">
        {plural(page.total, fixed?.kind ? KINDS[fixed.kind].singular : "item")}
        {filter.q && ` matching “${filter.q}”`}
      </p>
      <ResourceRows items={page.items} term={filter.q} morph />
      <Pagination page={page.page} pageSize={page.pageSize} total={page.total} hrefFor={(n) => pageHref(path, params, n)} />
    </>
  );
}
