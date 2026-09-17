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
    <div className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl font-semibold">Welcome back, {user.name.split(" ")[0]}</h1>

      <div className="mt-6 max-w-md">
        <XPBar xp={user.xp} />
      </div>

      <div className="mt-6 border border-line rounded-md bg-paperdim p-4 flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm">
            <span className="font-medium">{plan.name} plan</span>
            {tier === "LIFETIME" && <span className="text-inkmuted"> · paid once, yours for good</span>}
          </p>
          <p className="text-xs text-inkmuted mt-0.5">
            {plan.maxResumes === null
              ? `${resumes.length} resumes uploaded, no limit on your plan`
              : `${resumes.length} of ${plan.maxResumes} resumes used`}
          </p>
        </div>
        {tier !== "LIFETIME" && (
          <Link href="/pricing" className="text-sm text-accent-light hover:underline font-medium shrink-0">
            Upgrade →
          </Link>
        )}
      </div>

      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Stat label="Resumes" value={resumes.length} href="#your-resumes" />
        <Stat label="Reviews given" value={reviewsGivenCount} href={`/profile/${user.username}`} />
        <Stat label="Reviews received" value={reviewsReceivedCount} href="#your-resumes" />
        <Stat label="Badges" value={badges.length} href="#your-badges" />
      </div>

      <div id="your-badges" className="scroll-mt-20">
        {badges.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {badges.map((b) => (
              <span
                key={b.id}
                title={b.badge.description}
                className="commit-tag text-xs px-2.5 py-1 rounded-full bg-gold/10 text-gold border border-gold/30"
              >
                {b.badge.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-10 border border-line rounded-md bg-paperdim p-5 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold">Job search tracker</h2>
          <p className="text-sm text-inkmuted mt-1">
            {applicationCount === 0
              ? "Log your first application to start tracking your search."
              : `${applicationCount} application${applicationCount === 1 ? "" : "s"} tracked · ${interviewingCount} interviewing · ${offerCount} offer${offerCount === 1 ? "" : "s"}`}
          </p>
        </div>
        <Link
          href="/applications"
          className="bg-accent-gradient text-bg px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
        >
          Open tracker →
        </Link>
      </div>

      <div id="your-resumes" className="flex items-center justify-between mt-10 mb-4 scroll-mt-20">
        <h2 className="font-display text-xl font-semibold">Your resumes</h2>
        <Link href="/resumes/new" className="text-sm text-brand hover:underline font-medium">
          + Upload new
        </Link>
      </div>

      {resumes.length === 0 ? (
        <p className="text-sm text-inkmuted">You haven&apos;t uploaded a resume yet.</p>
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
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link
      href={href}
      className="block border border-line rounded-md p-4 bg-paperdim text-center hover:border-borderHover transition-colors"
    >
      <p className="font-display text-2xl font-semibold text-gradient">{value}</p>
      <p className="text-xs text-inkmuted mt-1">{label}</p>
    </Link>
  );
}
