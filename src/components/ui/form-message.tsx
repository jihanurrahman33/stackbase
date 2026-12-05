import { cn } from "@/lib/cn";
import type { FormState } from "@/lib/form-state";

export function FormMessage({ state }: { state: FormState }) {
  return (
    <p role="status" aria-live="polite" className={cn("text-sm empty:hidden", state.ok ? "text-pine" : "text-danger")}>
      {state.message}
    </p>
  );
}
