"use client";

import { useId, useRef, type ReactNode } from "react";
import { Button } from "./button";
import { SubmitButton } from "./submit-button";

type Props = {
  trigger: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  action: (form: FormData) => Promise<void>;
  /** Extra inputs submitted with the confirmation. */
  fields?: ReactNode;
  tone?: "danger" | "primary";
};

/** A consequential action behind a native modal dialog (focus trap and Esc included). */
export function ConfirmAction({ trigger, title, description, confirmLabel, action, fields, tone = "danger" }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  return (
    <>
      <Button variant={tone} size="sm" onClick={() => dialog.current?.showModal()}>
        {trigger}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={heading}
        className="bg-surface text-ink border-line m-auto w-[min(26rem,92vw)] rounded-lg border p-6 backdrop:bg-black/50"
      >
        <h2 id={heading} className="text-lg font-semibold">
          {title}
        </h2>
        <p className="text-muted mt-2 text-sm">{description}</p>
        {/* Close first, so the dialog does not linger over the updated page. */}
        <form action={action} onSubmit={() => setTimeout(() => dialog.current?.close(), 0)}>
          {fields && <div className="mt-4 space-y-2 text-sm">{fields}</div>}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => dialog.current?.close()}>
              Cancel
            </Button>
            <SubmitButton variant={tone} size="sm">
              {confirmLabel}
            </SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}
