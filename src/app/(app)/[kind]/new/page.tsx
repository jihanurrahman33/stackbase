import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/surface";
import { ResourceForm } from "@/features/resources/components/resource-form";
import { requireKind } from "@/features/resources/route-params";

export const metadata: Metadata = { title: "New" };

export default async function NewResourcePage({ params }: PageProps<"/[kind]/new">) {
  const meta = requireKind((await params).kind);
  return (
    <>
      <PageHeader title={`New ${meta.singular}`} />
      <ResourceForm kind={meta.kind} />
    </>
  );
}
