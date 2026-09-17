import nodemailer from "nodemailer";

/**
 * Deliberately uses plain SMTP instead of a specific provider's SDK
 * (Resend, SendGrid, etc.) so you're never locked into one paid service —
 * point this at Gmail with an app password, Brevo's free tier (300
 * emails/day), Mailgun's free tier, or your own mail server, just by
 * changing env vars. Nothing else in the codebase needs to change.
 *
 * Constructed lazily so importing this module doesn't crash at build time
 * before SMTP env vars are configured — it only throws when an email is
 * actually attempted without them, which is a much clearer error.
 */
function getTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error(
      "Email isn't configured — set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS in your .env file. " +
        "See .env.example for free provider options."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const transport = getTransport();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  await transport.sendMail({ from, to, subject, html });
}
