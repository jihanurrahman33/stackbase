"use client";

import { Star } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { setFavorite } from "../actions";

export function FavoriteButton({ id, favorite, title }: { id: string; favorite: boolean; title: string }) {
  const [optimistic, setOptimistic] = useOptimistic(favorite);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      setOptimistic(!optimistic);
      setFailed(false);
      try {
        await setFavorite(id, !optimistic);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={optimistic}
      aria-label={`${optimistic ? "Remove" : "Add"} ${title} ${optimistic ? "from" : "to"} favorites`}
      title={failed ? "Could not save. Try again." : undefined}
      className={cn("hover:bg-sunken rounded-md p-2", failed ? "text-danger" : optimistic ? "text-ochre" : "text-muted")}
    >
      <Star className={cn("size-4", optimistic && "fill-current")} aria-hidden />
    </button>
  );
}
