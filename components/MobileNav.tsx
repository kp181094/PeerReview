"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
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

export default function MobileNav({ user }: { user: NavUser | null }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  // Portal target (document.body) is only available on the client.
  useEffect(() => {
    setMounted(true);
  }, []);

  // Close automatically on navigation, so it never sits open on the next page.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Prevent the page behind the menu from scrolling while it's open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const loggedInLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/showcase", label: "Showcase" },
    { href: "/leaderboard", label: "Leaderboard" },
    { href: "/applications", label: "Job Tracker" },
    { href: "/resumes/new", label: "Upload" },
    { href: "/templates", label: "Templates" },
    { href: "/pricing", label: "Pricing" },
  ];

  const loggedOutLinks = [
    { href: "/#features", label: "Features" },
    { href: "/showcase", label: "Showcase" },
    { href: "/pricing", label: "Pricing" },
  ];

  const links = user ? loggedInLinks : loggedOutLinks;

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="flex flex-col items-center justify-center gap-1.5 w-11 h-11 -mr-2"
      >
        <span className={`block w-5 h-0.5 bg-text transition-transform ${open ? "rotate-45 translate-y-2" : ""}`} />
        <span className={`block w-5 h-0.5 bg-text transition-opacity ${open ? "opacity-0" : ""}`} />
        <span className={`block w-5 h-0.5 bg-text transition-transform ${open ? "-rotate-45 -translate-y-2" : ""}`} />
      </button>

      {/* Rendered through a portal on document.body: the <header> sets a
          backdrop-filter, which makes it the containing block for fixed
          descendants — a panel left inside it would be positioned against the
          64px-tall header instead of the viewport and collapse to nothing. */}
      {mounted && open && createPortal(
        <div className="fixed inset-0 top-16 z-40 bg-bg overflow-y-auto md:hidden">
          <nav className="max-w-7xl mx-auto px-5 py-6 flex flex-col">
            {user && (
              <Link
                href={`/profile/${user.username}`}
                className="flex items-center justify-between py-3 border-b border-line"
              >
                <span className="font-medium">@{user.username}</span>
                <span className="text-xs px-2 py-1 rounded-full bg-accent/15 text-accent-light">
                  {levelForXP(user.xp).name}
                </span>
              </Link>
            )}

            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="py-4 border-b border-line text-lg font-medium hover:text-accent-light transition-colors"
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <div className="mt-6 flex flex-col gap-3">
                {user.planTier === "FREE" && (
                  <Link
                    href="/pricing"
                    className="text-center bg-accent-gradient text-bg px-5 py-3 rounded-full font-medium"
                  >
                    Upgrade
                  </Link>
                )}
                <LogoutButton className="text-center text-inkmuted py-2 text-sm" />
              </div>
            ) : (
              <div className="mt-6 flex flex-col gap-3">
                <Link
                  href="/register"
                  className="text-center bg-accent-gradient text-bg px-5 py-3 rounded-full font-medium"
                >
                  Get started
                </Link>
                <Link href="/login" className="text-center text-inkmuted py-2 text-sm">
                  Log in
                </Link>
              </div>
            )}
          </nav>
        </div>,
        document.body
      )}
    </div>
  );
}
