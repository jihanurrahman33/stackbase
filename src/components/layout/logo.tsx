import Link from "next/link";

/** Three offset sheets: the stack. */
export function LogoMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 2 22 7l-10 5L2 7z" className="fill-accent" />
      <path d="m4.5 10.8L12 14.5l7.5-3.7L22 12l-10 5L2 12z" className="fill-ink" />
      <path d="m4.5 15.8L12 19.5l7.5-3.7L22 17l-10 5L2 17z" className="fill-pine" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: "/" | "/dashboard" }) {
  return (
    <Link href={href} className="font-display flex items-center gap-2 text-xl font-bold tracking-tight">
      <LogoMark />
      Stackbase
    </Link>
  );
}
