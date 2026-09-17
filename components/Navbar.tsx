import Link from "next/link";
import { levelForXP } from "@/lib/gamification";
import LogoutButton from "./LogoutButton";
import Logo from "./Logo";
import MobileNav from "./MobileNav";

export default function Navbar({
  user,
}: {
  user: { username: string; name: string; xp: number; planTier: "FREE" | "LIFETIME" } | null;
}) {
  return (
    <header className="sticky top-0 z-30 bg-bg/80 backdrop-blur-md shadow-[0_1px_0_0_rgba(255,255,255,0.06)]">
      <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link href="/" className="group">
          <Logo size="sm" />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-inkmuted">
          {user ? (
            <>
              <Link href="/showcase" className="hover:text-ink transition-colors">Showcase</Link>
              <Link href="/leaderboard" className="hover:text-ink transition-colors">Leaderboard</Link>
              <Link href="/applications" className="hover:text-ink transition-colors">Job Tracker</Link>
              <Link href="/resumes/new" className="hover:text-ink transition-colors">Upload</Link>
              <Link href="/templates" className="hover:text-ink transition-colors">Templates</Link>
              <Link href="/pricing" className="hover:text-ink transition-colors">Pricing</Link>
            </>
          ) : (
            <>
              <Link href="/#features" className="hover:text-ink transition-colors">Features</Link>
              <Link href="/showcase" className="hover:text-ink transition-colors">Showcase</Link>
              <Link href="/pricing" className="hover:text-ink transition-colors">Pricing</Link>
            </>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              {user.planTier === "FREE" ? (
                <Link
                  href="/pricing"
                  className="text-sm text-signal hover:text-signal-strong font-medium transition-colors duration-200"
                >
                  Upgrade
                </Link>
              ) : (
                <span className="font-mono text-[0.6875rem] px-2 py-1 rounded-md bg-gold/10 text-gold">
                  Lifetime
                </span>
              )}
              <Link
                href={`/profile/${user.username}`}
                className="flex items-center gap-2 text-sm text-inkmuted hover:text-ink transition-colors"
              >
                <span>@{user.username}</span>
                <span className="font-mono text-[0.6875rem] px-1.5 py-0.5 rounded-md bg-surface2 text-textMuted">
                  {levelForXP(user.xp).name}
                </span>
              </Link>
              <Link
                href="/dashboard"
                className="text-sm px-4 py-2 rounded-lg bg-text text-bg font-medium hover:bg-white transition-colors duration-200"
              >
                Dashboard
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-inkmuted hover:text-ink transition-colors">
                Log in
              </Link>
              <Link
                href="/register"
                className="text-sm px-4 py-2 rounded-lg bg-text text-bg font-medium hover:bg-white transition-colors duration-200"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <MobileNav user={user} />
      </div>
    </header>
  );
}
