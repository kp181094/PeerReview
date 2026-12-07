"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { levelForXP } from "@/lib/gamification";
import LogoutButton from "./LogoutButton";

interface NavUser {
  username: string;
  name: string;
  xp: number;
  planTier: "FREE" | "LIFETIME";
}

/**
 * Account menu behind the avatar.
 *
 * The signed-in header previously laid out username, level badge, Dashboard
 * and Log out inline next to six nav links. That needs roughly 1230px to sit
 * without crowding, so on any laptop it ran to the edge of the window. Folding
 * identity and account actions into one menu is the standard answer: the bar
 * keeps navigation, the menu keeps everything about *you*.
 */
export default function UserMenu({ user }: { user: NavUser }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const level = levelForXP(user.xp);

  useEffect(() => setOpen(false), [pathname]);

  // Dismiss on outside click and on Escape — a menu that can only be closed by
  // clicking the trigger again is the kind of small wrongness people feel
  // without being able to name.
  useEffect(() => {
    if (!open) return;

    function onPointerDown(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className={`flex items-center gap-2 h-9 pl-1 pr-2 rounded-lg transition-colors ${
          open ? "bg-surface2" : "hover:bg-surface2"
        }`}
      >
        <span
          className="w-7 h-7 rounded-md bg-surface3 text-text text-[0.75rem] font-semibold flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          {user.name.trim().charAt(0).toUpperCase() || "?"}
        </span>
        <svg
          className={`w-3.5 h-3.5 text-textMuted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.5rem)] w-64 panel shadow-float bg-surface2 p-1.5 animate-fade-up"
        >
          <div className="px-2.5 py-2.5">
            <p className="text-body-sm font-medium truncate">{user.name}</p>
            <p className="text-caption text-textMuted truncate">@{user.username}</p>

            <div className="flex items-center justify-between gap-2 mt-3">
              <span className="badge">{level.name}</span>
              <span className="font-mono num text-micro text-textMuted">{user.xp} XP</span>
            </div>
            <div className="h-1 w-full bg-surface3 rounded-full overflow-hidden mt-2">
              <div className="h-full bg-signal rounded-full" style={{ width: `${level.progress}%` }} />
            </div>
          </div>

          <div className="hairline my-1.5" />

          <MenuLink href={`/profile/${user.username}`}>Your profile</MenuLink>
          <MenuLink href="/dashboard">Dashboard</MenuLink>
          <MenuLink href="/pricing">
            {user.planTier === "LIFETIME" ? "Your plan" : "Upgrade to Lifetime"}
          </MenuLink>

          <div className="hairline my-1.5" />

          <LogoutButton className="w-full text-left px-2.5 py-2 rounded-lg text-body-sm text-textMuted hover:text-del hover:bg-surface3 transition-colors" />
        </div>
      )}
    </div>
  );
}

function MenuLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="block px-2.5 py-2 rounded-lg text-body-sm text-textMuted hover:text-text hover:bg-surface3 transition-colors"
    >
      {children}
    </Link>
  );
}
