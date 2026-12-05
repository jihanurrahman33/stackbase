"use client";

import { useOffline } from "next/offline";

/** Next.js retries pending navigations once the connection returns. */
export function OfflineBanner() {
  const offline = useOffline();
  if (!offline) return null;
  return (
    <p role="status" className="bg-mark text-mark-ink fixed inset-x-0 bottom-0 z-50 px-4 py-2 text-center text-sm">
      You are offline. Stackbase will catch up when your connection returns.
    </p>
  );
}
