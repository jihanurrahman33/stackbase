import { codeToHtml } from "shiki";
import { CopyButton } from "@/components/ui/copy-button";

/** Highlighted on the server: no highlighter is shipped to the browser. */
async function highlight(code: string, language: string): Promise<string> {
  "use cache";
  const options = { themes: { light: "github-light-high-contrast", dark: "github-dark-default" }, defaultColor: false as const };
  try {
    return await codeToHtml(code, { lang: language, ...options });
  } catch {
    // An unknown language name still deserves a readable block.
    return await codeToHtml(code, { lang: "text", ...options });
  }
}

export async function CodeBlock({ code, language }: { code: string; language: string }) {
  const html = await highlight(code, language);
  return (
    <figure className="border-line bg-surface overflow-hidden rounded-lg border">
      <figcaption className="border-line flex items-center justify-between border-b px-4 py-2">
        <span className="text-muted text-sm">{language}</span>
        <CopyButton value={code} />
      </figcaption>
      {/* Shiki escapes the source; its output is safe markup. */}
      <div className="overflow-x-auto p-4 text-sm leading-6 [&_pre]:!bg-transparent" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
