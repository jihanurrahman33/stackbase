import { Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { AsyncSection } from "@/components/ui/async-section";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { DetailSkeleton } from "@/components/ui/shimmer";
import { PageHeader } from "@/components/ui/surface";
import { deleteCollection } from "@/features/collections/actions";
import { CollectionForm } from "@/features/collections/collection-form";
import { LibraryView } from "@/features/resources/components/library-view";
import { CollectionVisibility } from "@/features/sharing/collection-visibility";
import { ForkCredit } from "@/features/sharing/fork-credit";
import { getCollection } from "@/lib/api/queries";

export const metadata: Metadata = { title: "Collection" };

async function CollectionContent({ params, searchParams }: PageProps<"/collections/[id]">) {
  const collection = await getCollection((await params).id);
  return (
    <>
      <PageHeader
        title={collection.name}
        description={collection.description}
        actions={
          <ConfirmAction
            trigger={
              <>
                <Trash2 className="size-4" aria-hidden /> Delete collection
              </>
            }
            title="Delete this collection?"
            description="The resources inside stay in your library."
            confirmLabel="Delete"
            action={deleteCollection.bind(null, collection.id)}
          />
        }
      />
      {collection.forkedFrom && (
        <div className="-mt-5 mb-6">
          <ForkCredit origin={collection.forkedFrom} base="/feed/collections" />
        </div>
      )}
      <CollectionVisibility collection={collection} />
      <LibraryView
        path={`/collections/${collection.id}`}
        searchParams={searchParams}
        fixed={{ collection: collection.id }}
        empty={{ title: "This collection is empty", hint: "Open any item in your library and tick this collection to add it." }}
      />
      <details className="mt-10 max-w-xl">
        <summary className="cursor-pointer text-sm font-medium">Rename or describe</summary>
        <div className="mt-4">
          <CollectionForm collection={collection} />
        </div>
      </details>
    </>
  );
}

export default function CollectionPage(props: PageProps<"/collections/[id]">) {
  return (
    <AsyncSection fallback={<DetailSkeleton />} errorTitle="This collection did not load">
      <CollectionContent {...props} />
    </AsyncSection>
  );
}
