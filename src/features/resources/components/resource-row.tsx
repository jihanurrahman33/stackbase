import Link from "next/link";
import { ViewTransition } from "react";
import { Highlight } from "@/components/ui/highlight";
import type { Resource } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatDate, hostOf, plural } from "@/lib/format";
import { ForkCredit } from "../../sharing/fork-credit";
import { previewOf } from "../preview";
import { KINDS, resourceHref } from "../kinds";
import { FavoriteButton } from "./favorite-button";

/** Where it lives: the language, the site or the category. */
function origin(resource: Resource): string {
  switch (resource.kind) {
    case "snippet":
      return resource.details.language;
    case "bookmark":
      return hostOf(resource.details.url);
    case "note":
      return resource.details.category;
  }
}

type Props = {
  resource: Resource;
  /** Search term to mark in the title and preview. */
  term?: string;
  /**
   * Links the title to the detail heading. A view-transition name must be unique
   * on a page, so enable it only where each resource appears once.
   */
  morph?: boolean;
  /** A row in the public feed: links to the public page and names the author. */
  shared?: boolean;
};

export function ResourceRow({ resource, term = "", morph, shared }: Props) {
  const { label, tone } = KINDS[resource.kind];
  const preview = previewOf(resource, term);
  const place = origin(resource);
  const title = (
    <h3 className="truncate text-lg font-semibold">
      {/* The stretched link makes the whole row clickable. */}
      <Link href={shared ? `/feed/${resource.id}` : resourceHref(resource)} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
        <Highlight text={resource.title} term={term} />
      </Link>
    </h3>
  );
  return (
    <li className="group border-line relative grid grid-cols-[1fr_auto] gap-x-3 border-b py-4 sm:grid-cols-[8rem_1fr_auto]">
      <div className="col-span-2 mb-1 text-sm sm:col-span-1 sm:mb-0 sm:pt-1">
        <span className={cn("font-bold", tone)}>{label}</span>
        <span className="text-muted ml-2 break-all sm:ml-0 sm:block">{place}</span>
      </div>
      <div className="min-w-0">
        {morph ? <ViewTransition name={`resource-${resource.id}`}>{title}</ViewTransition> : title}
        {preview && (
          <p className={cn("text-muted mt-0.5 truncate", resource.kind === "note" ? "text-[0.9375rem]" : "font-mono text-[0.8125rem]")}>
            <Highlight text={preview} term={term} />
          </p>
        )}
        <p className="text-muted mt-1.5 flex flex-wrap gap-x-3 text-sm">
          {shared && (
            <Link href={`/u/${resource.author.username}`} className="text-ink relative z-10 font-medium underline-offset-4 hover:underline">
              @{resource.author.username}
            </Link>
          )}
          <time dateTime={resource.updatedAt}>{formatDate(resource.updatedAt)}</time>
          {!shared && resource.visibility === "public" && <span className="text-accent font-medium">Public</span>}
          {resource.forkCount > 0 && <span>{plural(resource.forkCount, "fork")}</span>}
          {resource.tags.slice(0, 5).map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </p>
        {resource.forkedFrom && <ForkCredit origin={resource.forkedFrom} />}
      </div>
      {!shared && (
        <div className="relative z-10 self-start">
          <FavoriteButton id={resource.id} favorite={resource.favorite} title={resource.title} />
        </div>
      )}
    </li>
  );
}

export function ResourceRows({ items, term, morph, shared }: { items: Resource[] } & Pick<Props, "term" | "morph" | "shared">) {
  return (
    <ul className="border-ink border-t-2">
      {items.map((resource) => (
        <ResourceRow key={resource.id} resource={resource} term={term} morph={morph} shared={shared} />
      ))}
    </ul>
  );
}
