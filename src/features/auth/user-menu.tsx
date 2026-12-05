"use client";

import { ChevronDown, LayoutDashboard, LogOut, Settings, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { logout } from "./actions";

type Props = { name: string; username: string; moderator: boolean };

const item = "hover:bg-sunken flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left";
const icon = "text-muted size-4";

/** Everything about "me", behind the person's own name. Built on <details>. */
export function UserMenu({ name, username, moderator }: Props) {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");

  useEffect(() => {
    const dismiss = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !menu.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, []);

  return (
    <details ref={menu} className="relative">
      <summary
        aria-label={`${name}, account menu`}
        className="hover:bg-brand-deep flex h-10 cursor-pointer list-none items-center gap-2 rounded-md px-2 text-sm font-semibold [&::-webkit-details-marker]:hidden"
      >
        {/* The initial is drawn by CSS, so it is not read as part of the label. */}
        <span
          aria-hidden
          data-initial={name.charAt(0)}
          className="grid size-8 place-items-center rounded-full bg-white text-[#101a3a] uppercase before:content-[attr(data-initial)]"
        />
        <span className="hidden max-w-36 truncate sm:block">{name}</span>
        <ChevronDown className="size-4" aria-hidden />
      </summary>
      <div className="bg-surface text-ink border-line absolute right-0 z-30 mt-2 w-56 rounded-lg border p-1.5 text-sm shadow-xl">
        <p className="text-muted truncate px-3 py-1.5">@{username}</p>
        <Link href={`/u/${username}`} onClick={close} className={item}>
          <UserRound className={icon} aria-hidden /> My profile
        </Link>
        <Link href="/dashboard" onClick={close} className={item}>
          <LayoutDashboard className={icon} aria-hidden /> Dashboard
        </Link>
        <Link href="/settings" onClick={close} className={item}>
          <Settings className={icon} aria-hidden /> Settings
        </Link>
        {moderator && (
          <Link href="/moderation" onClick={close} className={item}>
            <ShieldCheck className={icon} aria-hidden /> Moderation
          </Link>
        )}
        <form action={logout} className="border-line mt-1 border-t pt-1">
          <SubmitButton variant="ghost" size="sm" className="w-full !justify-start">
            <LogOut className={icon} aria-hidden /> Sign out
          </SubmitButton>
        </form>
      </div>
    </details>
  );
}
