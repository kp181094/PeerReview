import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { generateInterviewQuestions } from "@/lib/interview-questions";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = await checkRateLimit(`interview-questions:${ip}`, { limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const user = await getCurrentUser();
  const { versionId } = await req.json();

  if (typeof versionId !== "string" || !versionId) {
    return NextResponse.json({ error: "versionId is required" }, { status: 400 });
  }

  const version = await prisma.resumeVersion.findUnique({
    where: { id: versionId },
    include: { resume: true },
  });

  if (!version) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!version.resume.isPublic && version.resume.ownerId !== user?.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const questions = generateInterviewQuestions(version.content);
  return NextResponse.json({ questions });
}
