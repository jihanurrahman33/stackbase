import type { Kind } from "@/lib/api/types";

export type Sample = { kind: Kind; title: string; meta: string; body: string };

/** Illustrative entries for the public search demo. Not anyone's real data. */
export const SAMPLES: Sample[] = [
  {
    kind: "snippet",
    title: "Graceful shutdown for an HTTP server",
    meta: "go",
    body: `ctx, stop := signal.NotifyContext(ctx, os.Interrupt)
defer stop()

go server.ListenAndServe()
<-ctx.Done()

grace, cancel := context.WithTimeout(
    context.Background(), 10*time.Second)
defer cancel()
return server.Shutdown(grace)`,
  },
  {
    kind: "note",
    title: "Why the API kept running out of connections",
    meta: "debugging",
    body: `Symptom: timeouts after about an hour of traffic.

Cause: an early return skipped rows.Close(), so
each failed request kept a Postgres connection.

Fix: defer rows.Close() right after the query,
and alert when the pool is 80% in use.`,
  },
  {
    kind: "bookmark",
    title: "Use the index, Luke",
    meta: "use-the-index-luke.com",
    body: `https://use-the-index-luke.com

My note: read the chapter on composite indexes
before adding another one to Postgres. Column
order was the whole problem last time.`,
  },
  {
    kind: "snippet",
    title: "Find what is listening on a port",
    meta: "bash",
    body: `lsof -nP -iTCP:3000 -sTCP:LISTEN`,
  },
  {
    kind: "snippet",
    title: "Debounce a value in React",
    meta: "typescript",
    body: `function useDebounced<T>(value: T, ms = 200) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}`,
  },
];

export const SUGGESTIONS = ["timeout", "postgres", "react", "port"];
