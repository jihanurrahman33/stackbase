import Link from "next/link";
import { ViewTransition } from "react";
import type { Resource } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatDate, hostOf } from "@/lib/format";
import { KINDS, resourceHref } from "../kinds";
import { FavoriteButton } from "./favorite-button";

/** The one-line context shown under a title, chosen by kind. */
function context(resource: Resource): string {
  switch (resource.kind) {
    case "snippet":
      return resource.details.language;
    case "bookmark":
      return [hostOf(resource.details.url), resource.details.category].filter(Boolean).join(" · ");
    case "note":
      return resource.details.category || "note";
  }
}

/**
 * `morph` links a row's title to the detail heading. A view-transition name must
 * be unique on a page, so enable it only where each resource appears once.
 */
export function ResourceRow({ resource, morph }: { resource: Resource; morph: boolean }) {
  const { Icon, tone } = KINDS[resource.kind];
  const title = (
    <h3 className="truncate font-sans text-base font-medium">
      {/* The stretched link makes the whole row clickable. */}
      <Link href={resourceHref(resource)} className="after:absolute after:inset-0">
        {resource.title}
      </Link>
    </h3>
  );
  return (
    <li className="group hover:bg-sunken/60 relative flex items-start gap-3 p-4">
      <Icon className={cn("mt-1 size-4 shrink-0", tone)} aria-label={resource.kind} />
      <div className="min-w-0 flex-1">
        {morph ? <ViewTransition name={`resource-${resource.id}`}>{title}</ViewTransition> : title}
        {resource.description && <p className="text-muted truncate text-sm">{resource.description}</p>}
        <p className="text-muted mt-1 flex flex-wrap gap-x-3 font-mono text-xs">
          <span>{context(resource)}</span>
          <time dateTime={resource.updatedAt}>{formatDate(resource.updatedAt)}</time>
          {resource.tags.slice(0, 4).map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </p>
      </div>
      <div className="relative z-10">
        <FavoriteButton id={resource.id} favorite={resource.favorite} title={resource.title} />
      </div>
    </li>
  );
}

export function ResourceRows({ items, morph = false }: { items: Resource[]; morph?: boolean }) {
  return (
    <ul className="border-line bg-surface divide-line divide-y overflow-hidden rounded-lg border">
      {items.map((resource) => (
        <ResourceRow key={resource.id} resource={resource} morph={morph} />
      ))}
    </ul>
  );
}
