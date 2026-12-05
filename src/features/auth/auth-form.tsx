"use client";

import { useActionState } from "react";
import { TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { forgotPassword, login, register, resetPassword } from "./actions";

const email = { name: "email", label: "Email", type: "email", autoComplete: "email" };
const newPassword = {
  name: "password",
  label: "Password",
  type: "password",
  autoComplete: "new-password",
  hint: "At least 10 characters.",
  minLength: 10,
};

/** One form, configured per flow. */
const flows = {
  login: {
    action: login,
    submit: "Sign in",
    fields: [email, { name: "password", label: "Password", type: "password", autoComplete: "current-password" }],
  },
  register: { action: register, submit: "Create account", fields: [{ name: "name", label: "Name", autoComplete: "name" }, email, newPassword] },
  forgot: { action: forgotPassword, submit: "Send reset link", fields: [email] },
  reset: { action: resetPassword, submit: "Set new password", fields: [{ ...newPassword, label: "New password" }] },
};

export function AuthForm({ flow, token }: { flow: keyof typeof flows; token?: string }) {
  const config = flows[flow];
  const [state, action] = useActionState(config.action, {});
  return (
    <form action={action} className="space-y-4">
      {token !== undefined && <input type="hidden" name="token" value={token} />}
      {config.fields.map((field) => (
        <TextField
          key={field.name}
          {...field}
          required
          defaultValue={state.values?.[field.name]}
          error={state.fields?.[field.name]}
        />
      ))}
      <FormMessage state={state} />
      <SubmitButton className="w-full">{config.submit}</SubmitButton>
    </form>
  );
}
