package main

import "github.com/jihanurrahman33/stackbase/internal/domain"

// persona is a clearly labelled sample account with published content.
type persona struct {
	handle, name string
	collection   domain.Collection
	entries      []entry
}

type forkPlan struct {
	by, from, title string
	publish         bool
}

var community = []persona{
	{
		handle: "sample-backend", name: "Sample: Backend",
		collection: domain.Collection{Name: "Production-ready Go services", Description: "The parts every service needs before it takes traffic."},
		entries: []entry{
			{title: "Set timeouts on every HTTP server", description: "The zero value waits forever.", tags: []string{"go", "http"},
				details: &domain.Snippet{Language: "go", Code: `server := &http.Server{
	Addr:              ":8080",
	Handler:           mux,
	ReadHeaderTimeout: 5 * time.Second,
	ReadTimeout:       15 * time.Second,
	WriteTimeout:      30 * time.Second,
	IdleTimeout:       time.Minute,
}`}},
			{title: "Wrap errors so callers can still inspect them", tags: []string{"go", "errors"},
				details: &domain.Snippet{Language: "go", Code: `if err != nil {
	return fmt.Errorf("load user %s: %w", id, err)
}

// later
if errors.Is(err, sql.ErrNoRows) {
	// handle the missing user
}`}},
			{title: "Go memory model", description: "What one goroutine is guaranteed to see.", tags: []string{"go", "concurrency"},
				details: &domain.Bookmark{URL: "https://go.dev/ref/mem", Category: "Documentation",
					Notes: "Read this before reaching for anything cleverer than a mutex."}},
		},
	},
	{
		handle: "sample-database", name: "Sample: Database",
		collection: domain.Collection{Name: "PostgreSQL field guide", Description: "Queries and habits for a database that stays fast."},
		entries: []entry{
			{title: "Explain a query with real timings", description: "ANALYZE runs the statement, so mind writes.", tags: []string{"postgres", "performance"},
				details: &domain.Snippet{Language: "sql", Code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 20;`}},
			{title: "Add an index without blocking writes", tags: []string{"postgres", "migrations"},
				details: &domain.Snippet{Language: "sql", Code: `-- cannot run inside a transaction
CREATE INDEX CONCURRENTLY orders_customer_created_idx
    ON orders (customer_id, created_at DESC);`}},
			{title: "Column order in a composite index", tags: []string{"postgres", "indexes"},
				details: &domain.Note{Category: "Learning", Body: `An index on **(customer_id, created_at)** serves:

- filtering by customer
- filtering by customer and sorting by date

It helps far less when you filter by date alone. Put equality columns first.`}},
		},
	},
	{
		handle: "sample-frontend", name: "Sample: Frontend",
		collection: domain.Collection{Name: "React without surprises", Description: "Patterns for state, effects and accessible controls."},
		entries: []entry{
			{title: "Abort a fetch when the component goes away", tags: []string{"react", "fetch"},
				details: &domain.Snippet{Language: "typescript", Code: `useEffect(() => {
  const controller = new AbortController();
  fetch(url, { signal: controller.signal })
    .then((response) => response.json())
    .then(setData)
    .catch((error) => {
      if (error.name !== "AbortError") setError(error);
    });
  return () => controller.abort();
}, [url]);`}},
			{title: "WAI-ARIA authoring practices", description: "How common widgets should behave.", tags: []string{"accessibility"},
				details: &domain.Bookmark{URL: "https://www.w3.org/WAI/ARIA/apg/", Category: "Documentation",
					Notes: "Check the keyboard section before building any custom control."}},
			{title: "Keys decide what React keeps", tags: []string{"react"},
				details: &domain.Note{Category: "Debugging", Body: `Inputs kept the wrong text after sorting a list.

The cause was using the **array index** as the key. A stable id fixed it.`}},
		},
	},
	{
		handle: "sample-devops", name: "Sample: DevOps",
		collection: domain.Collection{Name: "Shell commands worth keeping", Description: "The ones that are always three searches away."},
		entries: []entry{
			{title: "See what is using disk space", tags: []string{"shell", "disk"},
				details: &domain.Snippet{Language: "bash", Code: `du -sh -- * | sort -h | tail -15`}},
			{title: "Follow logs for one container", tags: []string{"docker", "logs"},
				details: &domain.Snippet{Language: "bash", Code: `docker logs --follow --tail 100 --timestamps api`}},
			{title: "Undo the last commit but keep the work", tags: []string{"git"},
				details: &domain.Snippet{Language: "bash", Code: `git reset --soft HEAD~1`}},
		},
	},
}

// forks give the feed real credit lines and fork counts.
var forks = []forkPlan{
	{by: "sample-devops", from: "sample-backend", title: "Set timeouts on every HTTP server", publish: true},
	{by: "sample-frontend", from: "sample-backend", title: "Set timeouts on every HTTP server"},
	{by: "sample-database", from: "sample-backend", title: "Wrap errors so callers can still inspect them"},
	{by: "sample-backend", from: "sample-database", title: "Explain a query with real timings", publish: true},
	{by: "sample-frontend", from: "sample-database", title: "Explain a query with real timings"},
	{by: "sample-backend", from: "sample-devops", title: "Undo the last commit but keep the work"},
}

var collectionForks = []forkPlan{
	{by: "sample-frontend", from: "sample-devops"},
	{by: "sample-backend", from: "sample-database"},
	{by: "sample-devops", from: "sample-database"},
}
