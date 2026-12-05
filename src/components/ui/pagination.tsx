import Link from "next/link";
import { buttonClass } from "./button";

type Props = { page: number; pageSize: number; total: number; hrefFor: (page: number) => string };

export function Pagination({ page, pageSize, total, hrefFor }: Props) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  const link = (target: number, label: string) =>
    target >= 1 && target <= pages ? (
      <Link href={hrefFor(target)} className={buttonClass({ variant: "secondary", size: "sm" })}>
        {label}
      </Link>
    ) : (
      <span aria-disabled className={buttonClass({ variant: "secondary", size: "sm" }, "opacity-40")}>
        {label}
      </span>
    );
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between">
      {link(page - 1, "Previous")}
      <span className="text-muted font-mono text-xs">
        page {page} of {pages}
      </span>
      {link(page + 1, "Next")}
    </nav>
  );
}
