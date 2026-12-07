"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * A top-nav item that knows whether it is the current section.
 *
 * Showing where you are is table stakes for an app with six destinations —
 * without it every screen looks the same distance from every other. The active
 * state is a filled plate rather than an underline or a coloured word, because
 * the plate keeps its meaning next to the buttons on the right of the bar.
 */
export default function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Hash links (/#features) point within the landing page and never own an
  // active state; everything else matches on its path prefix so nested routes
  // like /resumes/abc/compare still light up their section.
  const path = href.split("#")[0];
  const active = path !== "/" && path !== "" && (pathname === path || pathname.startsWith(`${path}/`));

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`px-2.5 h-8 inline-flex items-center rounded-lg text-body-sm transition-colors duration-150 ${
        active ? "bg-surface2 text-text font-medium" : "text-textMuted hover:text-text hover:bg-surface2/60"
      }`}
    >
      {children}
    </Link>
  );
}
