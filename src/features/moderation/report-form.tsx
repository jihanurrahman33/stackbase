"use client";

import { useActionState } from "react";
import { SelectField, TextArea } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import type { TargetType } from "@/lib/api/types";
import { fileReport } from "./actions";
import { REASONS } from "./reasons";

export function ReportForm({ targetType, targetId }: { targetType: TargetType; targetId: string }) {
  const [state, action] = useActionState(fileReport.bind(null, targetType, targetId), {});
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="mt-4 max-w-md space-y-4">
      <SelectField label="Reason" name="reason" defaultValue={state.values?.reason ?? "spam"} error={state.fields?.reason}>
        {Object.entries(REASONS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <TextArea label="Details (optional)" name="details" rows={3} maxLength={1000} defaultValue={state.values?.details} error={state.fields?.details} />
      <FormMessage state={state} />
      <SubmitButton variant="secondary">Send report</SubmitButton>
    </form>
  );
}
