import { ThemeToggle } from "./theme";

export const REPOSITORY_URL = "https://github.com/jihanurrahman33/stackbase";

export function SiteFooter() {
  return (
    <footer className="border-line mt-auto border-t">
      <div className="text-muted mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm">
        <p>
          Stackbase is open source.{" "}
          <a href={REPOSITORY_URL} className="text-ink underline underline-offset-4" rel="noreferrer">
            Read the code on GitHub
          </a>
        </p>
        <ThemeToggle />
      </div>
    </footer>
  );
}
