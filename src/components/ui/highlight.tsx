/** Marks every case-insensitive occurrence of term inside text. */
export function Highlight({ text, term }: { text: string; term: string }) {
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // A capturing split puts the matches at the odd positions.
  return text.split(new RegExp(`(${escaped})`, "gi")).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}
