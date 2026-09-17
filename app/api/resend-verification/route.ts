import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { sendVerificationEmail } from "@/lib/email-verification";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Log in first." }, { status: 401 });
  }
  if (user.emailVerified) {
    return NextResponse.json({ ok: true, alreadyVerified: true });
  }

  // Rate-limited per user (not just per IP) so one account can't be used
  // to spam a single inbox by hammering this endpoint.
  const ip = getClientIp(req);
  const rate = await checkRateLimit(`resend-verify:${user.id}:${ip}`, { limit: 3, windowMs: 15 * 60 * 1000 });
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Too many resend attempts. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    await sendVerificationEmail(user);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to resend verification email:", err);
    return NextResponse.json(
      { error: "Couldn't send the email right now — try again shortly." },
      { status: 500 }
    );
  }
}
