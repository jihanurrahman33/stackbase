import type { Metadata } from "next";
import { AsyncSection } from "@/components/ui/async-section";
import { DetailSkeleton } from "@/components/ui/shimmer";
import { PageHeader } from "@/components/ui/surface";
import { FeedView } from "@/features/sharing/feed-view";
import { getProfile } from "@/lib/api/queries";
import { formatDate, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Developer" };

async function Author({ params, searchParams }: PageProps<"/u/[username]">) {
  const profile = await getProfile((await params).username);
  return (
    <>
      <PageHeader
        title={profile.name}
        description={`@${profile.username}, here since ${formatDate(profile.joinedAt)}. ${plural(profile.publicCount, "published item")}.`}
      />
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
