import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import ResumeCard from "@/components/ResumeCard";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 10;

// Same tradeoff as the leaderboard: rankings here can be up to 60s stale in
// exchange for not re-querying the database on every single page view.
export const revalidate = 60;

export default async function ShowcasePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { page: pageParam, q: rawQ } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const q = (rawQ ?? "").trim().slice(0, 100);

  // Only match author name/handle on resumes the owner chose to make
  // non-anonymous — searching by author must never de-anonymize someone.
  const where: Prisma.ResumeWhereInput = {
    isPublic: true,
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { targetRole: { contains: q, mode: "insensitive" } },
            { isAnonymous: false, owner: { name: { contains: q, mode: "insensitive" } } },
            { isAnonymous: false, owner: { username: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  // Sorted and paginated as a single indexed database query (see the
  // latestScore field + [isPublic, latestScore] index in schema.prisma) —
  // this scales to however many public resumes exist, unlike loading
  // everything into memory and sorting in JavaScript.
  const [resumes, totalCount] = await Promise.all([
    prisma.resume.findMany({
      where,
      orderBy: [{ latestScore: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        owner: true,
        versions: {
          orderBy: { versionNumber: "desc" },
          take: 1,
          include: { score: true, _count: { select: { reviews: true } } },
        },
      },
    }),
    prisma.resume.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <div className="mb-8">
        <p className="commit-tag text-xs text-textFaint mb-2 tracking-wide uppercase">Showcase</p>
        <h1 className="font-display text-4xl font-semibold bg-accent-gradient bg-clip-text text-transparent inline-block">
          Resume showcase
        </h1>
        <p className="text-inkmuted text-sm mt-2 max-w-xl">
          The highest-rated public resumes on PeerReview, ranked by community and AI feedback.
          Study what works — click any card to see the full resume and reviews.
        </p>
      </div>

      <form method="get" action="/showcase" className="flex gap-2 mb-4 max-w-xl">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search by title, target role, or author…"
          aria-label="Search resumes"
          className="input flex-1"
        />
        <button
          type="submit"
          className="shrink-0 rounded-md border border-line bg-surface2 px-4 text-sm font-medium hover:border-borderHover hover:bg-surface3 transition-colors"
        >
          Search
        </button>
      </form>

      <p className="text-xs text-textFaint mb-8">
        {q ? (
          <>
            {totalCount} result{totalCount === 1 ? "" : "s"} for &ldquo;{q}&rdquo; ·{" "}
            <Link href="/showcase" className="text-inkmuted hover:text-ink underline">
              clear search
            </Link>
          </>
        ) : (
          <>
            {totalCount} public resume{totalCount === 1 ? "" : "s"}
          </>
        )}
      </p>

      {resumes.length === 0 ? (
        <p className="text-sm text-inkmuted">
          {q
            ? "No resumes match your search."
            : page === 1
              ? "No public resumes yet — be the first to upload one."
              : "No more resumes to show."}
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {resumes.map((r, i) => {
            const v = r.versions[0];
            const rank = !q && page === 1 ? i + 1 : undefined;
            return (
              <ResumeCard
                key={r.id}
                rank={rank}
                resume={{
                  id: r.id,
                  title: r.title,
                  targetRole: r.targetRole,
                  ownerName: r.owner.name,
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

      <div className="mt-10">
        <Pagination
          basePath="/showcase"
          page={page}
          totalPages={totalPages}
          params={{ q: q || undefined }}
        />
      </div>
    </div>
  );
}
