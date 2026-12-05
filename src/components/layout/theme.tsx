"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { THEME_KEY, type ThemeChoice } from "./theme-script";

const listeners = new Set<() => void>();
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function read(): ThemeChoice {
  const stored = localStorage.getItem(THEME_KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
}

function apply() {
  const choice = read();
  const dark = choice === "dark" || (choice === "system" && darkQuery().matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

/** A tiny observable store over localStorage and the OS preference. */
function subscribe(notify: () => void) {
  const refresh = () => {
    apply();
    notify();
  };
  listeners.add(refresh);
  window.addEventListener("storage", refresh);
  darkQuery().addEventListener("change", refresh);
  return () => {
    listeners.delete(refresh);
    window.removeEventListener("storage", refresh);
    darkQuery().removeEventListener("change", refresh);
  };
}

function choose(choice: ThemeChoice) {
  localStorage.setItem(THEME_KEY, choice);
  apply();
  listeners.forEach((listener) => listener());
}

const options = [
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "system", label: "Match system theme", Icon: Monitor },
  { value: "dark", label: "Dark theme", Icon: Moon },
] as const;

export function ThemeToggle() {
  const current = useSyncExternalStore(subscribe, read, () => null);
  return (
    <div role="group" aria-label="Theme" className="border-line inline-flex rounded-md border p-0.5">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={current === value}
          onClick={() => choose(value)}
          className={cn("rounded p-1.5", current === value ? "bg-sunken text-ink" : "text-muted hover:text-ink")}
        >
          <Icon className="size-4" aria-hidden />
        </button>
      ))}
    </div>
  );
}
