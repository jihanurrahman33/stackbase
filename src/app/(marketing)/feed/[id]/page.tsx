import type { Metadata } from "next";
import Link from "next/link";
import { AsyncSection } from "@/components/ui/async-section";
import { DetailSkeleton } from "@/components/ui/shimmer";
import { PageHeader } from "@/components/ui/surface";
import { ReportControl } from "@/features/moderation/report-control";
import { ResourceBody } from "@/features/resources/components/resource-detail";
import { KINDS, resourceHref } from "@/features/resources/kinds";
import { forkResource } from "@/features/sharing/actions";
import { ForkAction } from "@/features/sharing/fork-action";
import { ForkCredit } from "@/features/sharing/fork-credit";
import { getPublicResource } from "@/lib/api/queries";
import { formatDate, plural } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/feed/[id]">): Promise<Metadata> {
  const { title, description } = await getPublicResource((await params).id);
  return { title, description: description || undefined };
}

async function Shared({ params }: Pick<PageProps<"/feed/[id]">, "params">) {
  const resource = await getPublicResource((await params).id);
  const { label } = KINDS[resource.kind];
  return (
    <article>
      <PageHeader
        title={resource.title}
        description={resource.description}
        actions={
          <ForkAction
            author={resource.author.username}
            ownHref={resourceHref(resource)}
            action={forkResource.bind(null, resource.id)}
            label="Fork to my library"
          />
        }
      />
      <div className="border-line mb-6 space-y-1 border-b pb-4">
        <p className="text-muted flex flex-wrap gap-x-4 text-sm">
          <span>
            {label} by{" "}
            <Link href={`/u/${resource.author.username}`} className="text-ink font-semibold underline underline-offset-4">
              {resource.author.name} @{resource.author.username}
            </Link>
          </span>
          {resource.publishedAt && <span>Published {formatDate(resource.publishedAt)}</span>}
          <span>{plural(resource.forkCount, "fork")}</span>
          {resource.tags.map((tag) => (
            <Link key={tag} href={`/feed?tag=${encodeURIComponent(tag)}`} className="hover:text-accent">
              #{tag}
            </Link>
          ))}
        </p>
        {resource.forkedFrom && <ForkCredit origin={resource.forkedFrom} />}
      </div>
      <ResourceBody resource={resource} untrusted />
      <ReportControl targetType="resource" targetId={resource.id} author={resource.author.username} />
    </article>
  );
}

export default function SharedPage({ params }: PageProps<"/feed/[id]">) {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-12">
      <AsyncSection fallback={<DetailSkeleton />} errorTitle="This item did not load">
        <Shared params={params} />
      </AsyncSection>
    </main>
  );
}
