import Link from "next/link";
import Logo from "./Logo";
import MobileNav from "./MobileNav";
import NavLink from "./NavLink";
import UserMenu from "./UserMenu";

const SIGNED_IN_LINKS = [
  { href: "/showcase", label: "Showcase" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/applications", label: "Job Tracker" },
  { href: "/templates", label: "Templates" },
];

const SIGNED_OUT_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/showcase", label: "Showcase" },
  { href: "/pricing", label: "Pricing" },
];

export default function Navbar({
  user,
}: {
  user: { username: string; name: string; xp: number; planTier: "FREE" | "LIFETIME" } | null;
}) {
  const links = user ? SIGNED_IN_LINKS : SIGNED_OUT_LINKS;

  return (
    <header className="sticky top-0 z-30 bg-bg/70 backdrop-blur-xl backdrop-saturate-150 shadow-[0_1px_0_0_rgba(255,255,255,0.06)]">
      <div className="max-w-7xl mx-auto px-5 h-14 flex items-center gap-5">
        <Link href="/" className="shrink-0" aria-label="PeerReview home">
          <Logo size="sm" />
        </Link>

        {/* Nav items sit in one tight group with a hover plate, so the bar reads
            as a control strip rather than links floating at equal weight. The
            full row appears at lg: below that there is not enough width for it
            alongside the account controls, and MobileNav takes over. */}
        <nav className="hidden lg:flex items-center gap-0.5">
          {links.map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2 ml-auto">
          {user ? (
            <>
              {/* Upload is the product's core action, so it keeps a real button
                  in the bar rather than sitting in the link row with the rest.
                  Pricing and the profile moved into the account menu. */}
              <Link href="/resumes/new" className="btn btn-primary btn-sm">
                Upload resume
              </Link>
              {user.planTier === "LIFETIME" && <span className="badge badge-gold">Lifetime</span>}
              <UserMenu user={user} />
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </>
          )}
        </div>

        <div className="ml-auto lg:hidden">
          <MobileNav user={user} />
        </div>
      </div>
    </header>
  );
}
