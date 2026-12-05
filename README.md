# Stackbase

**Your knowledge. Your stack. One place.** A private developer knowledge hub for code snippets, bookmarks and Markdown notes, grouped into collections and searchable from one box.

Live: https://stackbase-wheat.vercel.app

## Stack

- **Next.js 16.5**: Cache Components, Partial Prefetching, `use cache: private`, Server Actions with `updateTag`, `proxy.ts`, `catchError`, View Transitions, `<Link prefetch="navigation">`
- **Experimental**: Go route handlers (`route.go`), Rust React Compiler, `useOffline`, Request Insights
- **Go** (`net/http`, pgx) and **Neon Postgres**

> `route.go` is experimental and the Next.js docs do not recommend it for production yet. All HTTP logic lives in `internal/httpapi`, a plain `http.Handler`, so it can move to a standalone Go server if the experiment changes.

## Architecture

```
Browser → Next.js (Server Components, Server Actions)
            → src/lib/api        server-only data access, bearer token
              → app/api/v1/[...path]/route.go
                → internal/httpapi       routing, middleware, JSON
                  → internal/application use cases
                    → internal/domain    entities, rules, ports
                    ← internal/postgres  adapters
```

`internal/app` is the composition root. The web code is organised by feature in `src/features`, with shared pieces in `src/components`.

### Design patterns

| Pattern | Where |
|---|---|
| Repository | `domain/ports.go`, implemented in `internal/postgres` |
| Dependency injection | `internal/app/app.go` |
| Strategy | `domain.Details` per kind, mail providers, `readDetails` in the web actions |
| Factory | `domain.NewDetails`, `mail.New` |
| Decorator | HTTP middleware chain in `httpapi/middleware.go` |
| Adapter | `route.go`, Postgres row mapping |
| Specification / builder | `postgres/query.go` |
| Compound components | `FilterBar` |
| Observer | theme store with `useSyncExternalStore` |

## Sharing and forks

Everything is private until its owner chooses **Make public**. Public items appear on `/feed` and on the author's page (`/u/username`), readable without an account. **Fork** copies an item into your library as private, once per person, and keeps a "Forked from @author / title" credit. If the original is unpublished the title is hidden; if the account is deleted the credit says so. Emails, favorites and view history are never exposed.

**Collections** can be shared as a whole (`/feed/collections`). Publishing one also publishes the items in it at that moment, after a confirmation. Items filed later stay private until published. Forking a collection copies it and its public items, reusing anything already forked. Making a collection private leaves its items as they are.

### Moderation

Signed-in readers can report a public item or collection. Moderators work the queue at `/moderation`: dismiss, take down (optionally with public forks, or suspending the author's publishing) and later restore. Each report keeps a snapshot of what was public, so moderators never need to read private content. A database constraint stops taken-down content being public. Moderator rights are granted only from the command line, because email addresses are not verified:

```bash
DATABASE_URL=… go run ./cmd/role -email you@example.com -role moderator   # or -role member
```

## Run locally

Needs Node 24+, pnpm, Go 1.27+ and a Postgres database.

```bash
pnpm install
go mod download
export DATABASE_URL='postgres://…'
pnpm db:migrate
pnpm dev
# optional: fill an empty account with sample content
go run ./cmd/seed -email you@example.com
```

## Environment variables

| Name | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Postgres connection string |
| `APP_URL` | no | Public URL used in emailed links (derived on Vercel) |
| `RESEND_API_KEY` | for email | Enables password reset delivery |
| `MAIL_FROM` | for email | Sender, e.g. `Stackbase <no-reply@yourdomain.com>` |
| `MAIL_LOG` | no | `true` prints emails to the log. Local development only |
| `API_BASE_URL` | no | Override where the web server reaches the API |

### Turning on password reset email

The flow is complete; it only needs a provider. Create a [Resend](https://resend.com) API key, verify a sending domain, set `RESEND_API_KEY` and `MAIL_FROM` in Vercel, and redeploy. Until then the request succeeds but nothing is sent, and the server logs an error. To use another provider, implement `domain.Mailer` in `internal/mail`.

## Known limits

- `route.go` is experimental (see above).
- Sign-in attempts are limited per email address, so someone can temporarily lock another person out; registration has a global hourly cap that a script could exhaust. Both need trustworthy client addresses to improve.
- Email addresses are not verified.
- There is no Content-Security-Policy yet (the theme script is inline).

## Quality

```bash
pnpm lint && pnpm typecheck
pnpm test:go          # set TEST_DATABASE_URL to include the API integration test
pnpm build && pnpm test:e2e   # includes an automated accessibility pass
```

## Deployment

Vercel builds from `main`. `vercel.json` downloads Go modules, applies pending migrations, then runs `next build`. Previews use a separate Neon branch.

## Not in this release

Browser extension, GitHub import, export/backup, AI search, duplicate detection, public collections, knowledge graph.
