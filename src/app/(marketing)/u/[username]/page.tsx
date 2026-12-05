import type { Metadata } from "next";
import { AsyncSection } from "@/components/ui/async-section";
import { DetailSkeleton } from "@/components/ui/shimmer";
import { PageHeader } from "@/components/ui/surface";
import { CollectionList } from "@/features/collections/collection-grid";
import { FeedView } from "@/features/sharing/feed-view";
import { getProfile, getPublicCollections } from "@/lib/api/queries";
import { formatDate, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Developer" };

async function Author({ params, searchParams }: PageProps<"/u/[username]">) {
  const profile = await getProfile((await params).username);
  const collections = await getPublicCollections({ author: profile.username, pageSize: 50 });
  return (
    <>
      <PageHeader
        title={profile.name}
        description={`@${profile.username}, here since ${formatDate(profile.joinedAt)}. ${plural(profile.publicCount, "published item")}.`}
      />
      {collections.total > 0 && (
        <section className="mb-12">
          <h2 className="mb-3 text-xl font-bold">Collections</h2>
          <CollectionList collections={collections.items} shared />
        </section>
      )}
      <h2 className="mb-3 text-xl font-bold">Items</h2>
      <FeedView path={`/u/${profile.username}`} searchParams={searchParams} fixed={{ author: profile.username }} />
    </>
  );
}

export default function AuthorPage(props: PageProps<"/u/[username]">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <AsyncSection fallback={<DetailSkeleton />} errorTitle="This profile did not load">
        <Author {...props} />
      </AsyncSection>
    </main>
  );
}
