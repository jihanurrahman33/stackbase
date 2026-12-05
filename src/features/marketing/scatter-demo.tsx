"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Kind } from "@/lib/api/types";
import { KINDS } from "../resources/kinds";

type Box = { l: string; t: string; w: string; h: string; r: string };

type Fragment = {
  title: string;
  kind: Kind;
  detail: string;
  /** Where it lies while scattered, on wide screens. */
  box: Box;
  /** How it looked wherever it was left. */
  raw: ReactNode;
};

function Window({ bar, className, children }: { bar: ReactNode; className: string; children: ReactNode }) {
  return (
    <div className={cn("flex h-full flex-col overflow-hidden rounded-lg shadow-xl shadow-[#050c4a]/40", className)}>
      <div className="flex items-center gap-1.5 border-b border-current/10 px-3 py-2 text-xs">{bar}</div>
      <div className="min-h-0 flex-1 overflow-hidden p-3">{children}</div>
    </div>
  );
}

const dots = (
  <span aria-hidden className="mr-2 flex gap-1">
    <i className="size-2.5 rounded-full bg-[#ff6159]" />
    <i className="size-2.5 rounded-full bg-[#ffbd2e]" />
    <i className="size-2.5 rounded-full bg-[#28c941]" />
  </span>
);

const tabs = ["Stack Overfl…", "Use the ind…", "docs", "docs", "GitHub", "Untitled", "MDN", "docs", "(3) Inbox"];

const fragments: Fragment[] = [
  {
    title: "Find what is listening on a port",
    kind: "snippet",
    detail: "bash",
    box: { l: "0%", t: "34px", w: "46%", h: "178px", r: "-2.5deg" },
    raw: (
      <Window className="bg-[#0b0f1f] text-[#d5dbf5]" bar={<>{dots}zsh</>}>
        <pre className="font-mono text-xs leading-6">
          {`$ history | grep -i port
  811  npm run dev -- --port 3001
 1204  kill -9 48213
 1377  `}
          <span className="text-[#ffd84d]">lsof -nP -iTCP:3000 -sTCP:LISTEN</span>
          {`
$ ▍`}
        </pre>
      </Window>
    ),
  },
  {
    title: "Use the index, Luke",
    kind: "bookmark",
    detail: "use-the-index-luke.com",
    box: { l: "41%", t: "0px", w: "58%", h: "128px", r: "1.8deg" },
    raw: (
      <Window
        className="bg-[#e6e9f2] text-[#2a2f45]"
        bar={
          <>
            {dots}
            <span className="flex min-w-0 flex-1 gap-0.5 overflow-hidden">
              {tabs.map((tab, i) => (
                <span key={i} className={cn("w-14 shrink truncate rounded-t px-1.5 py-0.5", i === 1 ? "bg-white" : "bg-black/5")}>
                  {tab}
                </span>
              ))}
            </span>
          </>
        }
      >
        <p className="truncate rounded-full bg-white px-3 py-1.5 font-mono text-xs">use-the-index-luke.com/sql/where-clause</p>
        <p className="mt-2 text-xs">Bookmarked in a folder called “read later”.</p>
      </Window>
    ),
  },
  {
    title: "Why the API kept running out of connections",
    kind: "note",
    detail: "debugging",
    box: { l: "7%", t: "232px", w: "39%", h: "184px", r: "2.2deg" },
    raw: (
      <Window className="bg-[#fffbe0] text-[#3a3413]" bar={<>notes-final-v2 (copy).txt</>}>
        <pre className="font-mono text-xs leading-6 whitespace-pre-wrap">{`conn leak!!! took all of tuesday
it was the early return
rows.Close() never ran
TODO write this up properly`}</pre>
      </Window>
    ),
  },
  {
    title: "Debounce a changing value",
    kind: "snippet",
    detail: "typescript",
    box: { l: "52%", t: "188px", w: "43%", h: "172px", r: "-1.6deg" },
    raw: (
      <Window className="bg-white text-[#101a3a]" bar={<strong># frontend-help</strong>}>
        <div className="space-y-2.5 text-sm">
          <p>
            <strong>you</strong> <span className="text-xs text-[#55607d]">14 March</span>
            <br />
            anyone still have that debounce hook I wrote?
          </p>
          <p>
            <strong>teammate</strong> <span className="text-xs text-[#55607d]">14 March</span>
            <br />
            was it in the old repo? 😬
          </p>
        </div>
      </Window>
    ),
  },
];

/** The problem and the product in one gesture: gather what was lying around. */
export function ScatterDemo() {
  const [stacked, setStacked] = useState(false);
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-lg font-semibold">
          {stacked ? "The same four things, now in one library you can search." : "Four things you already learned, in four places."}
        </p>
        <button
          type="button"
          onClick={() => setStacked((value) => !value)}
          aria-pressed={stacked}
          className="rounded-md bg-[#ffd84d] px-5 py-2.5 font-bold text-[#101a3a] hover:bg-white"
        >
          {stacked ? "Scatter them again" : "Stack them"}
        </button>
      </div>
      <ul className="space-y-3 lg:relative lg:h-[26.5rem] lg:space-y-0">
        {fragments.map((fragment, i) => {
          const box = stacked ? { l: "10%", t: `${i * 104 + 8}px`, w: "80%", h: "92px", r: "0deg" } : fragment.box;
          const { label, tone } = KINDS[fragment.kind];
          return (
            <li
              key={fragment.title}
              style={{ "--l": box.l, "--t": box.t, "--w": box.w, "--h": box.h, "--r": box.r } as CSSProperties}
              className="lg:absolute lg:top-(--t) lg:left-(--l) lg:h-(--h) lg:w-(--w) lg:rotate-(--r) lg:transition-all lg:duration-700 lg:ease-out motion-reduce:transition-none"
            >
              {stacked ? (
                <div className="bg-surface text-ink flex h-full flex-col justify-center rounded-lg px-5 py-3 shadow-lg shadow-[#050c4a]/30 transition-opacity duration-700 starting:opacity-0">
                  <p className="text-lg leading-snug font-bold">{fragment.title}</p>
                  <p className="text-muted text-sm">
                    <span className={cn("font-bold", tone)}>{label}</span> in {fragment.detail}
                  </p>
                </div>
              ) : (
                fragment.raw
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
