"use client";

import { catchError, type ErrorInfo } from "next/error";
import { Button } from "./button";

export function ErrorPanel({ title, retry }: { title: string; retry: () => void }) {
  return (
    <div role="alert" className="border-danger/40 bg-surface rounded-lg border p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-muted mt-1 text-sm">Your data is safe. This is usually temporary.</p>
      <Button variant="secondary" size="sm" className="mt-4" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}

function Fallback({ title }: { title: string }, { retry }: ErrorInfo) {
  return <ErrorPanel title={title} retry={retry} />;
}

/** Isolates one section, so its failure leaves the rest of the page usable. */
export const SectionBoundary = catchError(Fallback);
