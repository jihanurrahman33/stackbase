import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { Shimmer } from "@/components/ui/shimmer";
import { AsyncSection } from "@/components/ui/async-section";
import { CodeBlock } from "../resources/components/code-block";
import { Markdown } from "../resources/components/markdown";

const code = `func withRetry(
    ctx context.Context, attempts int, run func() error,
) (err error) {
    for i := range attempts {
        if err = run(); err == nil {
            return nil
        }
        select {
        case <-ctx.Done():
            return ctx.Err()
        case <-time.After(time.Second << i):
        }
    }
    return err
}`;

const note = `### Deploy failed at 5pm on a Friday
The migration added a **NOT NULL** column with no default.

1. Add the column as nullable
2. Backfill in batches
3. Then add the constraint`;

function Caption({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-2xl font-extrabold">{title}</h3>
      <p className="text-muted mt-2 max-w-md leading-7">{children}</p>
    </div>
  );
}

/** Each kind shown as it really renders, each with its own shape. */
export function Specimens() {
  return (
    <section aria-labelledby="specimens" className="mx-auto max-w-6xl px-5 py-24">
      <h2 id="specimens" className="max-w-2xl text-4xl font-extrabold sm:text-5xl">
        Code, links and hard-won explanations each get the room they need
      </h2>

      <div className="mt-16 grid items-start gap-10 lg:grid-cols-[2fr_3fr]">
        <Caption title="Snippets stay runnable">
          Highlighted for the language, copied in one click, and findable by any line inside them, even half a function name.
        </Caption>
        <div className="min-w-0">
          <AsyncSection fallback={<Shimmer className="h-80 rounded-lg" />} errorTitle="The example did not load">
            <CodeBlock code={code} language="go" />
          </AsyncSection>
        </div>
      </div>

      <div className="mt-20 grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
        <div className="bg-sunken order-last rounded-xl p-6 sm:p-10 lg:order-first">
          <p className="text-pine font-mono text-xl font-medium break-all sm:text-3xl">
            use-the-index-luke.com
            <ExternalLink className="ml-2 inline size-5" aria-hidden />
          </p>
          <p className="mt-6 text-lg leading-8">
            “Read the chapter on composite indexes before adding another one. Column order was the whole problem last time.”
          </p>
          <p className="text-muted mt-4 text-sm">Your note, saved beside the link, under Article. #postgres #indexes</p>
        </div>
        <Caption title="Bookmarks remember why">
          A link alone means nothing a year later. Keep the reason with it, file it by category and search your own words.
        </Caption>
      </div>

      <div className="mt-20 grid items-start gap-10 lg:grid-cols-[2fr_3fr]">
        <Caption title="Notes keep the story">
          Write in Markdown while the fix is fresh. The next time it breaks, the cause and the steps are already there.
        </Caption>
        <div className="border-line border-t-plum rounded-xl border border-t-8 px-6 py-4 sm:px-10 sm:py-6">
          <Markdown>{note}</Markdown>
        </div>
      </div>
    </section>
  );
}
