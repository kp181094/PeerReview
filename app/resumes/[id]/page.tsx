import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import ScoreBadge from "@/components/ScoreBadge";
import { StarDisplay } from "@/components/StarRating";
import ReviewForm from "@/components/ReviewForm";
import CommentForm from "@/components/CommentForm";
import AIRewriteWidget from "@/components/AIRewriteWidget";
import InterviewPrepWidget from "@/components/InterviewPrepWidget";
import NewVersionForm from "@/components/NewVersionForm";
import BackButton from "@/components/BackButton";
import { submitReview, submitComment, addVersion, markReviewHelpful } from "./actions";
import { isPdf, isDocx, docxToSafeHtml } from "@/lib/parse-resume";

const REVIEWS_DISPLAY_LIMIT = 50;
const COMMENTS_DISPLAY_LIMIT = 100;

function SectionHeading({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h3 className={`font-display font-semibold flex items-center gap-2 ${className}`}>
      <span className="w-1 h-4 bg-accent rounded-full shrink-0" aria-hidden="true" />
      {children}
    </h3>
  );
}

export default async function ResumeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();

  const resume = await prisma.resume.findUnique({
    where: { id },
    include: { owner: true },
  });

  if (!resume) notFound();
  if (!resume.isPublic && resume.ownerId !== user?.id) notFound();

  // Only the latest version needs its full content/reviews/comments loaded.
  // Older versions are irrelevant here — the compare page queries them
  // separately when actually needed for a diff.
  const [latest, versionCount] = await Promise.all([
    prisma.resumeVersion.findFirst({
      where: { resumeId: resume.id },
      orderBy: { versionNumber: "desc" },
      include: {
        score: true,
        reviews: {
          include: { reviewer: true },
          orderBy: { createdAt: "desc" },
          take: REVIEWS_DISPLAY_LIMIT,
        },
        comments: {
          include: { author: true },
          orderBy: { createdAt: "desc" },
          take: COMMENTS_DISPLAY_LIMIT,
        },
      },
    }),
    prisma.resumeVersion.count({ where: { resumeId: resume.id } }),
  ]);

  if (!latest) notFound();

  // Averages are computed across ALL reviews for this version via a single
  // aggregate query — independent of the REVIEWS_DISPLAY_LIMIT cap above, so
  // the star rating shown stays accurate even for a resume with hundreds of
  // reviews, not just the average of whichever ones happen to be displayed.
  const [reviewStats, totalCommentCount] = await Promise.all([
    prisma.review.aggregate({
      where: { versionId: latest.id },
      _avg: {
        overall: true, ats: true, design: true, projects: true,
        experience: true, skills: true, grammar: true, achievements: true,
      },
      _count: true,
    }),
    prisma.comment.count({ where: { versionId: latest.id } }),
  ]);

  const isOwner = user?.id === resume.ownerId;
  const suggestions: string[] = latest.score ? JSON.parse(latest.score.suggestions) : [];

  type NumericReviewField = "overall" | "ats" | "design" | "projects" | "experience" | "skills" | "grammar" | "achievements";
  const humanAvg = (key: NumericReviewField) => {
    const avg = reviewStats._avg[key];
    return avg === null ? null : Math.round(avg);
  };
  const totalReviewCount = reviewStats._count;

  const boundSubmitReview = submitReview.bind(null, latest.id, resume.id);
  const boundSubmitComment = submitComment.bind(null, latest.id, resume.id);
  const boundAddVersion = addVersion.bind(null, resume.id);

  const hasFile = Boolean(latest.fileData && latest.fileMime && latest.fileName);
  const showsAsPdf = hasFile && isPdf(latest.fileMime!, latest.fileName!);
  const showsAsDocx = hasFile && isDocx(latest.fileMime!, latest.fileName!);
  const docxHtml = showsAsDocx ? await docxToSafeHtml(Buffer.from(latest.fileData!)) : null;
  const fileUrl = `/api/resumes/${resume.id}/file?version=${latest.id}`;

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <div className="mb-4">
        <BackButton fallbackHref="/dashboard" />
      </div>
      <div className="border border-line rounded-lg bg-paperdim shadow-card p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <p className="commit-tag text-inkmuted mb-1.5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-surface3 flex items-center justify-center text-[10px] font-display font-semibold text-textMuted shrink-0">
                {(resume.isAnonymous ? "?" : resume.owner.username).charAt(0).toUpperCase()}
              </span>
              {resume.isAnonymous ? "anonymous" : `@${resume.owner.username}`} · v{latest.versionNumber}
            </p>
            <h1 className="font-display text-3xl font-semibold">{resume.title}</h1>
            {resume.targetRole && <p className="text-inkmuted mt-1">Targeting: {resume.targetRole}</p>}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5">
              {latest.fileName && (
                <a
                  href={`/api/resumes/${resume.id}/file?version=${latest.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-brand hover:underline"
                >
                  {latest.fileName} (original file)
                </a>
              )}
              {isOwner && latest.templateId && (
                <Link
                  href={`/resumes/build?template=${latest.templateId}&resumeId=${resume.id}`}
                  className="inline-flex items-center gap-1 text-xs text-accent-light hover:underline"
                >
                  Edit in template builder
                </Link>
              )}
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            {versionCount > 1 && (
              <Link
                href={`/resumes/${resume.id}/compare`}
                className="text-sm px-3 py-1.5 rounded-md border border-line hover:border-borderHover hover:bg-surface2 transition-colors"
              >
                Compare versions
              </Link>
            )}
          </div>
        </div>

        {/* Scores */}
        {latest.score && (
          <div className="mt-6 pt-6 border-t border-line/60 grid grid-cols-4 sm:grid-cols-8 gap-3">
            <ScoreBadge label="Overall" score={latest.score.overall} />
            <ScoreBadge label="ATS" score={latest.score.ats} />
            <ScoreBadge label="Grammar" score={latest.score.grammar} />
            <ScoreBadge label="Projects" score={latest.score.projects} />
            <ScoreBadge label="Experience" score={latest.score.experience} />
            <ScoreBadge label="Skills" score={latest.score.skills} />
            <ScoreBadge label="Design" score={latest.score.design} />
            <ScoreBadge label="Complete" score={latest.score.completeness} />
          </div>
        )}
      </div>

      {/* AI Suggestions */}
      {suggestions.length > 0 && (
        <section className="mt-6 border border-line rounded-lg p-5 bg-paperdim shadow-card">
          <SectionHeading className="mb-2">AI feedback</SectionHeading>
          <ul className="space-y-1.5 text-sm text-inkmuted">
            {suggestions.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-brand">→</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Human review average */}
      {totalReviewCount > 0 && (
        <section className="mt-6 flex items-center gap-3">
          <span className="text-sm text-inkmuted">Community rating ({totalReviewCount} review{totalReviewCount === 1 ? "" : "s"}):</span>
          <StarDisplay value={humanAvg("overall") ?? 0} size="text-base" />
        </section>
      )}

      {/* Resume content with inline comments */}
      <section className="mt-8 grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <SectionHeading className="mb-3">Resume</SectionHeading>

          {showsAsPdf && (
            <div className="border border-line rounded-lg bg-paperdim overflow-hidden shadow-card">
              <embed src={fileUrl} type="application/pdf" className="w-full" style={{ height: "80vh" }} />
              <div className="px-4 py-2 border-t border-line bg-paperdim/60 text-xs">
                <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                  Open in a new tab ↗
                </a>{" "}
                <span className="text-inkmuted">— if the preview doesn&apos;t load in your browser</span>
              </div>
            </div>
          )}

          {showsAsDocx && docxHtml && (
            <div className="border border-line rounded-lg bg-[#F5F5F2] shadow-lg p-8 sm:p-10 prose-resume">
              <div dangerouslySetInnerHTML={{ __html: docxHtml }} />
            </div>
          )}

          {!showsAsPdf && !showsAsDocx && (
            <pre className="whitespace-pre-wrap font-mono text-sm bg-paperdim border border-line rounded-lg p-5 leading-relaxed">
              {latest.content}
            </pre>
          )}

          {(showsAsPdf || showsAsDocx) && (
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-inkmuted hover:text-ink commit-tag text-xs">
                View extracted plain text (for quoting in comments below)
              </summary>
              <pre className="whitespace-pre-wrap font-mono text-xs bg-paperdim border border-line rounded-md p-4 mt-2 leading-relaxed">
                {latest.content}
              </pre>
            </details>
          )}

          <div className="mt-6">
            <SectionHeading className="text-sm mb-3">
              Inline comments ({totalCommentCount})
            </SectionHeading>
            <div className="space-y-4">
              {latest.comments.map((c) => (
                <div key={c.id} className="border-l-2 border-brand/60 pl-4 hover:border-brand transition-colors">
                  {c.highlight && (
                    <p className="diff-del inline px-1 rounded-sm text-xs font-mono">
                      &quot;{c.highlight}&quot;
                    </p>
                  )}
                  <p className="text-sm mt-1">{c.content}</p>
                  <p className="commit-tag text-xs text-inkmuted mt-1">— @{c.author.username}</p>
                </div>
              ))}
              {latest.comments.length === 0 && (
                <p className="text-sm text-inkmuted">No inline comments yet — be the first to leave one.</p>
              )}
              {totalCommentCount > COMMENTS_DISPLAY_LIMIT && (
                <p className="text-xs text-textFaint">
                  Showing the {COMMENTS_DISPLAY_LIMIT} most recent of {totalCommentCount} comments.
                </p>
              )}
            </div>
            {user ? (
              <div className="mt-4">
                <CommentForm action={boundSubmitComment} />
              </div>
            ) : (
              <p className="text-sm text-inkmuted mt-4">
                <Link href="/login" className="text-brand hover:underline">Log in</Link> to leave a comment.
              </p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {isOwner && (
            <Link
              href={`/resumes/${resume.id}/tailor`}
              className="block border border-line rounded-lg p-4 bg-paperdim hover:border-accent hover:shadow-card transition-all"
            >
              <p className="font-display font-semibold text-sm">Tailor for a job</p>
              <p className="text-xs text-inkmuted mt-1">
                Paste or upload a job description to see your match score, what's missing, and where it probably belongs →
              </p>
            </Link>
          )}

          <InterviewPrepWidget versionId={latest.id} />

          <AIRewriteWidget />

          {isOwner && (
            <div className="border border-line rounded-lg p-4 bg-paperdim">
              <SectionHeading className="text-sm mb-2">Push a new version</SectionHeading>
              <NewVersionForm
                action={boundAddVersion}
                currentContent={latest.content}
                nextVersionNumber={latest.versionNumber + 1}
              />
            </div>
          )}
        </div>
      </section>

      {/* Reviews */}
      <section className="mt-10">
        <SectionHeading className="text-xl mb-4">Community reviews</SectionHeading>
        <div className="space-y-4 mb-6">
          {latest.reviews.map((r) => (
            <div key={r.id} className="border border-line rounded-lg p-4 bg-paperdim hover:border-borderHover transition-colors">
              <div className="flex items-center justify-between">
                <p className="commit-tag text-sm text-brand">@{r.reviewer.username}</p>
                <StarDisplay value={r.overall} />
              </div>
              <p className="text-sm mt-2">{r.summary}</p>
              <div className="flex items-center gap-4 mt-2">
                <p className="text-xs text-inkmuted">{r.helpfulCount} found this helpful</p>
                {user && user.id !== r.reviewerId && (
                  <form action={markReviewHelpful.bind(null, r.id, resume.id)}>
                    <button className="text-xs text-brand hover:underline">Mark helpful (+50 XP to reviewer)</button>
                  </form>
                )}
              </div>
            </div>
          ))}
          {latest.reviews.length === 0 && (
            <p className="text-sm text-inkmuted">No community reviews yet.</p>
          )}
          {totalReviewCount > REVIEWS_DISPLAY_LIMIT && (
            <p className="text-xs text-textFaint">
              Showing the {REVIEWS_DISPLAY_LIMIT} most recent of {totalReviewCount} reviews.
            </p>
          )}
        </div>

        {user ? (
          user.id !== resume.ownerId ? (
            <ReviewForm action={boundSubmitReview} />
          ) : (
            <p className="text-sm text-inkmuted">You can&apos;t review your own resume.</p>
          )
        ) : (
          <p className="text-sm text-inkmuted">
            <Link href="/login" className="text-brand hover:underline">Log in</Link> to leave a review.
          </p>
        )}
      </section>
    </div>
  );
}
