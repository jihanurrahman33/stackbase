import "server-only";
import { notFound } from "next/navigation";
import { getResource } from "@/lib/api/queries";
import { kindFromSlug, type KindMeta } from "./kinds";

export function requireKind(slug: string): KindMeta {
  return kindFromSlug(slug) ?? notFound();
}

/** Loads a resource and 404s when it is opened under the wrong section. */
export async function requireResource(params: Promise<{ kind: string; id: string }>) {
  const { kind: slug, id } = await params;
  const meta = requireKind(slug);
  const resource = await getResource(id);
  if (resource.kind !== meta.kind) notFound();
  return resource;
}
