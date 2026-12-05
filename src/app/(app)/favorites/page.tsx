import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/surface";
import { LibraryView } from "@/features/resources/components/library-view";

export const metadata: Metadata = { title: "Favorites" };

export default function FavoritesPage({ searchParams }: PageProps<"/favorites">) {
  return (
    <>
      <PageHeader title="Favorites" description="The things you reach for most." />
      <LibraryView
        path="/favorites"
        searchParams={searchParams}
        fixed={{ favorite: true }}
        empty={{ title: "No favorites yet", hint: "Use the star on any snippet, bookmark or note to pin it here." }}
      />
    </>
  );
}
