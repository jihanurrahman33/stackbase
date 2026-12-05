"use client";

import { Check, Copy, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Button } from "./button";

const states = { idle: [Copy, "Copy"], done: [Check, "Copied"], failed: [TriangleAlert, "Copy failed"] } as const;

export function CopyButton({ value }: { value: string }) {
  const [state, setState] = useState<keyof typeof states>("idle");
  const [Icon, label] = states[state];

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 1800);
  }

  return (
    <Button variant="secondary" size="sm" onClick={copy}>
      <Icon className="size-4" aria-hidden />
      <span aria-live="polite">{label}</span>
    </Button>
  );
}
