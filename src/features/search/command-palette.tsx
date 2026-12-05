"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Shimmer } from "@/components/ui/shimmer";
import type { Resource } from "@/lib/api/types";
import { quickSearch } from "../resources/actions";
import { KINDS, resourceHref } from "../resources/kinds";

type Results = { query: string; items: Resource[]; failed?: boolean };

/** Global search on Ctrl/⌘ K. Enter opens the full results page. */
export function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Results>({ query: "", items: [] });
  const term = query.trim();
  const loading = term !== "" && results.query !== term;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else dialog.current?.showModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!term) return;
    let stale = false;
    const timer = setTimeout(async () => {
      try {
        const items = await quickSearch(term);
        if (!stale) setResults({ query: term, items });
      } catch {
        if (!stale) setResults({ query: term, items: [], failed: true });
      }
    }, 220);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [term]);

  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="border-line bg-surface text-muted hover:border-ink/40 flex h-9 w-full max-w-sm items-center gap-2 rounded-md border px-3 text-sm"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 text-left">Search your library</span>
        <kbd className="border-line hidden rounded border px-1.5 font-mono text-xs sm:inline">⌘K</kbd>
      </button>
      <dialog
        ref={dialog}
        onClick={(event) => event.target === dialog.current && close()}
        aria-label="Search your library"
        className="bg-surface text-ink border-line mx-auto mt-[12vh] w-[min(36rem,92vw)] overflow-hidden rounded-lg border backdrop:bg-black/50"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            close();
            router.push(`/search?q=${encodeURIComponent(term)}`);
          }}
        >
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, code, URL or tag"
            aria-label="Search query"
            className="border-line w-full border-b bg-transparent px-4 py-3 outline-none"
          />
        </form>
        <div className="max-h-80 overflow-y-auto p-2" aria-live="polite">
          {loading && (
            <div className="space-y-2 p-2">
              <Shimmer className="h-8" />
              <Shimmer className="h-8" />
            </div>
          )}
          {!loading && term && results.failed && <p className="text-danger p-3 text-sm">Search is unavailable right now.</p>}
          {!loading && term && !results.failed && results.items.length === 0 && (
            <p className="text-muted p-3 text-sm">Nothing found for “{term}”.</p>
          )}
          {!term && <p className="text-muted p-3 text-sm">Type to search. Press Enter for all results.</p>}
          {!loading &&
            term &&
            results.items.map((item) => {
              const { Icon, tone } = KINDS[item.kind];
              return (
                <Link key={item.id} href={resourceHref(item)} onClick={close} className="hover:bg-sunken flex items-center gap-3 rounded-md px-3 py-2 text-sm">
                  <Icon className={`size-4 ${tone}`} aria-label={item.kind} />
                  <span className="truncate">{item.title}</span>
                </Link>
              );
            })}
        </div>
      </dialog>
    </>
  );
}
