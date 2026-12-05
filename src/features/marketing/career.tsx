import { cn } from "@/lib/cn";
import type { Kind } from "@/lib/api/types";

type Layer = { title: string; kind: Kind };
type Stage = { when: string; says: string; layers: Layer[] };

const fills: Record<Kind, string> = { snippet: "bg-accent", bookmark: "bg-pine", note: "bg-plum" };

/** Each stage keeps everything from the one before: that is the point. */
const first: Layer[] = [
  { title: "How git rebase actually works", kind: "note" },
  { title: "MDN: Array methods", kind: "bookmark" },
];
const second: Layer[] = [
  { title: "Retry with backoff", kind: "snippet" },
  { title: "The deploy that broke on Friday", kind: "note" },
  { title: "Find what is listening on a port", kind: "snippet" },
];
const third: Layer[] = [
  { title: "Why we split the billing service", kind: "note" },
  { title: "Postgres locking reference", kind: "bookmark" },
  { title: "Zero-downtime migration checklist", kind: "note" },
];

const stages: Stage[] = [
  { when: "While studying", says: "The first things worth keeping.", layers: first },
  { when: "In your first job", says: "Fixes you never want to work out twice.", layers: [...second, ...first] },
  { when: "Years in", says: "The answers other people come to you for.", layers: [...third, ...second, ...first] },
];

export function Career() {
  return (
    <section aria-labelledby="career" className="bg-sunken">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <h2 id="career" className="max-w-2xl text-4xl font-extrabold sm:text-5xl">
          Start it once. Keep it for your whole career.
        </h2>
        <ol className="mt-14 grid items-end gap-10 md:grid-cols-3 md:gap-6">
          {stages.map((stage) => (
            <li key={stage.when} className="flex flex-col">
              <ul aria-label={`Example library: ${stage.when.toLowerCase()}`} className="space-y-1">
                {stage.layers.map((layer) => (
                  <li key={layer.title} className="bg-surface flex items-center gap-3 overflow-hidden rounded-md pr-3 text-sm">
                    <span className={cn("w-2 self-stretch", fills[layer.kind])} aria-label={layer.kind} />
                    <span className="truncate py-2">{layer.title}</span>
                  </li>
                ))}
              </ul>
              <div className="border-ink mt-3 border-t-4 pt-3">
                <h3 className="text-xl font-extrabold">{stage.when}</h3>
                <p className="text-muted">{stage.says}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
