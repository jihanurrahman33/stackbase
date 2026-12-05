"use client";

import Link from "next/link";
import { useActionState, type ComponentType } from "react";
import { buttonClass } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Kind, Resource } from "@/lib/api/types";
import { saveResource } from "../actions";
import { KINDS, LANGUAGES, resourceHref } from "../kinds";

type FieldsProps = { value: (name: string) => string; errors: Record<string, string> };

function SnippetFields({ value, errors }: FieldsProps) {
  const language = value("language") || "typescript";
  const options = LANGUAGES.includes(language) ? LANGUAGES : [language, ...LANGUAGES];
  return (
    <>
      <SelectField label="Language" name="language" defaultValue={language} error={errors.language}>
        {options.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </SelectField>
      <TextArea
        label="Code"
        name="code"
        rows={16}
        spellCheck={false}
        className="font-mono"
        defaultValue={value("code")}
        error={errors.code}
        required
      />
    </>
  );
}

function BookmarkFields({ value, errors }: FieldsProps) {
  return (
    <>
      <TextField label="Address" name="url" type="url" placeholder="https://" defaultValue={value("url")} error={errors.url} required />
      <TextField label="Category" name="category" placeholder="Documentation" defaultValue={value("category")} error={errors.category} />
      <TextArea label="Personal notes" name="notes" rows={5} defaultValue={value("notes")} error={errors.notes} />
    </>
  );
}

function NoteFields({ value, errors }: FieldsProps) {
  return (
    <>
      <TextField label="Category" name="category" placeholder="Debugging" defaultValue={value("category")} error={errors.category} />
      <TextArea
        label="Note"
        name="body"
        rows={18}
        className="font-mono"
        hint="Markdown is supported."
        defaultValue={value("body")}
        error={errors.body}
        required
      />
    </>
  );
}

const kindFields: Record<Kind, ComponentType<FieldsProps>> = {
  snippet: SnippetFields,
  bookmark: BookmarkFields,
  note: NoteFields,
};

export function ResourceForm({ kind, resource }: { kind: Kind; resource?: Resource }) {
  const [state, action] = useActionState(saveResource.bind(null, kind, resource?.id ?? null), {});
  const saved: Record<string, unknown> = resource
    ? { ...resource, ...resource.details, tags: resource.tags.join(", ") }
    : {};
  // What was just submitted wins over what is stored, so rejected input survives.
  const value = (name: string) => state.values?.[name] ?? String(saved[name] ?? "");
  const errors = state.fields ?? {};
  const Fields = kindFields[kind];

  return (
    <form action={action} className="max-w-3xl space-y-5">
      <TextField label="Title" name="title" maxLength={160} defaultValue={value("title")} error={errors.title} required />
      <TextField label="Description" name="description" maxLength={500} defaultValue={value("description")} error={errors.description} />
      <Fields value={value} errors={errors} />
      <TextField label="Tags" name="tags" placeholder="go, concurrency" hint="Separate with commas." defaultValue={value("tags")} error={errors.tags} />
      <FormMessage state={state} />
      <div className="flex gap-2">
        <SubmitButton>{resource ? "Save changes" : `Save ${KINDS[kind].singular}`}</SubmitButton>
        <Link href={resource ? resourceHref(resource) : `/${KINDS[kind].slug}`} className={buttonClass({ variant: "ghost" })}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
