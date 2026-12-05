import { Globe, Lock } from "lucide-react";
import Link from "next/link";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Resource } from "@/lib/api/types";
import { publishingBlock } from "../moderation/publishing-block";
import { setVisibility } from "./actions";

/** Publishing asks first, because it cannot take back copies others have made. */
export async function VisibilityControl({ resource }: { resource: Resource }) {
  const isPublic = resource.visibility === "public";
  const blocked = !isPublic && (await publishingBlock(resource.removal));
  if (blocked) return blocked;
  return (
    <div className="bg-sunken mb-8 flex flex-wrap items-center gap-3 rounded-lg px-4 py-3">
      {isPublic ? <Globe className="text-accent size-4" aria-hidden /> : <Lock className="text-muted size-4" aria-hidden />}
      <p className="min-w-0 flex-1 text-sm">
        {isPublic ? (
          <>
            <strong>Public.</strong> Anyone can read and fork this.{" "}
            <Link href={`/feed/${resource.id}`} className="text-accent underline underline-offset-4">
              View public page
            </Link>
          </>
        ) : (
          <>
            <strong>Private.</strong> Only you can see this.
          </>
        )}
      </p>
      {isPublic ? (
        <form action={setVisibility.bind(null, resource.id, "private")}>
          <SubmitButton variant="secondary" size="sm">
            Make private
          </SubmitButton>
        </form>
      ) : (
        <ConfirmAction
          tone="primary"
          trigger="Make public"
          title="Publish to the feed?"
          description="Anyone, signed in or not, will be able to read everything in this item, including your notes on it. Check for keys, passwords and internal addresses. Copies people fork stay theirs even if you make it private again."
          confirmLabel="Publish"
          action={setVisibility.bind(null, resource.id, "public")}
        />
      )}
    </div>
  );
}
