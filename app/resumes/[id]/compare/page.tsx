import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { wordDiff } from "@/lib/diff";
import VersionSelect from "@/components/VersionSelect";
import BackButton from "@/components/BackButton";

export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const { id } = await params;
  const { from, to } = await searchParams;
  const user = await getCurrentUser();

  const resume = await prisma.resume.findUnique({
    where: { id },
    include: { versions: { orderBy: { versionNumber: "asc" } } },
  });
  if (!resume) notFound();
  if (!resume.isPublic && resume.ownerId !== user?.id) notFound();
  if (resume.versions.length < 2) notFound();

  const fromVersion =
    resume.versions.find((v) => v.id === from) ?? resume.versions[resume.versions.length - 2];
  const toVersion = resume.versions.find((v) => v.id === to) ?? resume.versions[resume.versions.length - 1];

  const diff = wordDiff(fromVersion.content, toVersion.content);

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <div className="mb-4">
        <BackButton fallbackHref={`/resumes/${resume.id}`} label="Back to resume" />
      </div>
      <h1 className="font-display text-2xl font-semibold mb-1">{resume.title} — version diff</h1>

      <div className="flex items-center gap-3 mt-4 mb-6">
        <VersionSelect resume={resume} field="from" selected={fromVersion.id} />
        <span className="text-inkmuted">→</span>
        <VersionSelect resume={resume} field="to" selected={toVersion.id} />
      </div>

      <div className="border border-line rounded-md bg-paperdim p-5 font-mono text-sm leading-7 whitespace-pre-wrap">
        {diff.map((op, i) =>
          op.type === "equal" ? (
            <span key={i}>{op.text}</span>
          ) : (
            <span key={i} className={op.type === "add" ? "diff-add" : "diff-del"}>
              {op.text}
            </span>
          )
        )}
      </div>
    </div>
  );
}
