import Link from "next/link";
import type { Collection } from "@/lib/api/types";
import { plural } from "@/lib/format";

/** A table of contents: names first, sizes aligned on the right. */
export function CollectionList({ collections }: { collections: Collection[] }) {
  return (
    <ul className="border-ink border-t-2">
      {collections.map((collection) => (
        <li key={collection.id} className="group border-line relative flex items-baseline justify-between gap-4 border-b py-4">
          <div className="min-w-0">
            <h3 className="text-lg leading-snug font-bold break-words">
              <Link href={`/collections/${collection.id}`} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
                {collection.name}
              </Link>
            </h3>
            {collection.description && <p className="text-muted mt-0.5 line-clamp-2 text-sm">{collection.description}</p>}
          </div>
          <span className="text-muted shrink-0 text-sm tabular-nums">{plural(collection.itemCount, "item")}</span>
        </li>
      ))}
    </ul>
  );
}
