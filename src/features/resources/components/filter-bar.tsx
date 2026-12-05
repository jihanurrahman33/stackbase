"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import type { Facet } from "@/lib/api/types";

/**
 * Compound component over a GET form: filters live in the URL, so results are
 * server rendered, shareable and work before JavaScript loads.
 */
export function FilterBar({ action, children }: { action: string; children: ReactNode }) {
  return (
    <Form
      action={action}
      replace
      scroll={false}
      className="mb-5 flex flex-wrap items-center gap-2"
      onChange={(event) => {
        // Pickers apply at once; typed queries wait for Enter or Apply.
        const control: EventTarget = event.target;
        const picker = control instanceof HTMLSelectElement || (control instanceof HTMLInputElement && control.type === "checkbox");
        if (picker) event.currentTarget.requestSubmit();
      }}
    >
      {children}
      <Button type="submit" variant="secondary">
        Apply
      </Button>
    </Form>
  );
}

function Query({ defaultValue, placeholder }: { defaultValue?: string; placeholder: string }) {
  return (
    <div className="relative min-w-52 flex-1">
      <Search className="text-muted absolute top-3 left-3 size-4" aria-hidden />
      <input
        type="search"
        name="q"
        key={defaultValue}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(controlClass, "h-10 w-full pl-9")}
      />
    </div>
  );
}

type SelectProps = { name: string; label: string; defaultValue?: string; options: Array<{ value: string; label: string }> };

function Select({ name, label, defaultValue, options }: SelectProps) {
  return (
    <select name={name} key={defaultValue} defaultValue={defaultValue} aria-label={label} className={cn(controlClass, "h-10 max-sm:flex-1")}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function FacetSelect({ facets, anyLabel, ...props }: Omit<SelectProps, "options"> & { facets: Facet[] | null; anyLabel: string }) {
  if (!facets?.length) return null;
  const options = facets.map((f) => ({ value: f.value, label: `${f.value} (${f.count})` }));
  return <Select {...props} options={[{ value: "", label: anyLabel }, ...options]} />;
}

function Sort({ defaultValue }: { defaultValue?: string }) {
  return (
    <Select
      name="sort"
      label="Sort by"
      defaultValue={defaultValue}
      options={[
        { value: "created", label: "Recently added" },
        { value: "updated", label: "Recently updated" },
        { value: "title", label: "Title A–Z" },
      ]}
    />
  );
}

function Favorites({ defaultChecked }: { defaultChecked?: boolean }) {
  return (
    <label className="flex h-10 items-center gap-2 px-1 text-sm">
      <input type="checkbox" name="favorite" value="true" defaultChecked={defaultChecked} className="accent-accent size-4" />
      Favorites only
    </label>
  );
}

export { Query as FilterQuery, Select as FilterSelect, FacetSelect as FilterFacet, Sort as FilterSort, Favorites as FilterFavorites };
