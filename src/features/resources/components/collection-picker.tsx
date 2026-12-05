"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import type { Collection } from "@/lib/api/types";
import { setMembership } from "../actions";

type Props = { resourceId: string; collections: Collection[]; selected: string[] };

export function CollectionPicker({ resourceId, collections, selected }: Props) {
  const [members, toggle] = useOptimistic(selected, (list, id: string) =>
    list.includes(id) ? list.filter((other) => other !== id) : [...list, id],
  );
  const [pending, startTransition] = useTransition();

  if (collections.length === 0) {
    return (
      <p className="text-muted text-sm">
        No collections yet.{" "}
        <Link href="/collections" className="text-accent underline">
          Create one
        </Link>
        .
      </p>
    );
  }
  return (
    <ul className="space-y-2" aria-busy={pending}>
      {collections.map(({ id, name }) => (
        <li key={id}>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-accent size-4"
              checked={members.includes(id)}
              onChange={(event) => {
                const member = event.target.checked;
                startTransition(async () => {
                  toggle(id);
                  await setMembership(resourceId, id, member);
                });
              }}
            />
            {name}
          </label>
        </li>
      ))}
    </ul>
  );
}
