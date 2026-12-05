import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Raw HTML in notes is ignored by react-markdown, which keeps output safe. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-note break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
