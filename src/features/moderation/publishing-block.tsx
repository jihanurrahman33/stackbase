import { ShieldAlert } from "lucide-react";
import { getUser } from "@/lib/api/queries";
import type { Removal } from "@/lib/api/types";
import { REASONS } from "./reasons";

/** The notice shown in place of the publish control, or null when publishing is allowed. */
export async function publishingBlock(removal: Removal | null) {
  const suspended = (await getUser()).publishingSuspended;
  if (!removal && !suspended) return null;
  return (
    <div role="status" className="border-danger/50 mb-8 flex items-start gap-3 rounded-lg border px-4 py-3 text-sm">
      <ShieldAlert className="text-danger mt-0.5 size-4 shrink-0" aria-hidden />
      <p>
        {removal ? (
          <>
            <strong>Removed from public view by a moderator.</strong> Reason: {REASONS[removal.reason]}. It stays in your private library.
          </>
        ) : (
          <>
            <strong>Publishing is suspended on your account.</strong> Your library still works privately.
          </>
        )}
      </p>
    </div>
  );
}
