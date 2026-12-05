import type { Resource } from "@/lib/api/types";

function content(resource: Resource): string {
  switch (resource.kind) {
    case "snippet":
      return resource.details.code;
    case "bookmark":
      return resource.details.notes || resource.details.url;
    case "note":
      return resource.details.body;
  }
}

/** One line of the real content: the line that matched the search, else the first. */
export function previewOf(resource: Resource, term: string): string {
  const lines = content(resource)
    .split("\n")
    // Headings repeat the title; strip Markdown markers from the rest.
    .filter((line) => line.trim() && !(resource.kind === "note" && line.startsWith("#")))
    .map((line) => (resource.kind === "note" ? line.replace(/\*\*|`|^>\s*/g, "") : line).trim());
  const hit = term ? lines.find((line) => line.toLowerCase().includes(term.toLowerCase())) : undefined;
  return (hit ?? lines[0] ?? resource.description).slice(0, 220);
}
