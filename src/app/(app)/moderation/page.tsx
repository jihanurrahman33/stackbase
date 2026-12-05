import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AsyncSection } from "@/components/ui/async-section";
import { Pagination } from "@/components/ui/pagination";
import { ListSkeleton } from "@/components/ui/shimmer";
import { SubmitButton } from "@/components/ui/submit-button";
import { PageHeader } from "@/components/ui/surface";
import { unsuspend } from "@/features/moderation/actions";
import { ReportQueue } from "@/features/moderation/report-queue";
import { getReports, getSuspended, getUser } from "@/lib/api/queries";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Moderation" };

async function Queue({ searchParams }: Pick<PageProps<"/moderation">, "searchParams">) {
  // Members get the same 404 as for any page that does not exist.
  if ((await getUser()).role !== "moderator") notFound();
  const params = await searchParams;
  const status = params.status === "resolved" ? "resolved" : "open";
  const page = Math.max(1, Number(params.page) || 1);
  const [reports, suspended] = await Promise.all([getReports(status, page), getSuspended()]);

  return (
    <>
      <nav aria-label="Report status" className="border-line mb-6 flex gap-6 border-b">
        {(["open", "resolved"] as const).map((tab) => (
          <Link
            key={tab}
            href={`/moderation?status=${tab}`}
            aria-current={tab === status ? "page" : undefined}
            className={cn("-mb-px border-b-4 pb-2 font-semibold capitalize", tab === status ? "border-accent" : "text-muted border-transparent")}
          >
            {tab}
          </Link>
        ))}
      </nav>
      <ReportQueue reports={reports.items} open={status === "open"} />
      <Pagination page={reports.page} pageSize={reports.pageSize} total={reports.total} hrefFor={(n) => `/moderation?status=${status}&page=${n}`} />
      {suspended.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-3 text-xl font-bold">Suspended from publishing</h2>
          <ul className="border-ink border-t-2">
            {suspended.map(({ username, name }) => (
              <li key={username} className="border-line flex items-center justify-between gap-3 border-b py-3">
                <span>
                  {name} <span className="text-muted">@{username}</span>
                </span>
                <form action={unsuspend.bind(null, username)}>
                  <SubmitButton variant="secondary" size="sm">
                    Allow publishing
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default function ModerationPage({ searchParams }: PageProps<"/moderation">) {
  return (
    <>
      <PageHeader title="Moderation" description="Reports about public items and collections." />
      <AsyncSection fallback={<ListSkeleton />} errorTitle="The queue did not load">
        <Queue searchParams={searchParams} />
      </AsyncSection>
    </>
  );
}
