import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { computeJobMatch, generateTailoringSuggestions } from "@/lib/job-match";
import { extractTextFromFile, guessMimeFromFilename } from "@/lib/parse-resume";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const MAX_JD_CHARS = 15_000;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB — job postings are text, no need for the 8MB resume-file allowance

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to tailor your resume to a job." }, { status: 401 });
  }

  // Rate-limited per user — this does real work (text extraction, keyword
  // analysis) on every call, and it's exactly the kind of endpoint a
  // script could hammer if left unprotected.
  const ip = getClientIp(req);
  const rate = await checkRateLimit(`tailor:${user.id}:${ip}`, { limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const { id } = await params;
  const resume = await prisma.resume.findUnique({
    where: { id },
    include: { versions: { orderBy: { versionNumber: "desc" }, take: 1 } },
  });

  if (!resume || resume.ownerId !== user.id) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }
  const latest = resume.versions[0];
  if (!latest) {
    return NextResponse.json({ error: "This resume has no content yet." }, { status: 400 });
  }

  const formData = await req.formData();
  const pastedText = String(formData.get("jobDescription") || "").trim();
  const file = formData.get("file");

  let jobDescription = pastedText;

  if (!jobDescription && file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "File is too large — the limit is 5MB." }, { status: 400 });
    }
    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      const mime = file.type || guessMimeFromFilename(file.name);
      jobDescription = await extractTextFromFile(buffer, mime, file.name);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Couldn't read that file.";
      return NextResponse.json({ error: message }, { status: 422 });
    }
  }

  jobDescription = jobDescription.slice(0, MAX_JD_CHARS);

  if (!jobDescription.trim()) {
    return NextResponse.json({ error: "Paste a job description or upload a file first." }, { status: 400 });
  }

  const match = computeJobMatch(latest.content, jobDescription);
  const suggestions = generateTailoringSuggestions(match, latest.content);

  return NextResponse.json({ match, suggestions });
}
