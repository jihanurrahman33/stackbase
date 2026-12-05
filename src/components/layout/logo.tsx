import Link from "next/link";

/** Three layers of a stack; the highlighted one is the thing you were looking for. */
export function LogoMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 16" className={className} aria-hidden>
      <rect width="18" height="4" fill="currentColor" />
      <rect y="6" width="13" height="4" className="fill-mark" />
      <rect y="12" width="18" height="4" fill="currentColor" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: "/" | "/dashboard" }) {
  return (
    <Link href={href} className="flex shrink-0 items-center gap-2.5 text-xl font-extrabold tracking-tight">
      <LogoMark className="size-5" />
      Stackbase
    </Link>
  );
}
