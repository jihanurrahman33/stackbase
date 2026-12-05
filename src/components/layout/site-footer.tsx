import { ThemeToggle } from "./theme";

export const REPOSITORY_URL = "https://github.com/jihanurrahman33/stackbase";

const link = "text-ink underline underline-offset-4";

export function SiteFooter() {
  return (
    <footer className="border-line mt-auto border-t">
      <div className="text-muted mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm">
        <p>
          Stackbase is open source, built with Next.js and Go.{" "}
          <a href={REPOSITORY_URL} className={link} rel="noreferrer">
            Code
          </a>{" "}
          and{" "}
          <a href={`${REPOSITORY_URL}/issues`} className={link} rel="noreferrer">
            issues
          </a>{" "}
          are on GitHub.
        </p>
        <ThemeToggle />
      </div>
    </footer>
  );
}
