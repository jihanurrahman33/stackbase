import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-accent text-accent-ink border-transparent hover:brightness-110",
  secondary: "bg-surface text-ink border-line hover:border-ink/40",
  ghost: "text-muted border-transparent hover:bg-sunken hover:text-ink",
  danger: "text-danger border-danger/40 hover:bg-danger/10",
  onBrand: "text-white border-white/40 hover:bg-brand-deep hover:border-white",
};

const sizes = { sm: "h-8 px-3 text-sm", md: "h-10 px-4 text-sm", lg: "h-12 px-6" };

type Look = { variant?: keyof typeof variants; size?: keyof typeof sizes };

/** Shared by <button> and <Link>, so both look identical. */
export function buttonClass({ variant = "primary", size = "md" }: Look = {}, extra?: string): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md border font-semibold whitespace-nowrap disabled:opacity-60",
    variants[variant],
    sizes[size],
    extra,
  );
}

export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & Look) {
  return <button type={type} className={buttonClass({ variant, size }, className)} {...props} />;
}
