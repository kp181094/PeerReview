import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import XPBar from "@/components/XPBar";
import ResumeCard from "@/components/ResumeCard";
import { getEffectivePlanTier, getPlanConfig } from "@/lib/plans";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const tier = getEffectivePlanTier(user);
  const plan = getPlanConfig(tier);

  const [resumes, badges, reviewsGivenCount, reviewsReceivedCount, applicationStats] = await Promise.all([
    prisma.resume.findMany({
      where: { ownerId: user.id },
      include: { versions: { orderBy: { versionNumber: "desc" }, take: 1, include: { score: true, _count: { select: { reviews: true } } } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.userBadge.findMany({ where: { userId: user.id }, include: { badge: true } }),
    prisma.review.count({ where: { reviewerId: user.id } }),
    prisma.review.count({ where: { version: { resume: { ownerId: user.id } } } }),
    prisma.jobApplication.groupBy({
      by: ["status"],
      where: { userId: user.id },
      _count: true,
    }),
  ]);

  const applicationCount = applicationStats.reduce((sum, s) => sum + s._count, 0);
  const interviewingCount = applicationStats.find((s) => s.status === "INTERVIEWING")?._count ?? 0;
  const offerCount = applicationStats.find((s) => s.status === "OFFER")?._count ?? 0;

  return (
    <div className="max-w-5xl mx-auto px-5 py-10 sm:py-12">
      {/* ── Header: greeting on the left, progress on the right ───────────
          Two columns rather than stacked blocks, so the fold above the
          resume list stays short and the list itself starts higher up. */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="text-display-sm sm:text-display-md mt-2.5">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
        </div>
        <div className="w-full sm:w-64 shrink-0">
          <XPBar xp={user.xp} />
        </div>
      </header>

      {/* ── Metrics ───────────────────────────────────────────────────────
          One row of four, sharing a single surface split by hairlines. Four
          separate bordered boxes made the page look like a form; a single
          plane with seams reads as one instrument panel. */}
      <div className="panel mt-8 grid grid-cols-2 sm:grid-cols-4 overflow-hidden">
        <Stat label="Resumes" value={resumes.length} href="#your-resumes" />
        <Stat label="Reviews given" value={reviewsGivenCount} href={`/profile/${user.username}`} />
        <Stat label="Reviews received" value={reviewsReceivedCount} href="#your-resumes" />
        <Stat label="Badges" value={badges.length} href="#your-badges" />
      </div>

      {/* ── Plan strip ────────────────────────────────────────────────────
          Deliberately quieter than a card: it is status, not an action, and
          it should not compete with the resume list for attention. */}
      <div className="mt-4 flex items-center justify-between flex-wrap gap-3 px-4 py-3 rounded-xl bg-surface/60">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className={`badge ${tier === "LIFETIME" ? "badge-gold" : ""}`}>{plan.name}</span>
          <p className="text-body-sm text-textMuted">
            {plan.maxResumes === null
              ? `${resumes.length} resumes uploaded, no limit on your plan`
              : `${resumes.length} of ${plan.maxResumes} resumes used`}
          </p>
        </div>
        {tier !== "LIFETIME" && (
          <Link
            href="/pricing"
            className="text-body-sm font-medium text-signal hover:text-signal-strong transition-colors shrink-0"
          >
            Upgrade &rarr;
          </Link>
        )}
      </div>

      {badges.length > 0 && (
        <section id="your-badges" className="scroll-mt-20 mt-8">
          <h2 className="eyebrow">Badges earned</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {badges.map((b) => (
              <span key={b.id} title={b.badge.description} className="badge badge-gold h-7 px-2.5">
                {b.badge.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* ── Job tracker ───────────────────────────────────────────────── */}
      <div className="card mt-8 p-5 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-title-lg">Job search tracker</h2>
          <p className="text-body-sm text-textMuted mt-1.5">
            {applicationCount === 0
              ? "Log your first application to start tracking your search."
              : `${applicationCount} application${applicationCount === 1 ? "" : "s"} tracked · ${interviewingCount} interviewing · ${offerCount} offer${offerCount === 1 ? "" : "s"}`}
          </p>
        </div>
        <Link href="/applications" className="btn btn-secondary shrink-0">
          Open tracker
        </Link>
      </div>

      {/* ── Resumes ───────────────────────────────────────────────────── */}
      <section id="your-resumes" className="scroll-mt-20 mt-12">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-display-sm">Your resumes</h2>
          <Link href="/resumes/new" className="btn btn-secondary btn-sm shrink-0">
            Upload new
          </Link>
        </div>

        {resumes.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {resumes.map((r) => {
              const v = r.versions[0];
              return (
                <ResumeCard
                  key={r.id}
                  resume={{
                    id: r.id,
                    title: r.title,
                    targetRole: r.targetRole,
                    ownerName: user.name,
                    isAnonymous: r.isAnonymous,
                    versionNumber: v.versionNumber,
                    overallScore: v.score?.overall ?? null,
                    reviewCount: v._count.reviews,
                  }}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

/**
 * A metric cell. The hairlines are drawn with inset shadows rather than
 * borders so the four cells share one continuous surface — a border on each
 * would double up at every junction and read as a table.
 */
function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link
      href={href}
      className="group px-5 py-4 shadow-[inset_1px_0_0_0_rgba(255,255,255,0.05),inset_0_1px_0_0_rgba(255,255,255,0.05)] first:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] sm:first:shadow-none hover:bg-surface2/50 transition-colors"
    >
      <p className="num text-[1.75rem] font-semibold tracking-[-0.03em] leading-none">{value}</p>
      <p className="text-caption text-textMuted mt-2 group-hover:text-text transition-colors">{label}</p>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="panel px-6 py-14 text-center">
      <div
        className="w-11 h-11 rounded-xl bg-surface2 text-textMuted flex items-center justify-center mx-auto"
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
      </div>
      <h3 className="text-title-lg mt-4">No resumes yet</h3>
      <p className="text-body-sm text-textMuted mt-2 max-w-sm mx-auto">
        Upload a PDF or DOCX and your first score lands in about a minute — or start from a
        template and write it here.
      </p>
      <div className="flex items-center justify-center gap-3 mt-6 flex-wrap">
        <Link href="/resumes/new" className="btn btn-primary">
          Upload a resume
        </Link>
        <Link href="/templates" className="btn btn-secondary">
          Browse templates
        </Link>
      </div>
    </div>
  );
}
