import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/surface";
import { FeedTabs } from "@/features/sharing/feed-tabs";
import { FeedView } from "@/features/sharing/feed-view";

export const metadata: Metadata = { title: "Feed", description: "Snippets, bookmarks and notes developers have chosen to share." };

export default function FeedPage({ searchParams }: PageProps<"/feed">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <PageHeader title="Feed" description="What developers have chosen to share. Fork anything into your own library." />
      <FeedTabs current="items" />
      <FeedView path="/feed" searchParams={searchParams} />
    </main>
  );
}
