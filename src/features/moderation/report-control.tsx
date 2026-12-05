import { Flag } from "lucide-react";
import Link from "next/link";
import { BySession } from "@/features/auth/by-session";
import { getOptionalUser } from "@/lib/api/queries";
import type { TargetType } from "@/lib/api/types";
import { ReportForm } from "./report-form";

type Props = { targetType: TargetType; targetId: string; author: string };

async function Member({ targetType, targetId, author }: Props) {
  const user = await getOptionalUser();
  if (user?.username === author) return null;
  return (
    <details>
      <summary className="inline-flex cursor-pointer items-center gap-2">
        <Flag className="size-3.5" aria-hidden /> Report this {targetType === "resource" ? "item" : "collection"}
      </summary>
      <ReportForm targetType={targetType} targetId={targetId} />
    </details>
  );
}

export function ReportControl(props: Props) {
  return (
    <aside className="border-line text-muted mt-10 border-t pt-4 text-sm">
      <BySession
        fallback={<span className="block h-5" />}
        member={<Member {...props} />}
        guest={
          <Link href="/login" className="underline underline-offset-4">
            Sign in to report this
          </Link>
        }
      />
    </aside>
  );
}
