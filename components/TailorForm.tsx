"use client";

import { useState } from "react";
import Link from "next/link";

interface TailorResult {
  match: { score: number; matchedKeywords: string[]; missingKeywords: string[] };
  suggestions: { skillsToConsider: string[]; phrasesToWeaveIn: string[]; notes: string[] };
}

function scoreColor(score: number) {
  if (score >= 70) return "text-add";
  if (score >= 40) return "text-gold";
  return "text-del";
}

export default function TailorForm({ resumeId }: { resumeId: string }) {
  const [jobDescription, setJobDescription] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TailorResult | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setFileName(f.name);
    setJobDescription(""); // file and pasted text are mutually exclusive
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!jobDescription.trim() && !file) {
      setError("Paste a job description or upload a file first.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    const fd = new FormData();
    if (file) fd.append("file", file);
    else fd.append("jobDescription", jobDescription);

    try {
      const res = await fetch(`/api/resumes/${resumeId}/tailor`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Something went wrong checking this job description.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border-2 border-dashed border-line rounded-md p-4 text-center bg-paperdim">
          <label className="cursor-pointer">
            <span className="block text-sm font-medium">
              {fileName ? fileName : "Upload the job posting (PDF, DOCX, or TXT)"}
            </span>
            <span className="block text-xs text-inkmuted mt-1">or paste it below instead</span>
            <input
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <textarea
          value={jobDescription}
          onChange={(e) => {
            setJobDescription(e.target.value);
            setFile(null);
            setFileName(null);
          }}
          rows={10}
          placeholder="Paste the full job description here…"
          className="input font-mono text-xs leading-relaxed"
        />

        {error && <p className="text-del text-sm">{error}</p>}

        <button
          disabled={loading}
          className="bg-accent-gradient text-bg px-5 py-2.5 rounded-full font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "Checking…" : "Check against this resume"}
        </button>
      </form>

      {result && (
        <div className="border border-line rounded-md p-6 bg-surface space-y-6">
          <div className="flex items-center gap-4">
            <span className={`font-display text-4xl font-semibold ${scoreColor(result.match.score)}`}>
              {result.match.score}%
            </span>
            <p className="text-sm text-inkmuted">
              of the terms this posting repeats most already show up somewhere in your resume.
            </p>
          </div>

          <div className="space-y-2">
            {result.suggestions.notes.map((note, i) => (
              <p key={i} className="text-sm text-inkmuted leading-relaxed">{note}</p>
            ))}
          </div>

          {result.suggestions.skillsToConsider.length > 0 && (
            <div>
              <h3 className="font-display font-semibold text-sm mb-2">Consider adding to your Skills line</h3>
              <div className="flex flex-wrap gap-1.5">
                {result.suggestions.skillsToConsider.map((k) => (
                  <span key={k} className="commit-tag text-xs px-2.5 py-1 rounded-full diff-del">{k}</span>
                ))}
              </div>
            </div>
          )}

          {result.suggestions.phrasesToWeaveIn.length > 0 && (
            <div>
              <h3 className="font-display font-semibold text-sm mb-2">Consider working into a bullet point</h3>
              <div className="flex flex-wrap gap-1.5">
                {result.suggestions.phrasesToWeaveIn.map((k) => (
                  <span key={k} className="commit-tag text-xs px-2.5 py-1 rounded-full diff-del">{k}</span>
                ))}
              </div>
            </div>
          )}

          {result.match.matchedKeywords.length > 0 && (
            <div>
              <h3 className="font-display font-semibold text-sm mb-2">Already covered</h3>
              <div className="flex flex-wrap gap-1.5">
                {result.match.matchedKeywords.slice(0, 15).map((k) => (
                  <span key={k} className="commit-tag text-xs px-2.5 py-1 rounded-full diff-add">{k}</span>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-textFaint border-t border-line pt-4">
            Want to keep track of this application once you apply?{" "}
            <Link href="/applications" className="text-accent-light hover:underline">Log it in your job tracker →</Link>
          </p>
        </div>
      )}
    </div>
  );
}
