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
  2: "bg-surface3 text-text",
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
      className="card card-interactive group relative flex flex-col justify-between"
    >
      {rank && rank <= 3 && (
        <span
          className={`absolute -top-2.5 -left-2.5 w-7 h-7 rounded-lg flex items-center justify-center font-mono num text-xs font-semibold shadow-raised ${RANK_STYLE[rank]}`}
        >
          {rank}
        </span>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 rounded-lg bg-surface3 flex items-center justify-center text-body-sm font-semibold text-textMuted">
            {initial}
          </div>
          <div className="min-w-0">
            <h3 className="text-title-lg truncate group-hover:text-white transition-colors">
              {resume.title}
            </h3>
            <p className="text-body-sm text-textMuted mt-1 truncate">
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

      <div className="flex items-center justify-between mt-5 pt-3.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
        <p className="font-mono num text-micro text-textFaint">
          v{resume.versionNumber} · {resume.reviewCount} review{resume.reviewCount === 1 ? "" : "s"}
        </p>
        <span className="text-caption text-textMuted opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 flex items-center gap-1">
          View resume
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
