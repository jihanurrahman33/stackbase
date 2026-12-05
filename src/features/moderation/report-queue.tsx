import Link from "next/link";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { SubmitButton } from "@/components/ui/submit-button";
import { EmptyState } from "@/components/ui/surface";
import type { Report } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { dismissReport, removeReported, restoreReported } from "./actions";
import { REASONS } from "./reasons";

const publicHref = (r: Report) => (r.targetType === "resource" ? `/feed/${r.targetId}` : `/feed/collections/${r.targetId}`);

function Decisions({ report }: { report: Report }) {
  if (report.status === "open") {
    return (
      <>
        <form action={dismissReport.bind(null, report.id)}>
          <SubmitButton variant="secondary" size="sm">
            Dismiss
          </SubmitButton>
        </form>
        <ConfirmAction
          trigger="Take down"
          title={`Take down “${report.title}”?`}
          description="It becomes private and its owner cannot publish it again until you restore it."
          confirmLabel="Take down"
          action={removeReported.bind(null, report.id)}
          fields={
            <>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="includeForks" defaultChecked className="accent-accent size-4" />
                Also take down public forks of it
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="suspendAuthor" className="accent-accent size-4" />
                Stop @{report.author} publishing and hide all their public content
              </label>
            </>
          }
        />
      </>
    );
  }
  return (
    <>
      <span className="text-muted text-sm">
        {report.status} by @{report.resolvedBy || "a former moderator"}
        {report.resolvedAt && ` on ${formatDate(report.resolvedAt)}`}
      </span>
      {report.status === "removed" && (
        <form action={restoreReported.bind(null, report.id)}>
          <SubmitButton variant="secondary" size="sm">
            Restore
          </SubmitButton>
        </form>
      )}
    </>
  );
}

export function ReportQueue({ reports, open }: { reports: Report[]; open: boolean }) {
  if (reports.length === 0) {
    return (
      <EmptyState title={open ? "Nothing waiting" : "No decisions yet"}>
        {open ? "New reports from readers will appear here, oldest first." : "Dismissed and removed reports are kept here."}
      </EmptyState>
    );
  }
  return (
    <ul className="border-ink border-t-2">
      {reports.map((report) => (
        <li key={report.id} className="border-line space-y-2 border-b py-5">
          <h3 className="text-lg font-bold break-words">{report.title}</h3>
          <p className="text-muted text-sm">
            <strong className="text-danger">{REASONS[report.reason]}</strong>. {report.targetType === "resource" ? "Item" : "Collection"} by @
            {report.author}, reported by {report.reporter ? `@${report.reporter}` : "a deleted account"} on {formatDate(report.createdAt)}.
          </p>
          {report.details && <p className="text-sm whitespace-pre-wrap">“{report.details}”</p>}
          <details>
            <summary className="cursor-pointer text-sm">Content as reported</summary>
            {/* Plain text on purpose: reported content is never rendered. */}
            <pre className="bg-sunken mt-2 max-h-64 overflow-auto rounded-lg p-3 font-mono text-xs break-words whitespace-pre-wrap">
              {report.snapshot}
            </pre>
          </details>
          <div className="flex flex-wrap items-center gap-2">
            <Decisions report={report} />
            {report.public && (
              <Link href={publicHref(report)} className="text-accent text-sm underline underline-offset-4">
                View public page
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
