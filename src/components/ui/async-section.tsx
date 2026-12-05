import { Suspense, type ReactNode } from "react";
import { SectionBoundary } from "./error-panel";

/** The standard wrapper for server data: skeleton while loading, retry on failure. */
export function AsyncSection({ fallback, errorTitle, children }: { fallback: ReactNode; errorTitle: string; children: ReactNode }) {
  return (
    <SectionBoundary title={errorTitle}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </SectionBoundary>
  );
}
