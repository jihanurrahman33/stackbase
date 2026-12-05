import { Globe, Lock } from "lucide-react";
import Link from "next/link";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Collection } from "@/lib/api/types";
import { plural } from "@/lib/format";
import { publishingBlock } from "../moderation/publishing-block";
import { setCollectionVisibility } from "./actions";

const warning = "Anyone, signed in or not, will be able to read them, including your notes. Check for keys, passwords and internal addresses.";

export async function CollectionVisibility({ collection }: { collection: Collection }) {
  const isPublic = collection.visibility === "public";
  const blocked = !isPublic && (await publishingBlock(collection.removal));
  if (blocked) return blocked;
  const hidden = collection.itemCount - collection.publicItemCount;
  const publish = setCollectionVisibility.bind(null, collection.id, "public");

  return (
    <div className="bg-sunken mb-8 flex flex-wrap items-center gap-3 rounded-lg px-4 py-3">
      {isPublic ? <Globe className="text-accent size-4" aria-hidden /> : <Lock className="text-muted size-4" aria-hidden />}
      <p className="min-w-0 flex-1 basis-64 text-sm">
        {isPublic ? (
          <>
            <strong>Public collection.</strong>{" "}
            {hidden > 0 ? `${plural(hidden, "item")} added since are private and not shown.` : "Anyone can read and fork it."}{" "}
            <Link href={`/feed/collections/${collection.id}`} className="text-accent underline underline-offset-4">
              View public page
            </Link>
          </>
        ) : (
          <>
            <strong>Private collection.</strong> Only you can see it.
          </>
        )}
      </p>
      {isPublic && hidden > 0 && (
        <ConfirmAction
          tone="primary"
          trigger={`Publish ${plural(hidden, "item")}`}
          title={`Publish ${plural(hidden, "private item")}?`}
          description={warning}
          confirmLabel="Publish"
          action={publish}
        />
      )}
      {isPublic ? (
        <form action={setCollectionVisibility.bind(null, collection.id, "private")}>
          <SubmitButton variant="secondary" size="sm" title="Items stay public until you make each one private.">
            Make private
          </SubmitButton>
        </form>
      ) : (
        <ConfirmAction
          tone="primary"
          trigger="Share collection"
          title={`Publish this collection and its ${plural(collection.itemCount, "item")}?`}
          description={`${hidden > 0 ? `${plural(hidden, "private item")} will become public. ` : ""}${warning} Making the collection private later does not make its items private, and forks stay with whoever made them.`}
          confirmLabel="Publish"
          action={publish}
        />
      )}
    </div>
  );
}
