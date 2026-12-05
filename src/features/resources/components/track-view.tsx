"use client";

import { useEffect } from "react";
import { recordAccess } from "../actions";

/** Records a real view. Doing it during render would also count prefetches. */
export function TrackView({ id }: { id: string }) {
  useEffect(() => {
    void recordAccess(id);
  }, [id]);
  return null;
}
