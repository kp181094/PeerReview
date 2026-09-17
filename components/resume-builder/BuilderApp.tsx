"use client";

import { useState, useEffect, useActionState } from "react";
import dynamic from "next/dynamic";
import BuilderForm from "./BuilderForm";
import type { ResumeData } from "@/lib/resume-builder/types";
import type { ActionResult } from "@/app/resumes/build/actions";

// PDFViewer relies on browser-only APIs (it renders via an internal
// canvas/iframe pipeline) — it can't run during server-side rendering, so
// it's dynamically imported with ssr disabled rather than imported at the
// top of the file like everything else.
const LivePreview = dynamic(() => import("./LivePreview"), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center text-sm text-inkmuted">Loading preview…</div>
  ),
});

export default function BuilderApp({
  templateId,
  initialData,
  initialTitle,
  initialTargetRole,
  resumeId,
  action,
}: {
  templateId: string;
  initialData: ResumeData;
  initialTitle: string;
  initialTargetRole: string;
  resumeId: string | null;
  action: (prevState: ActionResult | null, formData: FormData) => Promise<ActionResult>;
}) {
  const [data, setData] = useState<ResumeData>(initialData);
  const [title, setTitle] = useState(initialTitle);
  const [targetRole, setTargetRole] = useState(initialTargetRole);
  const [debouncedData, setDebouncedData] = useState(data);
  const [state, formAction, pending] = useActionState(action, null);

  // Debounce the data feeding the live preview — regenerating a PDF on
  // every single keystroke would feel janky and does real, avoidable work.
  // 500ms lands close to how Overleaf's own auto-compile delay feels: not
  // instant, but no need to click a button either.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedData(data), 500);
    return () => clearTimeout(t);
  }, [data]);

  return (
    <div className="grid lg:grid-cols-2 gap-6 lg:h-[calc(100vh-160px)] lg:min-h-[600px]">
      <div className="lg:overflow-y-auto lg:pr-2">
        <form action={formAction} className="space-y-6">
          <input type="hidden" name="templateId" value={templateId} />
          <input type="hidden" name="resumeData" value={JSON.stringify(data)} />
          {resumeId && <input type="hidden" name="resumeId" value={resumeId} />}

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs text-inkmuted mb-1">Resume title (for your dashboard)</span>
              <input
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Frontend Engineer Resume"
                className="input"
              />
            </label>
            <label className="block">
              <span className="block text-xs text-inkmuted mb-1">Target role (optional)</span>
              <input
                name="targetRole"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Frontend Engineer, Google"
                className="input"
              />
            </label>
          </div>

          <BuilderForm data={data} onChange={setData} />

          <div className="flex items-center gap-6 text-sm border-t border-line pt-4">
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

          <p className="lg:hidden text-xs text-textFaint text-center">
            Live preview is available on larger screens — save to see and download the generated PDF here.
          </p>

          <button
            disabled={pending}
            className="bg-accent-gradient text-bg px-5 py-3 rounded-full font-medium hover:opacity-90 transition-opacity disabled:opacity-50 sticky bottom-0"
          >
            {pending ? "Saving…" : resumeId ? "Save changes" : "Save & generate PDF"}
          </button>
        </form>
      </div>

      <div className="border border-line rounded-md bg-surface2 overflow-hidden hidden lg:block">
        <LivePreview templateId={templateId} data={debouncedData} />
      </div>
    </div>
  );
}
