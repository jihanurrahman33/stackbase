import { GitFork } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AsyncSection } from "@/components/ui/async-section";
import { buttonClass } from "@/components/ui/button";
import { DetailSkeleton } from "@/components/ui/shimmer";
import { SubmitButton } from "@/components/ui/submit-button";
import { PageHeader } from "@/components/ui/surface";
import { BySession } from "@/features/auth/by-session";
import { ResourceBody } from "@/features/resources/components/resource-detail";
import { KINDS, resourceHref } from "@/features/resources/kinds";
import { forkResource } from "@/features/sharing/actions";
import { ForkCredit } from "@/features/sharing/fork-credit";
import { getOptionalUser, getPublicResource } from "@/lib/api/queries";
import type { Resource } from "@/lib/api/types";
import { formatDate, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Shared item" };

/** Owners get a way back to their copy; everyone else can fork. */
async function MemberAction({ resource }: { resource: Resource }) {
  const user = await getOptionalUser();
  if (user?.username === resource.author.username) {
    return (
      <Link href={resourceHref(resource)} className={buttonClass({ variant: "secondary" })}>
        Open in your library
      </Link>
    );
  }
  return (
    <form action={forkResource.bind(null, resource.id)}>
      <SubmitButton>
        <GitFork className="size-4" aria-hidden /> Fork to my library
      </SubmitButton>
    </form>
  );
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
          <BySession
            fallback={<span aria-hidden className="h-10 w-44" />}
            member={<MemberAction resource={resource} />}
            guest={
              <Link href="/login" className={buttonClass()}>
                Sign in to fork
              </Link>
            }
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
