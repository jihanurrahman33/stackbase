import type { Metadata } from "next";
import { AsyncSection } from "@/components/ui/async-section";
import { DetailSkeleton } from "@/components/ui/shimmer";
import { PageHeader } from "@/components/ui/surface";
import { ResourceForm } from "@/features/resources/components/resource-form";
import { requireResource } from "@/features/resources/route-params";

export const metadata: Metadata = { title: "Edit" };

async function Editor({ params }: Pick<PageProps<"/[kind]/[id]/edit">, "params">) {
  const resource = await requireResource(params);
  return (
    <>
      <PageHeader title={`Edit ${resource.kind}`} />
      <ResourceForm kind={resource.kind} resource={resource} />
    </>
  );
}

export default function EditResourcePage({ params }: PageProps<"/[kind]/[id]/edit">) {
  return (
    <AsyncSection fallback={<DetailSkeleton />} errorTitle="The editor did not load">
      <Editor params={params} />
    </AsyncSection>
  );
}
