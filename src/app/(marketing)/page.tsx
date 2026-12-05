import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { controlClass } from "@/components/ui/field";
import { BySession } from "@/features/auth/by-session";
import { Community } from "@/features/home/community";
import { cn } from "@/lib/cn";

const notes = [
  ["Save", "Add a snippet, a link or a Markdown note. Tag it, and file it in a collection if it belongs with others."],
  ["Find", "Search matches titles, code, addresses, note text and tags, including parts of words. Signed in, press ⌘K or Ctrl K."],
  ["Share", "Everything starts private. Publish one item or a whole collection when it is worth passing on."],
  ["Fork", "Copy something published into your own library and change it. It keeps saying who it came from."],
];

export default function HomePage() {
  return (
    <main>
      <div className="border-line border-b">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <h1 className="text-4xl font-extrabold sm:text-5xl">Stop losing what you learn.</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8">
            Stackbase is a library for the code, links and notes you will want again. Yours is private. What people choose to
            publish is below, and you can search it without an account.
          </p>
          {/* A plain GET form: it searches the real feed and works without JavaScript. */}
          <Form action="/feed" className="mt-7 flex max-w-2xl gap-2" role="search">
            <div className="relative min-w-0 flex-1">
              <Search className="text-muted absolute top-4 left-3.5 size-4" aria-hidden />
              <input
                type="search"
                name="q"
                placeholder="Search published items, for example postgres"
                aria-label="Search published items"
                className={cn(controlClass, "h-12 w-full pl-10 text-base")}
              />
            </div>
            <button type="submit" className={buttonClass({ size: "lg" })}>
              Search
            </button>
          </Form>
          <div className="mt-4 flex min-h-6 flex-wrap items-center gap-x-5 gap-y-2">
            <BySession
              fallback={null}
              member={
                <Link href="/dashboard" className="text-accent font-semibold underline underline-offset-4">
                  Go to your library
                </Link>
              }
              guest={
                <Link href="/register" className="text-accent font-semibold underline underline-offset-4">
                  Create an account to keep your own
                </Link>
              }
            />
          </div>
        </div>
      </div>

      <Community />

      <section id="how-it-works" aria-labelledby="how" className="bg-sunken">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <h2 id="how" className="text-2xl font-extrabold">
            How it works
          </h2>
          <dl className="mt-5 max-w-3xl space-y-3">
            {notes.map(([term, detail]) => (
              <div key={term} className="grid gap-1 sm:grid-cols-[5rem_1fr] sm:gap-4">
                <dt className="font-bold">{term}</dt>
                <dd className="leading-7">{detail}</dd>
              </div>
            ))}
          </dl>
          <p className="text-muted mt-6 max-w-3xl text-sm">
            Accounts whose names begin with “Sample” were made to show how publishing and forking look.
          </p>
        </div>
      </section>
    </main>
  );
}
