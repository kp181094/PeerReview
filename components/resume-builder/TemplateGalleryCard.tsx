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
    <div className="border border-line rounded-lg bg-surface overflow-hidden flex flex-col">
      <div className="h-72 bg-surface2 border-b border-line relative">
        <LivePreview templateId={templateId} data={SAMPLE_RESUME_DATA} />
        {locked && (
          <div className="absolute inset-0 bg-bg/70 backdrop-blur-sm flex items-center justify-center">
            <span className="commit-tag text-xs px-3 py-1.5 rounded-full bg-gold/10 text-gold border border-gold/30">
              Upgrade to unlock
            </span>
          </div>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-display font-semibold">{name}</h3>
        <p className="text-xs text-inkmuted mt-1">{description}</p>
        <p className="text-xs text-textFaint mt-1 mb-4">Best for: {bestFor}</p>
        {locked ? (
          <Link
            href="/pricing"
            className="mt-auto text-center text-sm px-4 py-2 rounded-full border border-gold/30 text-gold hover:bg-gold/10 transition-colors"
          >
            View plans
          </Link>
        ) : (
          <Link
            href={`/resumes/build?template=${templateId}&sample=1`}
            className="mt-auto text-center bg-accent-gradient text-bg text-sm px-4 py-2 rounded-full font-medium hover:opacity-90 transition-opacity"
          >
            Use this template
          </Link>
        )}
      </div>
    </div>
  );
}
