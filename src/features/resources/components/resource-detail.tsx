import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import { AsyncSection } from "@/components/ui/async-section";
import { buttonClass } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { CopyButton } from "@/components/ui/copy-button";
import { Shimmer } from "@/components/ui/shimmer";
import { PageHeader } from "@/components/ui/surface";
import { getCollections, getMemberships } from "@/lib/api/queries";
import type { Resource } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { deleteResource } from "../actions";
import { ForkCredit } from "../../sharing/fork-credit";
import { VisibilityControl } from "../../sharing/visibility-control";
import { KINDS, resourceHref } from "../kinds";
import { CodeBlock } from "./code-block";
import { CollectionPicker } from "./collection-picker";
import { FavoriteButton } from "./favorite-button";
import { Markdown } from "./markdown";
import { TrackView } from "./track-view";

export function ResourceBody({ resource, untrusted }: { resource: Resource; untrusted?: boolean }) {
  switch (resource.kind) {
    case "snippet":
      return (
        <AsyncSection fallback={<Shimmer className="h-64 rounded-lg" />} errorTitle="The code could not be highlighted">
          <CodeBlock code={resource.details.code} language={resource.details.language} />
        </AsyncSection>
      );
    case "bookmark":
      return (
        <div className="space-y-4">
          <div className="border-line bg-surface flex flex-wrap items-center gap-3 rounded-lg border p-4">
            <a href={resource.details.url} target="_blank" rel={untrusted ? "nofollow ugc noopener noreferrer" : "noopener noreferrer"} className="text-accent min-w-0 flex-1 font-mono text-sm break-all underline">
              {resource.details.url}
              <ExternalLink className="ml-1 inline size-3.5" aria-label="opens in a new tab" />
            </a>
            <CopyButton value={resource.details.url} />
          </div>
          {resource.details.notes && <p className="max-w-[70ch] leading-7 whitespace-pre-wrap">{resource.details.notes}</p>}
        </div>
      );
    case "note":
      return <Markdown untrusted={untrusted}>{resource.details.body}</Markdown>;
  }
}

async function Memberships({ id }: { id: string }) {
  const [collections, selected] = await Promise.all([getCollections(), getMemberships(id)]);
  return <CollectionPicker resourceId={id} collections={collections} selected={selected} />;
}

export function ResourceDetail({ resource }: { resource: Resource }) {
  const { slug, singular } = KINDS[resource.kind];
  return (
    <article>
      <TrackView id={resource.id} />
      <PageHeader
        title={
          <ViewTransition name={`resource-${resource.id}`}>
            <span>{resource.title}</span>
          </ViewTransition>
        }
        description={resource.description}
        actions={
          <>
            <FavoriteButton id={resource.id} favorite={resource.favorite} title={resource.title} />
            <Link href={`${resourceHref(resource)}/edit`} className={buttonClass({ variant: "secondary", size: "sm" })}>
              <Pencil className="size-4" aria-hidden /> Edit
            </Link>
            <ConfirmAction
              trigger={
                <>
                  <Trash2 className="size-4" aria-hidden /> Delete
                </>
              }
              title={`Delete this ${singular}?`}
              description="This removes it from your library and every collection. It cannot be undone."
              confirmLabel="Delete"
              action={deleteResource.bind(null, resource.kind, resource.id)}
            />
          </>
        }
      />
      {resource.forkedFrom && (
        <div className="-mt-5 mb-6">
          <ForkCredit origin={resource.forkedFrom} />
        </div>
      )}
      <VisibilityControl resource={resource} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <ResourceBody resource={resource} />
        <aside className="space-y-6 text-sm">
          <section>
            <h2 className="mb-2 text-sm font-semibold">Tags</h2>
            {resource.tags.length === 0 && <p className="text-muted">None</p>}
            <ul className="flex flex-wrap gap-1.5">
              {resource.tags.map((tag) => (
                <li key={tag}>
                  <Link href={`/${slug}?tag=${encodeURIComponent(tag)}`} className="border-line bg-surface hover:border-accent rounded-md border px-2.5 py-1 text-sm">
                    #{tag}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mb-2 text-sm font-semibold">Collections</h2>
            <AsyncSection fallback={<Shimmer className="h-16" />} errorTitle="Collections did not load">
              <Memberships id={resource.id} />
            </AsyncSection>
          </section>
          <p className="text-muted space-y-1 text-sm">
            <span className="block">added {formatDate(resource.createdAt)}</span>
            <span className="block">updated {formatDate(resource.updatedAt)}</span>
          </p>
        </aside>
      </div>
    </article>
  );
}
