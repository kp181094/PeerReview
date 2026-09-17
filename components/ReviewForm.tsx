"use client";

import { useState, useActionState } from "react";
import { StarInput } from "./StarRating";
import type { ActionResult } from "@/app/resumes/[id]/actions";

const CATEGORIES = [
  ["overall", "Overall"],
  ["ats", "ATS"],
  ["design", "Design"],
  ["projects", "Projects"],
  ["experience", "Experience"],
  ["skills", "Skills"],
  ["grammar", "Grammar"],
  ["achievements", "Achievements"],
] as const;

export default function ReviewForm({
  action,
}: {
  action: (prevState: ActionResult | null, formData: FormData) => Promise<ActionResult>;
}) {
  const [ratings, setRatings] = useState<Record<string, number>>({
    overall: 4, ats: 4, design: 4, projects: 4, experience: 4, skills: 4, grammar: 4, achievements: 4,
  });
  const [state, formAction, pending] = useActionState(action, null);
  const submitted = state && "success" in state;

  if (submitted) {
    return (
      <div className="border border-line rounded-md p-5 bg-paperdim text-center">
        <p className="text-sm text-add font-medium">Review submitted — thanks for the feedback.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="border border-line rounded-md p-5 bg-paperdim">
      <h3 className="font-display font-semibold mb-3">Leave a review</h3>

      <div className="divide-y divide-line/60">
        {CATEGORIES.map(([key, label]) => (
          <div key={key}>
            <input type="hidden" name={key} value={ratings[key]} />
            <StarInput
              label={label}
              value={ratings[key]}
              onChange={(v) => setRatings((r) => ({ ...r, [key]: v }))}
            />
          </div>
        ))}
      </div>

      <label className="block mt-3">
        <span className="block text-sm text-inkmuted mb-1">Written feedback</span>
        <textarea
          name="summary"
          required
          rows={3}
          placeholder="What stands out? What would you change first?"
          className="input"
        />
      </label>

      {state && "error" in state && (
        <p className="text-del text-sm mt-2">{state.error}</p>
      )}

      <button
        disabled={pending}
        className="mt-3 bg-accent-gradient text-bg px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {pending ? "Submitting…" : "Submit review (+25 XP)"}
      </button>
    </form>
  );
}
