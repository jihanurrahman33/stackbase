import type { Metadata } from "next";
import { AsyncSection } from "@/components/ui/async-section";
import { DetailSkeleton } from "@/components/ui/shimmer";
import { ResourceDetail } from "@/features/resources/components/resource-detail";
import { requireResource } from "@/features/resources/route-params";

export const metadata: Metadata = { title: "Library item" };

async function Detail({ params }: Pick<PageProps<"/[kind]/[id]">, "params">) {
  return <ResourceDetail resource={await requireResource(params)} />;
}

export default function ResourcePage({ params }: PageProps<"/[kind]/[id]">) {
  return (
    <AsyncSection fallback={<DetailSkeleton />} errorTitle="This item did not load">
      <Detail params={params} />
    </AsyncSection>
  );
}
