"use client";

import { useState, useTransition } from "react";

interface Application {
  id: string;
  company: string;
  role: string;
  jobUrl: string | null;
  status: string;
  matchScore: number | null;
  matchedKeywords: string[];
  missingKeywords: string[];
  notes: string | null;
}

const STATUS_LABELS: Record<string, string> = {
  SAVED: "Saved",
  APPLIED: "Applied",
  INTERVIEWING: "Interviewing",
  OFFER: "Offer",
  REJECTED: "Rejected",
};

function scoreColor(score: number) {
  if (score >= 70) return "text-add";
  if (score >= 40) return "text-gold";
  return "text-del";
}

export default function ApplicationCard({
  application,
  statuses,
  updateStatus,
  updateNotes,
  onDelete,
}: {
  application: Application;
  statuses: string[];
  updateStatus: (id: string, status: string) => Promise<void>;
  updateNotes: (id: string, formData: FormData) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [expanded, setExpanded] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="border border-line rounded-md bg-paperdim p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">{application.role}</p>
          <p className="text-xs text-inkmuted truncate">{application.company}</p>
        </div>
        {application.matchScore !== null && (
          <span className={`commit-tag text-sm font-semibold shrink-0 ${scoreColor(application.matchScore)}`}>
            {application.matchScore}%
          </span>
        )}
      </div>

      {application.jobUrl && (
        <a
          href={application.jobUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-accent2 hover:underline block mt-1 truncate"
        >
          View posting ↗
        </a>
      )}

      <select
        value={application.status}
        disabled={pending}
        onChange={(e) => startTransition(() => updateStatus(application.id, e.target.value))}
        className="input mt-3 text-xs py-1.5"
      >
        {statuses.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>

      <button
        onClick={() => setExpanded((v) => !v)}
        className="text-xs text-textFaint hover:text-inkmuted mt-2"
      >
        {expanded ? "Hide details" : "Show details / notes"}
      </button>

      {expanded && (
        <div className="mt-3 space-y-3">
          {application.missingKeywords.length > 0 && (
            <div>
              <p className="text-xs text-inkmuted mb-1">Missing keywords</p>
              <div className="flex flex-wrap gap-1">
                {application.missingKeywords.slice(0, 8).map((k) => (
                  <span key={k} className="commit-tag text-[10px] px-1.5 py-0.5 rounded-full diff-del">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}

          <form
            action={(fd) => startTransition(() => updateNotes(application.id, fd))}
            className="space-y-1.5"
          >
            <textarea
              name="notes"
              defaultValue={application.notes ?? ""}
              rows={3}
              placeholder="Interview notes, contacts, follow-ups…"
              className="input text-xs"
            />
            <button className="text-xs px-2.5 py-1 rounded border border-line hover:border-accent hover:text-accent transition-colors">
              Save notes
            </button>
          </form>

          {confirmingDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-del">Delete this application?</span>
              <button
                onClick={() => startTransition(() => onDelete(application.id))}
                className="text-xs text-del hover:underline"
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmingDelete(false)}
                className="text-xs text-textFaint hover:text-inkmuted"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmingDelete(true)}
              className="text-xs text-textFaint hover:text-del transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
