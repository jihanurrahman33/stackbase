import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { CodeBlock } from "@/features/resources/components/code-block";
import { ALL_KINDS } from "@/features/resources/kinds";
import { cn } from "@/lib/cn";

/** The build fails if this page ever stops being prerenderable. */
export const ensureStatic = "navigation";

const sample = `ctx, stop := signal.NotifyContext(ctx, os.Interrupt)
defer stop()

go server.ListenAndServe()
<-ctx.Done()

grace, cancel := context.WithTimeout(
    context.Background(), 10*time.Second)
defer cancel()
return server.Shutdown(grace)`;

const habits = [
  { before: "A gist you cannot find", after: "Snippets searchable by language, tag or any line inside them." },
  { before: "Four hundred browser bookmarks", after: "Links with a category and your own note on why they matter." },
  { before: "notes-final-v2.txt", after: "Markdown notes that keep the story of how you fixed it." },
];

export default function HomePage() {
  return (
    <main>
      <section className="ruled border-line border-b">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
          <div>
            <p className="text-accent font-mono text-sm">personal developer knowledge hub</p>
            <h1 className="mt-4 text-5xl leading-[1.05] font-bold text-balance sm:text-6xl">Stop losing what you learn.</h1>
            <p className="text-muted mt-5 max-w-md text-lg">
              Stackbase keeps your snippets, bookmarks and technical notes in one private library you can search, from your first
              semester to your tenth year on the job.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={buttonClass({ size: "lg" })}>
                Start your library
              </Link>
              <Link href="/login" className={buttonClass({ variant: "secondary", size: "lg" })}>
                Sign in
              </Link>
            </div>
          </div>
          <div className="min-w-0">
            <div className="relative">
              <div aria-hidden className="bg-pine/20 border-line absolute inset-0 translate-x-3 translate-y-3 rounded-lg border" />
              <div className="relative">
                <CodeBlock code={sample} language="go" />
              </div>
            </div>
            <p className="text-muted mt-6 font-mono text-xs">#go #http #graceful-shutdown</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="max-w-xl text-3xl font-semibold">Where knowledge usually goes to disappear</h2>
        <dl className="border-line divide-line mt-8 divide-y border-y">
          {habits.map(({ before, after }) => (
            <div key={before} className="grid gap-2 py-5 sm:grid-cols-[18rem_1fr]">
              <dt className="text-muted font-mono text-sm line-through decoration-accent">{before}</dt>
              <dd className="text-lg">{after}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <h2 className="text-3xl font-semibold">Three kinds of things, one stack</h2>
        <p className="text-muted mt-2 max-w-xl">Group any mix of them into collections such as “PostgreSQL Optimization” or “System Design”.</p>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {ALL_KINDS.map(({ kind, plural, description, Icon, tone }) => (
            <li key={kind} className="border-line bg-surface rounded-lg border p-6">
              <Icon className={cn("size-6", tone)} aria-hidden />
              <h3 className="mt-4 text-xl font-semibold">{plural}</h3>
              <p className="text-muted mt-2 text-sm leading-6">{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
