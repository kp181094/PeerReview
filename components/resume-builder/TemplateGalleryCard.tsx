"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { SAMPLE_RESUME_DATA } from "@/lib/resume-builder/types";

const LivePreview = dynamic(() => import("./LivePreview"), {
  ssr: false,
  loading: () => <div className="h-full flex items-center justify-center text-xs text-inkmuted">Loading…</div>,
});

export default function TemplateGalleryCard({
  templateId,
  name,
  description,
  bestFor,
  locked,
}: {
  templateId: string;
  name: string;
  description: string;
  bestFor: string;
  locked: boolean;
}) {
  return (
    <div className="panel overflow-hidden flex flex-col group">
      <div className="h-72 bg-surface2 shadow-[inset_0_-1px_0_0_rgba(255,255,255,0.06)] relative">
        <LivePreview templateId={templateId} data={SAMPLE_RESUME_DATA} />
        {locked && (
          <div className="absolute inset-0 bg-bg/70 backdrop-blur-sm flex items-center justify-center">
            <span className="badge badge-gold h-7 px-3">Upgrade to unlock</span>
          </div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-title">{name}</h3>
        <p className="text-body-sm text-textMuted mt-1.5">{description}</p>
        <p className="text-caption text-textFaint mt-2 mb-5">Best for: {bestFor}</p>
        {locked ? (
          <Link
            href="/pricing"
            className="btn btn-secondary btn-sm mt-auto text-gold"
          >
            View plans
          </Link>
        ) : (
          <Link
            href={`/resumes/build?template=${templateId}&sample=1`}
            className="btn btn-secondary btn-sm mt-auto"
          >
            Use this template
          </Link>
        )}
      </div>
    </div>
  );
}
