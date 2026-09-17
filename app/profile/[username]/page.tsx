import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { levelForXP } from "@/lib/gamification";
import XPBar from "@/components/XPBar";
import { StarDisplay } from "@/components/StarRating";
import BackButton from "@/components/BackButton";

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      badges: { include: { badge: true } },
      reviews: { include: { version: { include: { resume: true } } }, orderBy: { createdAt: "desc" }, take: 10 },
      resumes: {
        where: { isPublic: true },
        orderBy: { createdAt: "desc" },
        take: 12,
        include: { versions: { orderBy: { versionNumber: "desc" }, take: 1, include: { score: true } } },
      },
      _count: { select: { resumes: { where: { isPublic: true } } } },
    },
  });
  if (!user) notFound();

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <div className="mb-4">
        <BackButton fallbackHref="/dashboard" />
      </div>
      <p className="commit-tag text-inkmuted">@{user.username}</p>
      <h1 className="font-display text-3xl font-semibold">{user.name}</h1>
      {user.bio && <p className="text-inkmuted mt-2">{user.bio}</p>}

      <div className="mt-6 max-w-md">
        <XPBar xp={user.xp} />
      </div>

      {user.badges.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {user.badges.map((b) => (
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

      <div className="grid grid-cols-3 gap-4 mt-8 max-w-md">
        <div className="text-center border border-line rounded-md p-4 bg-paperdim">
          <p className="font-display text-2xl font-semibold text-brand">{user.reviews.length}</p>
          <p className="text-xs text-inkmuted mt-1">Reviews given</p>
        </div>
        <div className="text-center border border-line rounded-md p-4 bg-paperdim">
          <p className="font-display text-2xl font-semibold text-brand">{user._count.resumes}</p>
          <p className="text-xs text-inkmuted mt-1">Public resumes</p>
        </div>
        <div className="text-center border border-line rounded-md p-4 bg-paperdim">
          <p className="font-display text-2xl font-semibold text-brand">{levelForXP(user.xp).name}</p>
          <p className="text-xs text-inkmuted mt-1">Level</p>
        </div>
      </div>

      <h2 className="font-display text-xl font-semibold mt-10 mb-3">Recent reviews</h2>
      <div className="space-y-3">
        {user.reviews.map((r) => (
          <div key={r.id} className="border border-line rounded-md p-4 bg-paperdim">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{r.version.resume.title}</p>
              <StarDisplay value={r.overall} />
            </div>
            <p className="text-sm text-inkmuted mt-1">{r.summary}</p>
          </div>
        ))}
        {user.reviews.length === 0 && <p className="text-sm text-inkmuted">No reviews yet.</p>}
      </div>
    </div>
  );
}
