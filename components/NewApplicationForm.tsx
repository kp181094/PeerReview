"use client";

import { useState, useActionState, useEffect } from "react";
import type { ActionResult } from "@/app/applications/actions";

interface ResumeOption {
  id: string;
  label: string;
}

interface MatchResult {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
}

export default function NewApplicationForm({
  action,
  resumeOptions,
}: {
  action: (prevState: ActionResult | null, formData: FormData) => Promise<ActionResult>;
  resumeOptions: ResumeOption[];
}) {
  const [open, setOpen] = useState(false);
  const [resumeVersionId, setResumeVersionId] = useState(resumeOptions[0]?.id ?? "");
  const [jobDescription, setJobDescription] = useState("");
  const [checking, setChecking] = useState(false);
  const [match, setMatch] = useState<MatchResult | null>(null);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(action, null);

  useEffect(() => {
    if (state && "success" in state) {
      setOpen(false);
      setMatch(null);
      setJobDescription("");
    }
  }, [state]);

  async function checkMatch() {
    if (!resumeVersionId || !jobDescription.trim()) {
      setMatchError("Pick a resume and paste a job description first.");
      return;
    }
    setChecking(true);
    setMatchError(null);
    try {
      const res = await fetch("/api/job-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeVersionId, jobDescription }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMatchError(data.error ?? "Couldn't compute a match score.");
        setMatch(null);
      } else {
        setMatch(data);
      }
    } catch {
      setMatchError("Something went wrong checking the match score.");
    } finally {
      setChecking(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="bg-accent-gradient text-bg px-5 py-2.5 rounded-full font-medium text-sm hover:opacity-90 transition-opacity shadow-glow"
      >
        + Log a new application
      </button>
    );
  }

  return (
    <form action={formAction} className="border border-line rounded-md bg-paperdim p-5 space-y-4 max-w-2xl">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-sm text-inkmuted mb-1">Company</span>
          <input name="company" required placeholder="Acme Corp" className="input" />
        </label>
        <label className="block">
          <span className="block text-sm text-inkmuted mb-1">Role</span>
          <input name="role" required placeholder="Frontend Engineer" className="input" />
        </label>
      </div>

      <label className="block">
        <span className="block text-sm text-inkmuted mb-1">Job posting URL (optional)</span>
        <input name="jobUrl" type="url" placeholder="https://..." className="input" />
      </label>

      {resumeOptions.length > 0 && (
        <label className="block">
          <span className="block text-sm text-inkmuted mb-1">Match against which resume?</span>
          <select
            name="resumeVersionId"
            value={resumeVersionId}
            onChange={(e) => {
              setResumeVersionId(e.target.value);
              setMatch(null);
            }}
            className="input"
          >
            {resumeOptions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="block">
        <span className="block text-sm text-inkmuted mb-1">Job description</span>
        <textarea
          name="jobDescription"
          rows={8}
          value={jobDescription}
          onChange={(e) => {
            setJobDescription(e.target.value);
            setMatch(null);
          }}
          placeholder="Paste the full job description here…"
          className="input font-mono text-xs leading-relaxed"
        />
      </label>

      {resumeOptions.length > 0 && (
        <div>
          <button
            type="button"
            onClick={checkMatch}
            disabled={checking}
            className="text-sm px-3 py-1.5 rounded-full border border-line hover:border-borderHover transition-colors disabled:opacity-50"
          >
            {checking ? "Checking…" : "Check match score"}
          </button>

          {matchError && <p className="text-del text-xs mt-2">{matchError}</p>}

          {match && (
            <div className="mt-3 border border-line rounded-md p-4 bg-surface2">
              <div className="flex items-center gap-3">
                <span className="font-display text-2xl font-semibold text-gradient">{match.score}%</span>
                <span className="text-xs text-inkmuted">keyword match against this job description</span>
              </div>
              {match.missingKeywords.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-inkmuted mb-1.5">Consider adding these terms if genuinely relevant:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.missingKeywords.slice(0, 12).map((k) => (
                      <span key={k} className="commit-tag text-xs px-2 py-0.5 rounded-full diff-del">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {state && "error" in state && (
        <p className="text-del text-sm">{state.error}</p>
      )}

      <div className="flex gap-2">
        <button
          disabled={pending}
          className="bg-accent-gradient text-bg px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save application (+5 XP)"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-inkmuted hover:text-ink px-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
