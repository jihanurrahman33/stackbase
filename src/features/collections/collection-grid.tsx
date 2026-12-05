import { Folder } from "lucide-react";
import Link from "next/link";
import type { Collection } from "@/lib/api/types";
import { plural } from "@/lib/format";

export function CollectionGrid({ collections }: { collections: Collection[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {collections.map((collection) => (
        // The offset shadow reads as a folder with a sheet behind it.
        <li key={collection.id} className="border-line bg-surface hover:border-accent relative rounded-lg border p-4 shadow-[4px_4px_0_var(--line)]">
          <Folder className="text-pine size-5" aria-hidden />
          <h3 className="mt-3 truncate text-lg font-semibold">
            <Link href={`/collections/${collection.id}`} className="after:absolute after:inset-0">
              {collection.name}
            </Link>
          </h3>
          <p className="text-muted line-clamp-2 min-h-10 text-sm">{collection.description}</p>
          <p className="text-muted mt-2 font-mono text-xs">{plural(collection.itemCount, "item")}</p>
        </li>
      ))}
    </ul>
  );
}
