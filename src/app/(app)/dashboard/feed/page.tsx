import type { Metadata } from "next";
import Link from "next/link";
import { DashboardHeader } from "@/features/dashboard/dashboard-header";
import { FeedView } from "@/features/sharing/feed-view";

export const metadata: Metadata = { title: "Feed" };

export default function DashboardFeedPage({ searchParams }: PageProps<"/dashboard/feed">) {
  return (
    <>
      <DashboardHeader current="feed" />
      <p className="text-muted mb-5">
        What developers have shared. Open anything to fork it, or{" "}
        <Link href="/feed/collections" className="text-accent underline underline-offset-4">
          browse whole collections
        </Link>
        .
      </p>
      <FeedView path="/dashboard/feed" searchParams={searchParams} />
    </>
  );
}
