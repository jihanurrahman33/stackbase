import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/surface";
import { LibraryView } from "@/features/resources/components/library-view";
import { requireKind } from "@/features/resources/route-params";

export async function generateMetadata({ params }: PageProps<"/[kind]">): Promise<Metadata> {
  return { title: requireKind((await params).kind).plural };
}

export default async function LibraryPage({ params, searchParams }: PageProps<"/[kind]">) {
  const meta = requireKind((await params).kind);
  const create = (
    <Link href={`/${meta.slug}/new`} className={buttonClass()}>
      <Plus className="size-4" aria-hidden /> New {meta.singular}
    </Link>
  );
  return (
    <>
      <PageHeader title={meta.plural} description={meta.description} actions={create} />
      <LibraryView
        path={`/${meta.slug}`}
        searchParams={searchParams}
        fixed={{ kind: meta.kind }}
        empty={{ title: `No ${meta.plural.toLowerCase()} yet`, hint: meta.emptyHint, action: create }}
      />
    </>
  );
}
