import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { AsyncSection } from "@/components/ui/async-section";
import { DetailSkeleton } from "@/components/ui/shimmer";
import { PageHeader } from "@/components/ui/surface";
import { CollectionList } from "@/features/collections/collection-grid";
import { FeedView } from "@/features/sharing/feed-view";
import { getOptionalUser, getProfile, getPublicCollections } from "@/lib/api/queries";
import { formatDate, plural } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { name, username } = await getProfile((await params).username);
  return { title: `${name} (@${username})` };
}

/** Tells people looking at their own profile what others can and cannot see. */
async function OwnerNotice({ username }: { username: string }) {
  if ((await getOptionalUser())?.username !== username) return null;
  return (
    <div className="bg-sunken mb-8 flex flex-wrap items-center gap-3 rounded-lg px-4 py-3 text-sm">
      <p className="min-w-0 flex-1 basis-64">
        <strong>This is your profile as others see it.</strong> Only items and collections you made public appear here.
      </p>
      <Link href="/settings" className={buttonClass({ variant: "secondary", size: "sm" })}>
        Edit profile
      </Link>
      <Link href="/dashboard" className={buttonClass({ size: "sm" })}>
        Go to dashboard
      </Link>
    </div>
  );
}

async function Author({ params, searchParams }: PageProps<"/u/[username]">) {
  const profile = await getProfile((await params).username);
  const collections = await getPublicCollections({ author: profile.username, pageSize: 50 });
  return (
    <>
      <OwnerNotice username={profile.username} />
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
