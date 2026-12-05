import type { Resource } from "@/lib/api/types";

/** The most used tags among the items given, commonest first. */
export function commonTags(items: Resource[], limit: number): Array<[tag: string, count: number]> {
  const counts = new Map<string, number>();
  for (const tag of items.flatMap((item) => item.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b)).slice(0, limit);
}

/** The snippet others have forked most, if any snippet has been published. */
export function mostForkedSnippet(items: Resource[]) {
  return items
    .filter((item) => item.kind === "snippet")
    .reduce<Extract<Resource, { kind: "snippet" }> | undefined>(
      (best, item) => (!best || item.forkCount > best.forkCount ? item : best),
      undefined,
    );
}
