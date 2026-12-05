import Link from "next/link";
import { BySession } from "@/features/auth/by-session";
import { Career } from "@/features/marketing/career";
import { LiveFeed } from "@/features/marketing/live-feed";
import { ScatterDemo } from "@/features/marketing/scatter-demo";
import { SearchDemo } from "@/features/marketing/search-demo";
import { Specimens } from "@/features/marketing/specimens";

const primary = "rounded-md bg-[#ffd84d] px-6 py-3.5 font-bold text-[#101a3a] hover:bg-white";

function StartButton() {
  return (
    <BySession
      fallback={<span aria-hidden className="h-13 w-48 rounded-md bg-white/15" />}
      member={
        <Link href="/dashboard" className={primary}>
          Open your library
        </Link>
      }
      guest={
        <Link href="/register" className={primary}>
          Start your library
        </Link>
      }
    />
  );
}

const promises = [
  { title: "Private until you say otherwise", body: "Nothing is published unless you choose it, item by item or collection by collection." },
  { title: "Credit travels with a fork", body: "Copy someone's work into your library and it keeps saying whose it was." },
  { title: "Your account, your exit", body: "Deleting your account removes your library with it. Copies others forked stay theirs." },
  { title: "Open source", body: "The whole thing is on GitHub, so you can read exactly what it does." },
];

export default function HomePage() {
  return (
    <main>
      <section className="on-brand bg-brand overflow-hidden text-white">
        <div className="mx-auto max-w-6xl px-5 pt-10 pb-16 sm:pt-14">
          <div className="grid items-end gap-8 lg:grid-cols-[3fr_2fr]">
            <h1 className="text-[clamp(2.75rem,7.5vw,5.75rem)] leading-[0.95] font-extrabold">Stop losing what you learn.</h1>
            <div>
              <p className="max-w-md text-lg leading-8 text-[#dfe3ff]">
                You solved it once. Stackbase keeps the snippet, the link and the explanation together, so the second time takes
                seconds.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <StartButton />
                <Link href="/feed" className="font-semibold underline underline-offset-4">
                  Browse the public feed
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-16">
            <ScatterDemo />
          </div>
        </div>
      </section>

      <section id="how-it-works" aria-labelledby="find" className="bg-sunken">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <h2 id="find" className="text-4xl font-extrabold sm:text-5xl">
            Then find it by any word you remember
          </h2>
          <p className="text-muted mt-4 mb-10 max-w-xl text-lg leading-8">
            Titles, code, addresses, notes and tags are all searched at once. Try it on this small sample.
          </p>
          <SearchDemo />
          <p className="text-muted mt-4 text-sm">Signed in, the same search opens from anywhere with ⌘K or Ctrl K.</p>
        </div>
      </section>

      <Specimens />
      <LiveFeed />
      <Career />

      <section aria-labelledby="terms" className="on-brand bg-brand text-white">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <h2 id="terms" className="sr-only">
            What to expect
          </h2>
          <dl className="grid gap-x-16 sm:grid-cols-2">
            {promises.map(({ title, body }) => (
              <div key={title} className="border-t border-white/30 py-6">
                <dt className="text-xl font-extrabold">{title}</dt>
                <dd className="mt-2 max-w-md leading-7 text-[#dfe3ff]">{body}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-6">
            <p className="max-w-2xl text-3xl leading-tight font-extrabold sm:text-4xl">The next thing you figure out deserves a place.</p>
            <StartButton />
          </div>
        </div>
      </section>
    </main>
  );
}
