"use client";

import { useActionState } from "react";
import { TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import type { User } from "@/lib/api/types";
import { changePassword, deleteAccount, updateProfile } from "./actions";

export function ProfileForm({ user }: { user: User }) {
  const [state, action] = useActionState(updateProfile, {});
  return (
    <form action={action} className="space-y-4">
      <TextField label="Name" name="name" defaultValue={state.values?.name ?? user.name} error={state.fields?.name} required />
      <TextField
        label="Username"
        name="username"
        defaultValue={state.values?.username ?? user.username}
        error={state.fields?.username}
        hint="Shown on anything you publish and on forks of it."
        required
      />
      <TextField label="Email" value={user.email} readOnly disabled hint="Never shown to others." />
      <FormMessage state={state} />
      <SubmitButton>Save profile</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, {});
  return (
    <form action={action} className="space-y-4">
      <TextField label="Current password" name="currentPassword" type="password" autoComplete="current-password" error={state.fields?.currentPassword} required />
      <TextField label="New password" name="newPassword" type="password" autoComplete="new-password" minLength={10} hint="At least 10 characters." error={state.fields?.newPassword} required />
      <FormMessage state={state} />
      <SubmitButton>Change password</SubmitButton>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, action] = useActionState(deleteAccount, {});
  return (
    <form action={action} className="space-y-4">
      <TextField label="Confirm with your password" name="password" type="password" autoComplete="current-password" error={state.fields?.password} required />
      <FormMessage state={state} />
      <SubmitButton variant="danger">Delete my account and library</SubmitButton>
    </form>
  );
}
