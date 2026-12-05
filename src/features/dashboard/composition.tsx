import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Dashboard } from "@/lib/api/types";
import { plural } from "@/lib/format";
import { ALL_KINDS } from "../resources/kinds";

const fills = { snippet: "bg-accent", bookmark: "bg-pine", note: "bg-plum" };

/** One bar showing what the library is made of; each segment is its legend's link. */
export function Composition({ counts }: { counts: Dashboard["counts"] }) {
  const total = counts.snippets + counts.bookmarks + counts.notes;
  return (
    <section aria-label="Library contents">
      <div aria-hidden className="bg-sunken flex h-4 gap-0.5 overflow-hidden rounded">
        {ALL_KINDS.map(({ kind, slug }) =>
          counts[slug] ? <span key={kind} className={fills[kind]} style={{ flexGrow: counts[slug] / total }} /> : null,
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {ALL_KINDS.map(({ kind, slug, singular }) => (
          <li key={kind}>
            <Link href={`/${slug}`} className="flex items-center gap-2 underline-offset-4 hover:underline">
              <span aria-hidden className={cn("size-3 rounded-sm", fills[kind])} />
              {plural(counts[slug], singular)}
            </Link>
          </li>
        ))}
        <li className="sm:ml-auto">
          <Link href="/favorites" className="underline-offset-4 hover:underline">
            {plural(counts.favorites, "favorite")}
          </Link>
        </li>
      </ul>
    </section>
  );
}
