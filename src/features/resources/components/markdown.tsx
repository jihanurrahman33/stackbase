import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Raw HTML in notes is ignored by react-markdown, which keeps output safe. For
 * other people's notes, also drop remote images (they can track readers) and
 * mark links as user generated.
 */
export function Markdown({ children, untrusted }: { children: string; untrusted?: boolean }) {
  return (
    <div className="prose-note break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        disallowedElements={untrusted ? ["img"] : undefined}
        components={
          untrusted
            ? {
                a: ({ href, children }) => (
                  <a href={href} rel="nofollow ugc noopener noreferrer" target="_blank">
                    {children}
                  </a>
                ),
              }
            : undefined
        }
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
