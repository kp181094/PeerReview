"use client";

import { useState, useActionState, useEffect } from "react";
import type { ActionResult } from "@/app/resumes/[id]/actions";

export default function CommentForm({
  action,
}: {
  action: (prevState: ActionResult | null, formData: FormData) => Promise<ActionResult>;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(action, null);

  useEffect(() => {
    if (state && "success" in state) setOpen(false);
  }, [state]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-xs text-accent-light hover:underline commit-tag"
      >
        + add inline comment
      </button>
    );
  }

  return (
    <form action={formAction} className="mt-2 border border-line rounded p-3 bg-paperdim space-y-2">
      <label className="block">
        <span className="block text-xs text-inkmuted mb-1">Quote the line you&apos;re commenting on</span>
        <input
          name="highlight"
          placeholder={'e.g. "Worked on the checkout page."'}
          className="input text-sm py-1.5"
        />
      </label>
      <label className="block">
        <span className="block text-xs text-inkmuted mb-1">Your comment</span>
        <textarea
          name="content"
          required
          rows={2}
          placeholder="What AI model? Mention the impact and technologies used."
          className="input text-sm py-1.5"
        />
      </label>

      {state && "error" in state && (
        <p className="text-del text-xs">{state.error}</p>
      )}

      <div className="flex gap-2">
        <button
          disabled={pending}
          className="bg-accent-gradient text-bg px-3 py-1.5 rounded-full text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {pending ? "Posting…" : "Comment (+8 XP)"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-inkmuted hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
