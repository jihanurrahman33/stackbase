"use client";

import { useActionState } from "react";
import { TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Collection } from "@/lib/api/types";
import { saveCollection } from "./actions";

export function CollectionForm({ collection }: { collection?: Collection }) {
  const [state, action] = useActionState(saveCollection.bind(null, collection?.id ?? null), {});
  // A rejected submit keeps its input; a successful create starts a blank form.
  const value = (name: "name" | "description") => (state.ok ? collection?.[name] : (state.values?.[name] ?? collection?.[name]));
  return (
    <form action={action} className="space-y-4">
      <TextField label="Name" name="name" maxLength={80} placeholder="Go Backend Development" defaultValue={value("name")} error={state.fields?.name} required />
      <TextField label="Description" name="description" maxLength={500} defaultValue={value("description")} error={state.fields?.description} />
      <FormMessage state={state} />
      <SubmitButton>{collection ? "Save changes" : "Create collection"}</SubmitButton>
    </form>
  );
}
