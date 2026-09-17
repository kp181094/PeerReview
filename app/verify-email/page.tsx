import Link from "next/link";
import { verifyEmailToken } from "@/lib/email-verification";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <Result
        title="Missing verification link"
        body="This page needs a verification token — use the link from the email we sent you."
      />
    );
  }

  const result = await verifyEmailToken(token);

  if (result.ok) {
    return (
      <Result
        title="Email verified"
        body="You're all set — you can now write reviews and comments on other people's resumes."
        cta={{ href: "/dashboard", label: "Go to dashboard" }}
        success
      />
    );
  }

  if (result.reason === "expired") {
    return (
      <Result
        title="Link expired"
        body="This verification link is more than 24 hours old. Request a new one from your dashboard."
        cta={{ href: "/dashboard", label: "Go to dashboard" }}
      />
    );
  }

  return (
    <Result
      title="Invalid verification link"
      body="This link doesn't match any pending verification — it may have already been used. Request a new one from your dashboard if you still need to verify."
      cta={{ href: "/dashboard", label: "Go to dashboard" }}
    />
  );
}

function Result({
  title,
  body,
  cta,
  success,
}: {
  title: string;
  body: string;
  cta?: { href: string; label: string };
  success?: boolean;
}) {
  return (
    <div className="max-w-md mx-auto px-5 py-24 text-center">
      <h1 className={`font-display text-2xl font-semibold mb-2 ${success ? "text-add" : ""}`}>{title}</h1>
      <p className="text-sm text-inkmuted mb-8">{body}</p>
      <Link
        href={cta?.href ?? "/"}
        className="inline-block bg-accent-gradient text-bg px-5 py-2.5 rounded-full font-medium text-sm hover:opacity-90 transition-opacity"
      >
        {cta?.label ?? "Go home"}
      </Link>
    </div>
  );
}
