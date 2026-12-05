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

/** Mirrors the ruled rows of a resource or collection list. */
export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Busy label="Loading list" className="border-line border-t-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="border-line space-y-2 border-b py-4">
          <Shimmer className="h-5 w-2/5" />
          <Shimmer className="h-3.5 w-4/5" />
          <Shimmer className="h-3.5 w-24" />
        </div>
      ))}
    </Busy>
  );
}

export function DetailSkeleton() {
  return (
    <Busy label="Loading" className="space-y-4">
      <Shimmer className="h-10 w-1/2" />
      <Shimmer className="h-4 w-3/4" />
      <Shimmer className="h-72 w-full rounded-lg" />
    </Busy>
  );
}
