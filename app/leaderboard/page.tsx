import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { levelForXP } from "@/lib/gamification";

// Rankings don't need to be real-time — refreshing every 60s instead of on
// every single request meaningfully cuts database load once this page is
// getting regular traffic, at the cost of at most a minute of staleness.
export const revalidate = 60;

export default async function LeaderboardPage() {
  const users = await prisma.user.findMany({
    orderBy: { xp: "desc" },
    take: 50,
    include: { _count: { select: { reviews: true, comments: true } } },
  });

  return (
    <div className="max-w-3xl mx-auto px-5 py-12">
      <p className="eyebrow">Community</p>
      <h1 className="text-display-md mt-2.5">Reviewer leaderboard</h1>
      <p className="text-body text-textMuted mt-3 mb-9 max-w-lg">
        Ranked by total XP earned helping other people&apos;s resumes.
      </p>

      <div className="panel overflow-hidden">
        {users.map((u, i) => (
          <Link
            key={u.id}
            href={`/profile/${u.username}`}
            className="flex items-center justify-between gap-4 px-5 py-3.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] first:shadow-none hover:bg-surface2 transition-colors"
          >
            <div className="flex items-center gap-4">
              <span
                className={`font-mono num text-caption w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  i === 0
                    ? "bg-gold/15 text-gold"
                    : i < 3
                      ? "bg-surface3 text-text"
                      : "text-textFaint"
                }`}
              >
                {i + 1}
              </span>
              <div>
                <p className="text-body-sm font-medium">{u.name}</p>
                <p className="font-mono text-micro text-textMuted mt-0.5">
                  @{u.username} · {levelForXP(u.xp).name}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono num text-body-sm font-semibold">{u.xp} XP</p>
              <p className="text-micro text-textMuted mt-0.5">
                {u._count.reviews} reviews · {u._count.comments} comments
              </p>
            </div>
          </Link>
        ))}
        {users.length === 0 && (
          <p className="text-body-sm text-textMuted px-5 py-10 text-center">
            No reviewers yet — the first person to review a resume takes the top spot.
          </p>
        )}
      </div>
    </div>
  );
}
