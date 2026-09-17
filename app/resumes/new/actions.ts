"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { awardXP } from "@/lib/gamification";
import { analyzeResume } from "@/lib/ai-review";
import { extractTextFromFile, guessMimeFromFilename } from "@/lib/parse-resume";
import { checkResumeLimit } from "@/lib/plans";

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED_FILE_MIMES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const MAX_TITLE_CHARS = 120;
const MAX_ROLE_CHARS = 120;
const MAX_CONTENT_CHARS = 20_000;

export type ActionResult = { error: string } | { success: true };

function validateUploadedFile(file: File): { ok: true; mime: string } | { ok: false; error: string } {
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: "File is too large — the limit is 8MB." };
  }
  const mime = file.type || guessMimeFromFilename(file.name);
  const looksLikeAllowedExtension = /\.(pdf|docx)$/i.test(file.name);
  if (!ALLOWED_FILE_MIMES.has(mime) && !looksLikeAllowedExtension) {
    return { ok: false, error: "Only PDF and DOCX files are supported." };
  }
  return { ok: true, mime };
}

export async function createResume(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();

  // Plan-based upload limit. Checked here (server-side, right before
  // creating anything) rather than only in the UI, since the UI check can
  // always be bypassed by calling the action directly.
  const limitCheck = await checkResumeLimit(prisma, user);
  if (!limitCheck.ok) return { error: limitCheck.error };

  const title = String(formData.get("title") || "").trim().slice(0, MAX_TITLE_CHARS);
  const targetRole = String(formData.get("targetRole") || "").trim().slice(0, MAX_ROLE_CHARS);
  let content = String(formData.get("content") || "").trim();
  const isPublic = formData.get("isPublic") === "on";
  const isAnonymous = formData.get("isAnonymous") === "on";

  const file = formData.get("resumeFile");
  let fileName: string | null = null;
  let fileMime: string | null = null;
  let fileData: Buffer | null = null;

  if (file instanceof File && file.size > 0) {
    const validated = validateUploadedFile(file);
    if (!validated.ok) return { error: validated.error };
    fileMime = validated.mime;
    fileData = Buffer.from(await file.arrayBuffer());
    fileName = file.name.slice(0, 255);

    if (!content) {
      content = await extractTextFromFile(fileData, fileMime, fileName);
    }
  }

  content = content.slice(0, MAX_CONTENT_CHARS);

  if (!title || !content) {
    return { error: "A title and resume content (from a file or pasted text) are required." };
  }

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
          content,
          fileName,
          fileMime,
          fileData,
          changeNote: "Initial upload",
        },
      },
    },
    include: { versions: true },
  });

  const version = resume.versions[0];
  const analysis = analyzeResume(content, targetRole);

  await prisma.score.create({
    data: {
      versionId: version.id,
      overall: analysis.overall,
      ats: analysis.ats,
      grammar: analysis.grammar,
      projects: analysis.projects,
      experience: analysis.experience,
      skills: analysis.skills,
      design: analysis.design,
      achievements: analysis.achievements,
      completeness: analysis.completeness,
      suggestions: JSON.stringify(analysis.suggestions),
    },
  });

  await prisma.resume.update({
    where: { id: resume.id },
    data: { latestScore: analysis.overall },
  });

  await awardXP(user.id, "UPLOAD_RESUME");

  redirect(`/resumes/${resume.id}`);
}
