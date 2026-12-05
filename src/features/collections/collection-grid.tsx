import Link from "next/link";
import type { Collection } from "@/lib/api/types";
import { plural } from "@/lib/format";
import { ForkCredit } from "../sharing/fork-credit";

/** A table of contents: names first, sizes aligned on the right. */
export function CollectionList({ collections, shared }: { collections: Collection[]; shared?: boolean }) {
  return (
    <ul className="border-ink border-t-2">
      {collections.map((collection) => (
        <li key={collection.id} className="group border-line relative flex items-baseline justify-between gap-4 border-b py-4">
          <div className="min-w-0">
            <h3 className="text-lg leading-snug font-bold break-words">
              <Link href={shared ? `/feed/collections/${collection.id}` : `/collections/${collection.id}`} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
                {collection.name}
              </Link>
            </h3>
            {collection.description && <p className="text-muted mt-0.5 line-clamp-2 text-sm">{collection.description}</p>}
            <p className="mt-1 flex flex-wrap gap-x-3 text-sm">
              {shared ? (
                <Link href={`/u/${collection.author.username}`} className="relative z-10 font-medium underline-offset-4 hover:underline">
                  @{collection.author.username}
                </Link>
              ) : (
                collection.visibility === "public" && <span className="text-accent font-medium">Public</span>
              )}
              {collection.forkCount > 0 && <span className="text-muted">{plural(collection.forkCount, "fork")}</span>}
            </p>
            {collection.forkedFrom && <ForkCredit origin={collection.forkedFrom} base="/feed/collections" />}
          </div>
          <span className="text-muted shrink-0 text-sm tabular-nums">{plural(collection.itemCount, "item")}</span>
        </li>
      ))}
    </ul>
  );
}
