import { GitFork } from "lucide-react";
import Link from "next/link";
import type { ForkOrigin } from "@/lib/api/types";

const link = "text-accent relative z-10 underline underline-offset-4";

/** "Forked from @someone / Title", degrading as the original disappears. */
export function ForkCredit({ origin, base = "/feed" }: { origin: ForkOrigin; base?: "/feed" | "/feed/collections" }) {
  return (
    <p className="text-muted flex flex-wrap items-center gap-x-1.5 text-sm">
      <GitFork className="size-3.5" aria-hidden />
      Forked from
      {origin.username ? (
        <>
          <Link href={`/u/${origin.username}`} className={link}>
            @{origin.username}
          </Link>
          {origin.sourceId ? (
            <>
              <span aria-hidden>/</span>
              <Link href={`${base}/${origin.sourceId}`} className={link}>
                {origin.title}
              </Link>
            </>
          ) : (
            <span>(the original is no longer public)</span>
          )}
        </>
      ) : (
        <span>a deleted account</span>
      )}
    </p>
  );
}
