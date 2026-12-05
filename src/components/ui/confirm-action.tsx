"use client";

import { useRef, type ReactNode } from "react";
import { Button } from "./button";
import { SubmitButton } from "./submit-button";

type Props = {
  trigger: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  action: () => Promise<void>;
  tone?: "danger" | "primary";
};

/** A consequential action behind a native modal dialog (focus trap and Esc included). */
export function ConfirmAction({ trigger, title, description, confirmLabel, action, tone = "danger" }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button variant={tone} size="sm" onClick={() => dialog.current?.showModal()}>
        {trigger}
      </Button>
      <dialog
        ref={dialog}
        className="bg-surface text-ink border-line m-auto w-[min(26rem,92vw)] rounded-lg border p-6 backdrop:bg-black/50"
      >
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-muted mt-2 text-sm">{description}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => dialog.current?.close()}>
            Cancel
          </Button>
          {/* Close first, so the dialog does not linger over the updated page. */}
          <form action={action} onSubmit={() => setTimeout(() => dialog.current?.close(), 0)}>
            <SubmitButton variant={tone} size="sm">
              {confirmLabel}
            </SubmitButton>
          </form>
        </div>
      </dialog>
    </>
  );
}
