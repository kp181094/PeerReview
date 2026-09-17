"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { awardXP } from "@/lib/gamification";
import { computeJobMatch } from "@/lib/job-match";
import type { ApplicationStatus } from "@prisma/client";

const MAX_TEXT = 200;
const MAX_JD_CHARS = 15_000;
const MAX_NOTES_CHARS = 3_000;
const VALID_STATUSES: ApplicationStatus[] = ["SAVED", "APPLIED", "INTERVIEWING", "OFFER", "REJECTED"];

export type ActionResult = { error: string } | { success: true };

export async function createApplication(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser();

  const company = String(formData.get("company") || "").trim().slice(0, MAX_TEXT);
  const role = String(formData.get("role") || "").trim().slice(0, MAX_TEXT);
  const jobUrlRaw = String(formData.get("jobUrl") || "").trim().slice(0, 500);
  const jobDescription = String(formData.get("jobDescription") || "").trim().slice(0, MAX_JD_CHARS);
  const resumeVersionId = String(formData.get("resumeVersionId") || "").trim();

  if (!company || !role) {
    return { error: "Company and role are required." };
  }

  let jobUrl: string | null = null;
  if (jobUrlRaw) {
    try {
      const parsed = new URL(jobUrlRaw);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        jobUrl = parsed.toString();
      }
    } catch {
      // silently ignore an invalid URL rather than failing the whole submission
    }
  }

  let matchScore: number | null = null;
  let matchedKeywords: string | null = null;
  let missingKeywords: string | null = null;
  let resumeSnapshot: string | null = null;

  if (jobDescription && resumeVersionId) {
    const version = await prisma.resumeVersion.findUnique({
      where: { id: resumeVersionId },
      include: { resume: true },
    });
    // Only use the resume for matching if the current user actually owns it.
    if (version && version.resume.ownerId === user.id) {
      const result = computeJobMatch(version.content, jobDescription);
      matchScore = result.score;
      matchedKeywords = JSON.stringify(result.matchedKeywords);
      missingKeywords = JSON.stringify(result.missingKeywords);
      resumeSnapshot = version.content.slice(0, 20_000);
    }
  }

  await prisma.jobApplication.create({
    data: {
      userId: user.id,
      company,
      role,
      jobUrl,
      jobDescription,
      status: "SAVED",
      matchScore,
      matchedKeywords,
      missingKeywords,
      resumeSnapshot,
    },
  });

  await awardXP(user.id, "APPLICATION_LOGGED");
  revalidatePath("/applications");
  return { success: true };
}

export async function updateApplicationStatus(applicationId: string, status: string) {
  const user = await requireUser();

  if (!VALID_STATUSES.includes(status as ApplicationStatus)) {
    throw new Error("Invalid status.");
  }

  const application = await prisma.jobApplication.findUnique({ where: { id: applicationId } });
  if (!application || application.userId !== user.id) {
    throw new Error("Application not found.");
  }

  await prisma.jobApplication.update({
    where: { id: applicationId },
    data: { status: status as ApplicationStatus },
  });

  if (status === "OFFER" && application.status !== "OFFER") {
    await awardXP(user.id, "APPLICATION_OFFER");
  }

  revalidatePath("/applications");
}

export async function updateApplicationNotes(applicationId: string, formData: FormData) {
  const user = await requireUser();

  const application = await prisma.jobApplication.findUnique({ where: { id: applicationId } });
  if (!application || application.userId !== user.id) {
    throw new Error("Application not found.");
  }

  const notes = String(formData.get("notes") || "").trim().slice(0, MAX_NOTES_CHARS);

  await prisma.jobApplication.update({
    where: { id: applicationId },
    data: { notes },
  });

  revalidatePath("/applications");
}

export async function deleteApplication(applicationId: string) {
  const user = await requireUser();

  const application = await prisma.jobApplication.findUnique({ where: { id: applicationId } });
  if (!application || application.userId !== user.id) {
    throw new Error("Application not found.");
  }

  await prisma.jobApplication.delete({ where: { id: applicationId } });
  revalidatePath("/applications");
}
