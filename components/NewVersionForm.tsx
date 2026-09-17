"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/app/resumes/[id]/actions";

export default function NewVersionForm({
  action,
  currentContent,
  nextVersionNumber,
}: {
  action: (prevState: ActionResult | null, formData: FormData) => Promise<ActionResult>;
  currentContent: string;
  nextVersionNumber: number;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-2">
      <label className="block text-xs text-inkmuted">
        Upload an updated PDF/DOCX (optional — leave blank to just edit the text below)
        <input
          type="file"
          name="resumeFile"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="block w-full text-xs mt-1"
        />
      </label>
      <textarea
        name="content"
        rows={6}
        defaultValue={currentContent}
        className="input text-xs font-mono py-2"
      />
      <input
        name="changeNote"
        placeholder="What changed? e.g. Improved Projects section"
        className="input text-sm py-1.5"
      />

      {state && "error" in state && (
        <p className="text-del text-xs">{state.error}</p>
      )}
      {state && "success" in state && (
        <p className="text-add text-xs">Version pushed successfully.</p>
      )}

      <button
        disabled={pending}
        className="bg-accent-gradient text-bg px-3 py-1.5 rounded-full text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {pending ? "Committing…" : `Commit v${nextVersionNumber} (+10 XP)`}
      </button>
    </form>
  );
}
