"use client";

import { useState, useActionState } from "react";
import type { ActionResult } from "@/app/resumes/new/actions";

export default function NewResumeForm({
  action,
}: {
  action: (prevState: ActionResult | null, formData: FormData) => Promise<ActionResult>;
}) {
  const [content, setContent] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(action, null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setParseError(null);
    setParsing(true);
    setContent("");

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/parse-resume", { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok) {
        setParseError(data.error ?? "Couldn't read that file.");
      } else {
        setContent(data.text);
      }
    } catch {
      setParseError("Something went wrong reading that file. You can paste the text manually below instead.");
    } finally {
      setParsing(false);
    }
  }

  return (
    <form action={formAction} className="space-y-5">
      <label className="block">
        <span className="block text-sm text-inkmuted mb-1">Resume title</span>
        <input name="title" required placeholder="Frontend Developer Resume" className="input" />
      </label>

      <label className="block">
        <span className="block text-sm text-inkmuted mb-1">Target role (optional)</span>
        <input name="targetRole" placeholder="Frontend Engineer, Google" className="input" />
      </label>

      <div className="border-2 border-dashed border-line rounded-md p-6 text-center bg-paperdim">
        <label className="cursor-pointer">
          <span className="block font-medium text-sm">
            {fileName ? fileName : "Click to upload your resume"}
          </span>
          <span className="block text-xs text-inkmuted mt-1">PDF or DOCX — we'll pull the text out automatically</span>
          <input
            type="file"
            name="resumeFile"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {parsing && <p className="text-sm text-inkmuted">Reading your file…</p>}
      {parseError && <p className="text-sm text-del">{parseError}</p>}

      <label className="block">
        <span className="block text-sm text-inkmuted mb-1">
          {fileName ? "Extracted text — review and edit if anything looks off" : "Or paste your resume text directly"}
        </span>
        <textarea
          name="content"
          required
          rows={14}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={"Upload a file above, or paste your resume text here.\n\nEducation\n...\n\nExperience\n...\n\nProjects\n...\n\nSkills\n..."}
          className="input font-mono leading-relaxed"
        />
      </label>

      <div className="flex items-center gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isPublic" defaultChecked />
          Make public (eligible for showcase & community review)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isAnonymous" />
          Post anonymously
        </label>
      </div>

      {state && "error" in state && (
        <div className="border border-del/30 bg-delbg rounded-md p-3 text-sm text-del">
          {state.error}
          {state.error.includes("Upgrade") && (
            <a href="/pricing" className="block mt-1 underline font-medium">View plans →</a>
          )}
        </div>
      )}

      <button
        disabled={pending || parsing}
        className="bg-accent-gradient text-bg px-5 py-3 rounded-full font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {pending ? "Uploading…" : "Upload & run AI review"}
      </button>
    </form>
  );
}
