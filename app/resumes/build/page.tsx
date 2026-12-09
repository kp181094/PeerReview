import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getEffectivePlanTier, getPlanConfig } from "@/lib/plans";
import { getTemplate, isTemplateUnlocked } from "@/lib/resume-builder/templates";
import { emptyResumeData, SAMPLE_RESUME_DATA, type ResumeData } from "@/lib/resume-builder/types";
import { saveBuiltResume } from "./actions";
import BuilderApp from "@/components/resume-builder/BuilderApp";
import BackButton from "@/components/BackButton";
import Link from "next/link";

export default async function BuildResumePage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string; resumeId?: string; sample?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?from=/templates");

  const { template: templateId, resumeId, sample } = await searchParams;
  const template = templateId ? getTemplate(templateId) : undefined;
  if (!template) redirect("/templates");

  const tier = getEffectivePlanTier(user);
  const plan = getPlanConfig(tier);
  if (!isTemplateUnlocked(template.id, plan.templateAccess)) {
    redirect(`/templates?locked=${template.id}`);
  }

  let initialData: ResumeData = sample === "1" ? SAMPLE_RESUME_DATA : emptyResumeData();
  let initialTitle = "";
  let initialTargetRole = "";

  if (resumeId) {
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
      include: { versions: { orderBy: { versionNumber: "desc" }, take: 1 } },
    });
    if (!resume || resume.ownerId !== user.id) notFound();

    const latest = resume.versions[0];
    if (!latest?.builderData) notFound(); // not a builder-created resume, nothing to edit here

    initialData = JSON.parse(latest.builderData);
    initialTitle = resume.title;
    initialTargetRole = resume.targetRole ?? "";
  }

  return (
    <div className="max-w-7xl mx-auto px-5 py-6">
      <div className="mb-3">
        <BackButton fallbackHref="/templates" />
      </div>
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <h1 className="text-display-sm">{template.name} template</h1>
        <Link href="/templates" className="text-sm text-inkmuted hover:text-ink transition-colors">
          Choose a different template
        </Link>
      </div>

      <BuilderApp
        templateId={template.id}
        initialData={initialData}
        initialTitle={initialTitle}
        initialTargetRole={initialTargetRole}
        resumeId={resumeId ?? null}
        action={saveBuiltResume}
      />
    </div>
  );
}
