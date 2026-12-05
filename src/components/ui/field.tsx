import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export const controlClass =
  "bg-surface border-line placeholder:text-muted/70 focus:border-accent rounded-md border px-3 text-sm outline-offset-0 aria-invalid:border-danger";

type Meta = { label: string; error?: string; hint?: string };
type ControlProps = { id: string; "aria-invalid": boolean; "aria-describedby"?: string };

function Field({ label, error, hint, children }: Meta & { children: (props: ControlProps) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={cn("text-sm", error ? "text-danger" : "text-muted")}>
          {note}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, error, hint, className, ...props }: Meta & ComponentProps<"input">) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(control) => <input {...control} {...props} className={cn(controlClass, "h-10 w-full", className)} />}
    </Field>
  );
}

export function TextArea({ label, error, hint, className, ...props }: Meta & ComponentProps<"textarea">) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(control) => <textarea {...control} {...props} className={cn(controlClass, "w-full py-2 leading-6", className)} />}
    </Field>
  );
}

export function SelectField({ label, error, hint, className, ...props }: Meta & ComponentProps<"select">) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(control) => <select {...control} {...props} className={cn(controlClass, "h-10 w-full", className)} />}
    </Field>
  );
}
