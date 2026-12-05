import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/surface";
import { LibraryView } from "@/features/resources/components/library-view";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <>
      <PageHeader title="Search" description="Across snippets, bookmarks and notes." />
      <LibraryView
        path="/search"
        searchParams={searchParams}
        empty={{ title: "Your library is empty", hint: "Save something first, then search for it here." }}
      />
    </>
  );
}
