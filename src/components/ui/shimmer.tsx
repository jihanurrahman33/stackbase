import { cn } from "@/lib/cn";

export function Shimmer({ className }: { className?: string }) {
  return <div aria-hidden className={cn("shimmer rounded", className)} />;
}

function Busy({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-label={label} className={className}>
      {children}
    </div>
  );
}

/** Mirrors the layout of a resource list. */
export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Busy label="Loading list" className="border-line bg-surface divide-line divide-y rounded-lg border">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="space-y-2 p-4">
          <Shimmer className="h-4 w-2/5" />
          <Shimmer className="h-3 w-4/5" />
          <Shimmer className="h-3 w-24" />
        </div>
      ))}
    </Busy>
  );
}

export function CardGridSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <Busy label="Loading cards" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: cards }, (_, i) => (
        <Shimmer key={i} className="h-28 rounded-lg" />
      ))}
    </Busy>
  );
}

export function DetailSkeleton() {
  return (
    <Busy label="Loading" className="space-y-4">
      <Shimmer className="h-9 w-1/2" />
      <Shimmer className="h-4 w-3/4" />
      <Shimmer className="h-72 w-full rounded-lg" />
    </Busy>
  );
}
