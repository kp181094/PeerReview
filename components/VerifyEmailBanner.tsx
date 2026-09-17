"use client";

import { useState } from "react";

export default function VerifyEmailBanner() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function resend() {
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/resend-verification", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Couldn't send the email.");
        setStatus("error");
      } else {
        setStatus("sent");
      }
    } catch {
      setError("Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <div className="bg-gold/10 border-b border-gold/30 px-5 py-2.5 text-sm text-center">
      {status === "sent" ? (
        <span className="text-add">Verification email sent — check your inbox.</span>
      ) : (
        <>
          <span className="text-gold">Verify your email to write reviews and comments.</span>{" "}
          <button
            onClick={resend}
            disabled={status === "sending"}
            className="underline font-medium hover:no-underline disabled:opacity-50"
          >
            {status === "sending" ? "Sending…" : "Resend verification email"}
          </button>
          {error && <span className="text-del ml-2">{error}</span>}
        </>
      )}
    </div>
  );
}
