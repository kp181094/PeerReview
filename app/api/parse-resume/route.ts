import { NextRequest, NextResponse } from "next/server";
import { extractTextFromFile, guessMimeFromFilename } from "@/lib/parse-resume";
import { getCurrentUser } from "@/lib/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  // This is the most CPU-intensive endpoint in the app (PDF/DOCX parsing)
  // and previously had no auth check at all — anyone could POST arbitrary
  // files here regardless of whether they were logged in. It's only ever
  // called from the authenticated upload flow, so require a session and
  // rate-limit per user on top of that.
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to upload a resume." }, { status: 401 });
  }

  const ip = getClientIp(req);
  const rate = await checkRateLimit(`parse-resume:${user.id}:${ip}`, { limit: 20, windowMs: 10 * 60 * 1000 });
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Too many uploads in a short time. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  if (file.size > 8 * 1024 * 1024) {
    return NextResponse.json({ error: "File is too large (max 8MB)." }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const mime = file.type || guessMimeFromFilename(file.name);
    const text = await extractTextFromFile(buffer, mime, file.name);

    if (!text) {
      return NextResponse.json(
        { error: "Couldn't find any text in that file — it may be a scanned image. Try pasting the text manually." },
        { status: 422 }
      );
    }

    return NextResponse.json({ text });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to read that file.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
