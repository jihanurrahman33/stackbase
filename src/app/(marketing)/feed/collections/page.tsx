import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/surface";
import { CollectionFeed } from "@/features/sharing/collection-feed";
import { FeedTabs } from "@/features/sharing/feed-tabs";

export const metadata: Metadata = { title: "Shared collections" };

export default function SharedCollectionsPage({ searchParams }: PageProps<"/feed/collections">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <PageHeader title="Feed" description="Whole topics other developers have put together. Fork one with everything in it." />
      <FeedTabs current="collections" />
      <CollectionFeed searchParams={searchParams} />
    </main>
  );
}
