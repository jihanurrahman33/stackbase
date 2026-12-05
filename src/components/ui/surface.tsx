import type { ReactNode } from "react";

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-4xl font-extrabold break-words">{title}</h1>
        {description && <p className="text-muted mt-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="bg-sunken rounded-lg px-6 py-10">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-muted mt-1 max-w-md">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** A settings block: heading in the margin, controls beside it. */
export function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="border-line grid gap-4 border-t py-8 md:grid-cols-[14rem_minmax(0,28rem)] md:gap-10">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {description && <p className="text-muted mt-1 text-sm">{description}</p>}
      </div>
      <div>{children}</div>
    </section>
  );
}
