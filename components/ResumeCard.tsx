import Link from "next/link";
import ScoreBadge from "./ScoreBadge";

export interface ResumeCardData {
  id: string;
  title: string;
  targetRole?: string | null;
  ownerName: string;
  isAnonymous: boolean;
  versionNumber: number;
  overallScore: number | null;
  reviewCount: number;
}

const RANK_STYLE: Record<number, string> = {
  1: "bg-gold/15 text-gold",
  2: "bg-accent/15 text-accent",
  3: "bg-[#B08D57]/15 text-[#CD9B5B]",
};

export default function ResumeCard({
  resume,
  rank,
}: {
  resume: ResumeCardData;
  rank?: number;
}) {
  const displayName = resume.isAnonymous ? "Anonymous" : resume.ownerName;
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";

  return (
    <Link
      href={`/resumes/${resume.id}`}
      className="group relative flex flex-col justify-between border border-line rounded-lg bg-paperdim p-5 transition-all duration-200 hover:border-borderHover hover:shadow-card hover:-translate-y-0.5"
    >
      {rank && rank <= 3 && (
        <span
          className={`absolute -top-2.5 -left-2.5 w-7 h-7 rounded-full flex items-center justify-center commit-tag text-xs font-semibold ring-1 ring-line ${RANK_STYLE[rank]}`}
        >
          {rank}
        </span>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 rounded-full bg-surface3 flex items-center justify-center text-sm font-display font-semibold text-textMuted">
            {initial}
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-lg leading-tight truncate group-hover:text-accent-light transition-colors">
              {resume.title}
            </h3>
            <p className="text-sm text-inkmuted mt-0.5 truncate">
              {displayName}
              {resume.targetRole ? ` · targeting ${resume.targetRole}` : ""}
            </p>
          </div>
        </div>
        {resume.overallScore !== null && (
          <div className="shrink-0">
            <ScoreBadge label="Overall" score={resume.overallScore} />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-line/60">
        <p className="commit-tag text-xs text-textFaint">
          v{resume.versionNumber} · {resume.reviewCount} review{resume.reviewCount === 1 ? "" : "s"}
        </p>
        <span className="text-xs text-inkmuted opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all flex items-center gap-1">
          View resume
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
