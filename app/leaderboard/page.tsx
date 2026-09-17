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
    <div className="max-w-3xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl font-semibold mb-1">Reviewer leaderboard</h1>
      <p className="text-inkmuted text-sm mb-8">Ranked by total XP earned helping other people&apos;s resumes.</p>

      <div className="border border-line rounded-md bg-paperdim divide-y divide-line">
        {users.map((u, i) => (
          <Link
            key={u.id}
            href={`/profile/${u.username}`}
            className="flex items-center justify-between px-5 py-3.5 hover:bg-paperdim transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="commit-tag w-6 text-inkmuted text-sm">{i + 1}</span>
              <div>
                <p className="font-medium text-sm">{u.name}</p>
                <p className="commit-tag text-xs text-inkmuted">
                  @{u.username} · {levelForXP(u.xp).name}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="commit-tag text-sm font-semibold text-brand">{u.xp} XP</p>
              <p className="text-xs text-inkmuted">
                {u._count.reviews} reviews · {u._count.comments} comments
              </p>
            </div>
          </Link>
        ))}
        {users.length === 0 && <p className="text-sm text-inkmuted p-5">No users yet.</p>}
      </div>
    </div>
  );
}
