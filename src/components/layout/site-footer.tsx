import Link from "next/link";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme";

export const REPOSITORY_URL = "https://github.com/jihanurrahman33/stackbase";

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/feed", label: "Public items" },
      { href: "/feed/collections", label: "Shared collections" },
    ],
  },
  {
    title: "Your library",
    links: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/collections", label: "Collections" },
    ],
  },
];

const link = "text-muted hover:text-ink underline-offset-4 hover:underline";

export function SiteFooter() {
  return (
    <footer className="border-line mt-auto border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="text-muted max-w-xs text-sm leading-6">Your knowledge. Your stack. One place.</p>
          <ThemeToggle />
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="text-sm">
            <h2 className="mb-3 font-bold">{column.title}</h2>
            <ul className="space-y-2">
              {column.links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} prefetch={false} className={link}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <nav aria-label="Project" className="text-sm">
          <h2 className="mb-3 font-bold">Project</h2>
          <ul className="space-y-2">
            <li>
              <a href={REPOSITORY_URL} className={link} rel="noreferrer">
                Source on GitHub
              </a>
            </li>
            <li>
              <a href={`${REPOSITORY_URL}/issues`} className={link} rel="noreferrer">
                Report a problem
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
