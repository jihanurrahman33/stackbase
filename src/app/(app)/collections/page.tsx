import type { Metadata } from "next";
import { AsyncSection } from "@/components/ui/async-section";
import { ListSkeleton } from "@/components/ui/shimmer";
import { EmptyState, PageHeader, Panel } from "@/components/ui/surface";
import { CollectionForm } from "@/features/collections/collection-form";
import { CollectionList } from "@/features/collections/collection-grid";
import { getCollections } from "@/lib/api/queries";

export const metadata: Metadata = { title: "Collections" };

async function All() {
  const collections = await getCollections();
  return collections.length ? (
    <>
      <h2 className="sr-only">Your collections</h2>
      <CollectionList collections={collections} />
    </>
  ) : (
    <EmptyState title="No collections yet">Create one below, then add items to it from their page.</EmptyState>
  );
}

export default function CollectionsPage() {
  return (
    <>
      <PageHeader title="Collections" description="Related resources, grouped by topic." />
      <AsyncSection fallback={<ListSkeleton rows={4} />} errorTitle="Collections did not load">
        <All />
      </AsyncSection>
      <div className="mt-10 max-w-xl">
        <Panel title="New collection">
          <CollectionForm />
        </Panel>
      </div>
    </>
  );
}
