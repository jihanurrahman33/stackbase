package main

import "github.com/jihanurrahman33/stackbase/internal/domain"

type entry struct {
	title, description string
	tags               []string
	collections        []string
	favorite, opened   bool
	details            domain.Details
}

var collections = []domain.Collection{
	{Name: "Go Backend Development", Description: "Servers, concurrency and the standard library."},
	{Name: "React Learning Resources", Description: "Hooks, rendering and the docs worth rereading."},
	{Name: "PostgreSQL Optimization", Description: "Indexes, query plans and connection limits."},
	{Name: "Docker and DevOps", Description: "Containers, shells and shipping."},
}

const (
	goDev    = "Go Backend Development"
	react    = "React Learning Resources"
	postgres = "PostgreSQL Optimization"
	devops   = "Docker and DevOps"
)

var entries = []entry{
	{
		title: "Graceful shutdown for an HTTP server", description: "Drain in-flight requests before the process exits.",
		tags: []string{"go", "http"}, collections: []string{goDev}, favorite: true, opened: true,
		details: &domain.Snippet{Language: "go", Code: `ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()

go func() {
	if err := server.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		log.Fatal(err)
	}
}()
<-ctx.Done()

grace, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
return server.Shutdown(grace)`},
	},
	{
		title: "Run tasks concurrently and stop on the first error",
		tags:  []string{"go", "concurrency"}, collections: []string{goDev},
		details: &domain.Snippet{Language: "go", Code: `g, ctx := errgroup.WithContext(ctx)
g.SetLimit(8)
for _, url := range urls {
	g.Go(func() error { return fetch(ctx, url) })
}
return g.Wait()`},
	},
	{
		title: "Debounce a changing value", description: "Wait for typing to pause before searching.",
		tags: []string{"react", "hooks"}, collections: []string{react}, opened: true,
		details: &domain.Snippet{Language: "typescript", Code: `function useDebounced<T>(value: T, ms = 200) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}`},
	},
	{
		title: "Find the slowest queries", description: "Needs the pg_stat_statements extension.",
		tags: []string{"postgres", "performance"}, collections: []string{postgres}, favorite: true,
		details: &domain.Snippet{Language: "sql", Code: `SELECT query, calls, round(mean_exec_time::numeric, 2) AS mean_ms
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;`},
	},
	{
		title: "Find what is listening on a port",
		tags:  []string{"shell", "networking"}, collections: []string{devops}, favorite: true, opened: true,
		details: &domain.Snippet{Language: "bash", Code: `lsof -nP -iTCP:3000 -sTCP:LISTEN`},
	},
	{
		title: "Small Go image with a multi-stage build",
		tags:  []string{"docker", "go"}, collections: []string{devops, goDev},
		details: &domain.Snippet{Language: "dockerfile", Code: `FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /app ./cmd/server

FROM gcr.io/distroless/static-debian12
COPY --from=build /app /app
ENTRYPOINT ["/app"]`},
	},
	{
		title: "Use the index, Luke", description: "A free book on how SQL indexes actually work.",
		tags: []string{"postgres", "indexes"}, collections: []string{postgres}, favorite: true,
		details: &domain.Bookmark{URL: "https://use-the-index-luke.com", Category: "Article",
			Notes: "Read the chapter on composite indexes before adding another one."},
	},
	{
		title: "Effective Go", tags: []string{"go"}, collections: []string{goDev},
		details: &domain.Bookmark{URL: "https://go.dev/doc/effective_go", Category: "Documentation",
			Notes: "Older than modules and generics, still good on naming and interfaces."},
	},
	{
		title: "React reference", tags: []string{"react"}, collections: []string{react}, opened: true,
		details: &domain.Bookmark{URL: "https://react.dev/reference/react", Category: "Documentation",
			Notes: "Check the caveats section of each hook first."},
	},
	{
		title: "roadmap.sh", description: "Role-based learning paths.", tags: []string{"career"},
		details: &domain.Bookmark{URL: "https://roadmap.sh", Category: "Tool", Notes: "Useful for spotting gaps."},
	},
	{
		title: "Why the API kept running out of connections", tags: []string{"postgres", "debugging"},
		collections: []string{postgres, goDev}, favorite: true, opened: true,
		details: &domain.Note{Category: "Debugging", Body: `## Symptom
Requests started timing out after about an hour of traffic.

## Cause
An early return skipped ` + "`rows.Close()`" + `, so each failed request kept a connection.

## Fix
- ` + "`defer rows.Close()`" + ` directly after the query
- Alert when the pool is 80% in use`},
	},
	{
		title: "When not to reach for useEffect", tags: []string{"react"}, collections: []string{react},
		details: &domain.Note{Category: "Learning", Body: `If a value can be **calculated during render**, calculate it there.

Effects are for synchronising with something outside React: the network, timers, the DOM.`},
	},
	{
		title: "Checklist before a production deploy", tags: []string{"devops"}, collections: []string{devops},
		details: &domain.Note{Category: "Process", Body: `1. Migrations are backwards compatible
2. New environment variables exist in production
3. A rollback has been tried at least once
4. Someone is watching the logs afterwards`},
	},
}
