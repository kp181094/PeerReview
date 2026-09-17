import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/mailer";

const TOKEN_TTL_HOURS = 24;

function getAppUrl(): string {
  return process.env.APP_URL || "http://localhost:3000";
}

/**
 * Creates a fresh verification token for a user and emails it. Old,
 * unused tokens for the same user are deleted first — this keeps only the
 * most recently sent link valid, so clicking an old email after
 * requesting a resend gives a clear "expired" error instead of silently
 * working.
 */
export async function sendVerificationEmail(user: { id: string; name: string; email: string }) {
  await prisma.emailVerificationToken.deleteMany({ where: { userId: user.id } });

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + TOKEN_TTL_HOURS * 60 * 60 * 1000);

  await prisma.emailVerificationToken.create({
    data: { token, userId: user.id, expiresAt },
  });

  const verifyUrl = `${getAppUrl()}/verify-email?token=${token}`;

  await sendEmail({
    to: user.email,
    subject: "Verify your PeerReview email",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #111;">Hi ${escapeHtml(user.name.split(" ")[0])},</h2>
        <p style="color: #444; line-height: 1.6;">
          Confirm your email to unlock reviewing and commenting on other people's resumes on PeerReview.
        </p>
        <p style="margin: 28px 0;">
          <a href="${verifyUrl}" style="background: #111; color: #fff; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: 600;">
            Verify email
          </a>
        </p>
        <p style="color: #888; font-size: 13px;">
          This link expires in ${TOKEN_TTL_HOURS} hours. If you didn't create a PeerReview account, you can ignore this email.
        </p>
      </div>
    `,
  });
}

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "expired" };

export async function verifyEmailToken(token: string): Promise<VerifyResult> {
  const record = await prisma.emailVerificationToken.findUnique({ where: { token } });
  if (!record) return { ok: false, reason: "invalid" };

  if (record.expiresAt.getTime() < Date.now()) {
    await prisma.emailVerificationToken.delete({ where: { id: record.id } });
    return { ok: false, reason: "expired" };
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { emailVerified: true } }),
    prisma.emailVerificationToken.deleteMany({ where: { userId: record.userId } }),
  ]);

  return { ok: true };
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}
