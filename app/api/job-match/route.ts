import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { computeJobMatch } from "@/lib/job-match";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to check your match score." }, { status: 401 });
  }

  const ip = getClientIp(req);
  const rate = await checkRateLimit(`job-match:${user.id}:${ip}`, { limit: 30, windowMs: 10 * 60 * 1000 });
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const body = await req.json();
  const resumeVersionId = String(body.resumeVersionId || "");
  const jobDescription = String(body.jobDescription || "").slice(0, 15_000);

  if (!resumeVersionId || !jobDescription.trim()) {
    return NextResponse.json({ error: "Pick a resume and paste a job description." }, { status: 400 });
  }

  const version = await prisma.resumeVersion.findUnique({
    where: { id: resumeVersionId },
    include: { resume: true },
  });

  if (!version || version.resume.ownerId !== user.id) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  const result = computeJobMatch(version.content, jobDescription);
  return NextResponse.json(result);
}
