"use client";

import { useState } from "react";
import { Highlight } from "@/components/ui/highlight";
import { cn } from "@/lib/cn";
import { KINDS } from "../resources/kinds";
import { SAMPLES, SUGGESTIONS } from "./sample-library";

/** The product's core promise, usable before signing up. */
export function SearchDemo() {
  const [query, setQuery] = useState("timeout");
  const [picked, setPicked] = useState(0);
  const term = query.trim();
  const matches = SAMPLES.filter((s) => `${s.title}\n${s.meta}\n${s.body}`.toLowerCase().includes(term.toLowerCase()));
  const open = matches[Math.min(picked, matches.length - 1)];

  function search(next: string) {
    setQuery(next);
    setPicked(0);
  }

  return (
    <div className="bg-surface text-ink overflow-hidden rounded-xl shadow-2xl shadow-[#0a1260]/40">
      <div className="border-line flex flex-wrap items-center gap-3 border-b px-5 py-4">
        <input
          type="search"
          value={query}
          onChange={(event) => search(event.target.value)}
          aria-label="Search the sample library"
          placeholder="Search the sample library"
          className="min-w-48 flex-1 bg-transparent text-xl font-medium outline-none focus-visible:underline focus-visible:decoration-[#ffd84d] focus-visible:decoration-4 focus-visible:underline-offset-8"
        />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Try</span>
          {SUGGESTIONS.map((word) => (
            <button key={word} type="button" onClick={() => search(word)} className="bg-sunken hover:bg-line rounded-md px-2.5 py-1">
              {word}
            </button>
          ))}
        </div>
      </div>
      <div className="grid md:h-[23rem] md:grid-cols-[2fr_3fr]">
        <ul className="border-line overflow-y-auto md:border-r" aria-label="Matching entries">
          {matches.map((sample, i) => (
            <li key={sample.title}>
              <button
                type="button"
                onClick={() => setPicked(i)}
                aria-pressed={sample === open}
                className={cn("block w-full px-5 py-3.5 text-left", sample === open ? "bg-sunken" : "hover:bg-sunken/60")}
              >
                <span className="block font-semibold">
                  <Highlight text={sample.title} term={term} />
                </span>
                <span className="text-muted mt-0.5 block text-sm">
                  <span className={cn("font-medium", KINDS[sample.kind].tone)}>{KINDS[sample.kind].label}</span> in {sample.meta}
                </span>
              </button>
            </li>
          ))}
          {matches.length === 0 && (
            <li className="text-muted px-5 py-4 text-sm">No sample matches “{term}”. Your own library will have its own words in it.</li>
          )}
        </ul>
        <pre className="min-h-52 overflow-auto p-5 font-mono text-[0.8125rem] leading-6" aria-live="polite">
          {open && <Highlight text={open.body} term={term} />}
        </pre>
      </div>
    </div>
  );
}
