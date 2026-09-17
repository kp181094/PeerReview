import { NextRequest, NextResponse } from "next/server";
import { aiRewriteBullet } from "@/lib/ai-review";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  // This widget is intentionally open to logged-out visitors browsing a
  // public resume, so there's no user to key a rate limit on — IP is the
  // best available signal.
  const ip = getClientIp(req);
  const rate = await checkRateLimit(`ai-rewrite:${ip}`, { limit: 30, windowMs: 10 * 60 * 1000 });
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const { text } = await req.json();
  if (typeof text !== "string" || !text.trim()) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }
  return NextResponse.json({ rewritten: aiRewriteBullet(text.slice(0, 500)) });
}
