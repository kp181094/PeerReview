"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { awardXP } from "@/lib/gamification";
import { analyzeResume } from "@/lib/ai-review";
import { extractTextFromFile, guessMimeFromFilename } from "@/lib/parse-resume";

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED_FILE_MIMES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const MAX_CONTENT_CHARS = 20_000;
const MAX_SUMMARY_CHARS = 2_000;
const MAX_COMMENT_CHARS = 1_000;
const MAX_HIGHLIGHT_CHARS = 300;
const MAX_CHANGE_NOTE_CHARS = 200;

/**
 * Shared shape for every action below. Next.js redacts thrown Error
 * messages in production for anything crossing the server/client boundary
 * (a reasonable default so internal errors don't leak stack traces) — which
 * means a plain `throw new Error("You can't review your own resume")` would
 * show the user a generic, unhelpful "something went wrong" instead of the
 * actual validation message. Returning a typed result instead means the
 * calling component decides how to display it, and real validation
 * feedback actually reaches the person using the form.
 *
 * Genuinely unexpected failures (a database connection dropping, etc.)
 * still throw past this and are caught by error.tsx — that's the right
 * tool for errors nobody could have predicted or acted on.
 */
export type ActionResult = { error: string } | { success: true };

function clampRating(formData: FormData, key: string): number {
  const n = Number(formData.get(key) || 0);
  if (!Number.isFinite(n)) return 1;
  return Math.min(5, Math.max(1, Math.round(n)));
}

async function getVersionWithResume(versionId: string, resumeId: string) {
  const version = await prisma.resumeVersion.findUnique({
    where: { id: versionId },
    include: { resume: true },
  });
  if (!version || version.resumeId !== resumeId) return null;
  return version;
}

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

export async function submitReview(
  versionId: string,
  resumeId: string,
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();
  if (!user.emailVerified) {
    return { error: "Verify your email before writing reviews — check the banner at the top of the page to resend it." };
  }
  const version = await getVersionWithResume(versionId, resumeId);
  if (!version) return { error: "That resume version could not be found." };

  if (!version.resume.isPublic && version.resume.ownerId !== user.id) {
    return { error: "You don't have access to this resume." };
  }
  if (version.resume.ownerId === user.id) {
    return { error: "You can't review your own resume." };
  }

  const summary = String(formData.get("summary") || "").trim().slice(0, MAX_SUMMARY_CHARS);
  if (!summary) return { error: "Written feedback is required." };

  await prisma.review.create({
    data: {
      versionId,
      reviewerId: user.id,
      overall: clampRating(formData, "overall"),
      ats: clampRating(formData, "ats"),
      design: clampRating(formData, "design"),
      projects: clampRating(formData, "projects"),
      experience: clampRating(formData, "experience"),
      skills: clampRating(formData, "skills"),
      grammar: clampRating(formData, "grammar"),
      achievements: clampRating(formData, "achievements"),
      summary,
    },
  });

  await awardXP(user.id, "WRITE_REVIEW");
  revalidatePath(`/resumes/${resumeId}`);
  return { success: true };
}

export async function submitComment(
  versionId: string,
  resumeId: string,
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();
  if (!user.emailVerified) {
    return { error: "Verify your email before commenting — check the banner at the top of the page to resend it." };
  }
  const version = await getVersionWithResume(versionId, resumeId);
  if (!version) return { error: "That resume version could not be found." };

  if (!version.resume.isPublic && version.resume.ownerId !== user.id) {
    return { error: "You don't have access to this resume." };
  }

  const highlight = String(formData.get("highlight") || "").trim().slice(0, MAX_HIGHLIGHT_CHARS);
  const content = String(formData.get("content") || "").trim().slice(0, MAX_COMMENT_CHARS);
  if (!content) return { error: "Comment content is required." };

  await prisma.comment.create({
    data: { versionId, authorId: user.id, highlight, content },
  });

  await awardXP(user.id, "WRITE_COMMENT");
  revalidatePath(`/resumes/${resumeId}`);
  return { success: true };
}

export async function markReviewHelpful(reviewId: string, resumeId: string): Promise<ActionResult> {
  const user = await requireUser();

  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: { version: true },
  });
  if (!review || review.version.resumeId !== resumeId) {
    return { error: "That review could not be found." };
  }
  if (review.reviewerId === user.id) {
    return { error: "You can't mark your own review as helpful." };
  }

  const existing = await prisma.helpfulVote.findUnique({
    where: { reviewId_userId: { reviewId, userId: user.id } },
  });
  if (existing) return { success: true }; // already voted — treat as success, not an error

  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: {
      helpfulCount: { increment: 1 },
      votes: { create: { userId: user.id } },
    },
  });

  await awardXP(updated.reviewerId, "REVIEW_MARKED_HELPFUL");
  revalidatePath(`/resumes/${resumeId}`);
  return { success: true };
}

export async function addVersion(
  resumeId: string,
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();

  const resume = await prisma.resume.findUnique({
    where: { id: resumeId },
    include: { versions: { orderBy: { versionNumber: "desc" }, take: 1 } },
  });
  if (!resume || resume.ownerId !== user.id) {
    return { error: "Not authorized to update this resume." };
  }

  let content = String(formData.get("content") || "").trim();
  const changeNote = String(formData.get("changeNote") || "").trim().slice(0, MAX_CHANGE_NOTE_CHARS);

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
  if (!content) return { error: "Resume content is required." };

  const nextNumber = (resume.versions[0]?.versionNumber ?? 0) + 1;

  const version = await prisma.resumeVersion.create({
    data: {
      resumeId,
      versionNumber: nextNumber,
      content,
      fileName,
      fileMime,
      fileData,
      changeNote: changeNote || `Version ${nextNumber}`,
    },
  });

  // Storage optimization: only the current/latest version ever needs its
  // original file bytes (for the inline viewer and download link) — older
  // versions only need their plain-text `content` for diffing and their
  // Score, both of which are tiny by comparison. Binary PDF/DOCX blobs are
  // by far the largest thing stored per resume, so clearing them from
  // every version except the newest keeps storage bounded to roughly "one
  // file per resume" instead of growing with every edit. fileName/fileMime
  // are left in place as a harmless historical record of what the version
  // originally was; only the actual bytes are cleared.
  await prisma.resumeVersion.updateMany({
    where: { resumeId, id: { not: version.id }, fileData: { not: null } },
    data: { fileData: null },
  });

  const analysis = analyzeResume(content, resume.targetRole ?? undefined);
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
    where: { id: resumeId },
    data: { latestScore: analysis.overall },
  });

  await awardXP(user.id, "NEW_VERSION");
  revalidatePath(`/resumes/${resumeId}`);
  return { success: true };
}

/**
 * Form-action wrapper for `markReviewHelpful`.
 *
 * A `<form action>` handler must resolve to void, while `markReviewHelpful`
 * returns an ActionResult so callers that can render an error (the client
 * forms) still get one. On the resume page the vote is fire-and-forget: the
 * only failure modes are a stale review id or a self-vote, both of which the
 * revalidated page already reflects by leaving the count unchanged.
 */
export async function markReviewHelpfulAction(reviewId: string, resumeId: string): Promise<void> {
  await markReviewHelpful(reviewId, resumeId);
}
