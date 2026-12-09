"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { awardXP } from "@/lib/gamification";
import { analyzeResume } from "@/lib/ai-review";
import { checkResumeLimit, getEffectivePlanTier, getPlanConfig } from "@/lib/plans";
import { isTemplateUnlocked, getTemplate } from "@/lib/resume-builder/templates";
import { renderResumeToPdf } from "@/lib/resume-builder/render-pdf";
import { resumeDataToPlainText } from "@/lib/resume-builder/to-plain-text";
import type { ResumeData } from "@/lib/resume-builder/types";

export type ActionResult = { error: string } | { success: true; resumeId: string };

const MAX_TITLE_CHARS = 120;

function sanitizeResumeData(raw: unknown): ResumeData | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Partial<ResumeData>;
  if (!d.fullName || typeof d.fullName !== "string") return null;

  const clampArr = <T,>(arr: unknown, max: number): T[] =>
    Array.isArray(arr) ? (arr.slice(0, max) as T[]) : [];

  const clampStr = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

  return {
    fullName: clampStr(d.fullName, 100),
    title: clampStr(d.title, 100),
    email: clampStr(d.email, 100),
    phone: clampStr(d.phone, 40),
    location: clampStr(d.location, 100),
    linkedin: clampStr(d.linkedin, 150),
    github: clampStr(d.github, 150),
    website: clampStr(d.website, 150),
    summary: clampStr(d.summary, 1000),
    skills: clampStr(d.skills, 500),
    experience: clampArr<ResumeData["experience"][number]>(d.experience, 15).map((e) => ({
      id: clampStr(e.id, 40) || "x",
      company: clampStr(e.company, 100),
      role: clampStr(e.role, 100),
      location: clampStr(e.location, 100),
      startDate: clampStr(e.startDate, 40),
      endDate: clampStr(e.endDate, 40),
      bullets: clampArr<string>(e.bullets, 10).map((b) => clampStr(b, 300)),
    })),
    education: clampArr<ResumeData["education"][number]>(d.education, 10).map((e) => ({
      id: clampStr(e.id, 40) || "x",
      school: clampStr(e.school, 150),
      degree: clampStr(e.degree, 150),
      location: clampStr(e.location, 100),
      startDate: clampStr(e.startDate, 40),
      endDate: clampStr(e.endDate, 40),
      details: clampStr(e.details, 300),
    })),
    projects: clampArr<ResumeData["projects"][number]>(d.projects, 10).map((p) => ({
      id: clampStr(p.id, 40) || "x",
      name: clampStr(p.name, 100),
      link: clampStr(p.link, 150),
      description: clampStr(p.description, 300),
      date: clampStr(p.date, 40),
      bullets: clampArr<string>(p.bullets, 10).map((b) => clampStr(b, 300)),
    })),
  };
}

export async function saveBuiltResume(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();

  const templateId = String(formData.get("templateId") || "");
  const template = getTemplate(templateId);
  if (!template) return { error: "Unknown template." };

  const tier = getEffectivePlanTier(user);
  const plan = getPlanConfig(tier);
  if (!isTemplateUnlocked(templateId, plan.templateAccess)) {
    return { error: `The ${template.name} template isn't available on the ${plan.name} plan. Upgrade on the Pricing page to unlock it.` };
  }

  let parsedData: unknown;
  try {
    parsedData = JSON.parse(String(formData.get("resumeData") || "{}"));
  } catch {
    return { error: "Something went wrong reading your resume data." };
  }
  const data = sanitizeResumeData(parsedData);
  if (!data || !data.fullName.trim()) {
    return { error: "Your name is required." };
  }

  const title = String(formData.get("title") || "").trim().slice(0, MAX_TITLE_CHARS) || `${data.fullName}'s Resume`;
  const targetRole = String(formData.get("targetRole") || "").trim().slice(0, 120);
  const isPublic = formData.get("isPublic") === "on";
  const isAnonymous = formData.get("isAnonymous") === "on";
  const existingResumeId = String(formData.get("resumeId") || "").trim() || null;

  let pdfBuffer: Buffer;
  try {
    pdfBuffer = await renderResumeToPdf(templateId, data);
  } catch (err) {
    console.error("PDF render failed:", err);
    return { error: "Couldn't generate the PDF — please try again." };
  }

  const plainText = resumeDataToPlainText(data);
  const analysis = analyzeResume(plainText, targetRole);
  const builderDataJson = JSON.stringify(data);

  // Re-editing an existing template-built resume adds a new version to it
  // instead of counting against the plan's resume-count limit again.
  if (existingResumeId) {
    const existing = await prisma.resume.findUnique({
      where: { id: existingResumeId },
      include: { versions: { orderBy: { versionNumber: "desc" }, take: 1 } },
    });
    if (!existing || existing.ownerId !== user.id) {
      return { error: "Resume not found." };
    }

    const nextNumber = (existing.versions[0]?.versionNumber ?? 0) + 1;
    const version = await prisma.resumeVersion.create({
      data: {
        resumeId: existing.id,
        versionNumber: nextNumber,
        content: plainText,
        fileName: `${title}.pdf`,
        fileMime: "application/pdf",
        fileData: pdfBuffer,
        templateId,
        builderData: builderDataJson,
        changeNote: "Edited in template builder",
      },
    });

    // Same storage optimization as the file-upload path (see the comment
    // in app/resumes/[id]/actions.ts#addVersion): only the latest version
    // is ever read for its file bytes or, in this builder-specific case,
    // its structured builderData JSON (re-opening the builder to keep
    // editing always loads from the newest version only — see
    // app/resumes/build/page.tsx). Both are safe to clear from everything
    // older than the version just created.
    await prisma.resumeVersion.updateMany({
      where: { resumeId: existing.id, id: { not: version.id } },
      data: { fileData: null, builderData: null },
    });

    await prisma.score.create({
      data: {
        versionId: version.id,
        overall: analysis.overall, ats: analysis.ats, grammar: analysis.grammar,
        projects: analysis.projects, experience: analysis.experience, skills: analysis.skills,
        design: analysis.design, achievements: analysis.achievements, completeness: analysis.completeness,
        suggestions: JSON.stringify(analysis.suggestions),
      },
    });
    await prisma.resume.update({ where: { id: existing.id }, data: { latestScore: analysis.overall, title, targetRole: targetRole || null } });
    await awardXP(user.id, "NEW_VERSION");
    redirect(`/resumes/${existing.id}`);
  }

  const limitCheck = await checkResumeLimit(prisma, user);
  if (!limitCheck.ok) return { error: limitCheck.error };

  const resume = await prisma.resume.create({
    data: {
      title,
      targetRole: targetRole || null,
      isPublic,
      isAnonymous,
      ownerId: user.id,
      versions: {
        create: {
          versionNumber: 1,
          content: plainText,
          fileName: `${title}.pdf`,
          fileMime: "application/pdf",
          fileData: pdfBuffer,
          templateId,
          builderData: builderDataJson,
          changeNote: "Created with template builder",
        },
      },
    },
    include: { versions: true },
  });

  await prisma.score.create({
    data: {
      versionId: resume.versions[0].id,
      overall: analysis.overall, ats: analysis.ats, grammar: analysis.grammar,
      projects: analysis.projects, experience: analysis.experience, skills: analysis.skills,
      design: analysis.design, achievements: analysis.achievements, completeness: analysis.completeness,
      suggestions: JSON.stringify(analysis.suggestions),
    },
  });
  await prisma.resume.update({ where: { id: resume.id }, data: { latestScore: analysis.overall } });
  await awardXP(user.id, "UPLOAD_RESUME");

  redirect(`/resumes/${resume.id}`);
}
