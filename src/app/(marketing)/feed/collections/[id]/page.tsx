import type { Metadata } from "next";
import Link from "next/link";
import { AsyncSection } from "@/components/ui/async-section";
import { DetailSkeleton } from "@/components/ui/shimmer";
import { PageHeader } from "@/components/ui/surface";
import { ReportControl } from "@/features/moderation/report-control";
import { forkCollection } from "@/features/sharing/actions";
import { FeedView } from "@/features/sharing/feed-view";
import { ForkAction } from "@/features/sharing/fork-action";
import { ForkCredit } from "@/features/sharing/fork-credit";
import { getPublicCollection } from "@/lib/api/queries";
import { plural } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/feed/collections/[id]">): Promise<Metadata> {
  const { name, description } = await getPublicCollection((await params).id);
  return { title: name, description: description || undefined };
}

async function Shared({ params, searchParams }: PageProps<"/feed/collections/[id]">) {
  const collection = await getPublicCollection((await params).id);
  const { author } = collection;
  return (
    <>
      <PageHeader
        title={collection.name}
        description={collection.description}
        actions={
          <ForkAction
            author={author.username}
            ownHref={`/collections/${collection.id}`}
            action={forkCollection.bind(null, collection.id)}
            label="Fork collection"
          />
        }
      />
      <div className="mb-6 space-y-1">
        <p className="text-muted flex flex-wrap gap-x-4 text-sm">
          <span>
            Collection by{" "}
            <Link href={`/u/${author.username}`} className="text-ink font-semibold underline underline-offset-4">
              {author.name} @{author.username}
            </Link>
          </span>
          <span>{plural(collection.itemCount, "item")}</span>
          <span>{plural(collection.forkCount, "fork")}</span>
        </p>
        {collection.forkedFrom && <ForkCredit origin={collection.forkedFrom} base="/feed/collections" />}
      </div>
      <FeedView path={`/feed/collections/${collection.id}`} searchParams={searchParams} fixed={{ collection: collection.id }} />
      <ReportControl targetType="collection" targetId={collection.id} author={author.username} />
    </>
  );
}

export default function SharedCollectionPage(props: PageProps<"/feed/collections/[id]">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <AsyncSection fallback={<DetailSkeleton />} errorTitle="This collection did not load">
        <Shared {...props} />
      </AsyncSection>
    </main>
  );
}
