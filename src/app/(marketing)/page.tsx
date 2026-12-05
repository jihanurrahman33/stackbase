import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { BySession } from "@/features/auth/by-session";
import { SearchDemo } from "@/features/marketing/search-demo";

const heroAction = "rounded-md bg-[#ffd84d] px-6 py-3.5 font-bold text-[#101a3a] hover:bg-white";

const topics = [
  "React Learning Resources",
  "Go Backend Development",
  "PostgreSQL Optimization",
  "Docker and DevOps",
  "System Design",
  "Flutter Development",
  "JavaScript Interview Preparation",
];

export default function HomePage() {
  return (
    <main>
      <section className="on-brand bg-brand text-white">
        <div className="mx-auto max-w-6xl px-5 pt-10 sm:pt-16">
          <h1 className="max-w-4xl text-[clamp(2.75rem,8vw,6rem)] leading-[0.95] font-extrabold">Stop losing what you learn.</h1>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-lg text-lg leading-8 text-[#dfe3ff]">
              That fix you worked out at 2am, the docs page you keep searching for, the command you never remember. Save it once and
              find it again.
            </p>
            <BySession
              fallback={<span aria-hidden className="h-13 w-48 rounded-md bg-white/15" />}
              member={
                <Link href="/dashboard" className={heroAction}>
                  Open your library
                </Link>
              }
              guest={
                <Link href="/register" className={heroAction}>
                  Start your library
                </Link>
              }
            />
          </div>
        </div>
        {/* The demo straddles the colour change, joining promise and proof. */}
        <div className="from-brand to-paper mt-12 bg-linear-to-b from-50% to-50% px-5">
          <div className="mx-auto max-w-6xl">
            <SearchDemo />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-x-16 gap-y-8 px-5 py-24 lg:grid-cols-[2fr_3fr]">
        <div>
          <h2 className="text-4xl font-extrabold">Sort it the way you think about it</h2>
          <p className="text-muted mt-4 max-w-md leading-7">
            A collection holds snippets, bookmarks and notes together, so everything about one subject sits in one place.
          </p>
        </div>
        <ul className="text-2xl font-semibold sm:text-3xl">
          {topics.map((topic) => (
            <li key={topic} className="border-line border-b py-4 first:pt-0">
              {topic}
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-sunken">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-16">
          <p className="max-w-2xl text-2xl leading-snug font-semibold">
            Start it as a student, keep adding as a junior, and still have it all when you are the one being asked.
          </p>
          <BySession
            fallback={<span aria-hidden className="h-12 w-44" />}
            member={
              <Link href="/snippets/new" className={buttonClass({ size: "lg" })}>
                Save something new
              </Link>
            }
            guest={
              <Link href="/register" className={buttonClass({ size: "lg" })}>
                Create account
              </Link>
            }
          />
        </div>
      </section>
    </main>
  );
}
