"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Fatal app error (root layout):", error);
  }, [error]);

  // This file must render its own <html>/<body> — it replaces the entire
  // root layout, which is the only way to catch an error thrown by the
  // layout itself (e.g. a database call that runs on every page).
  return (
    <html lang="en">
      <body style={{ background: "#08080B", color: "#F3F3F6", fontFamily: "sans-serif" }}>
        <div style={{ maxWidth: 420, margin: "0 auto", padding: "6rem 1.25rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "0.5rem" }}>
            PeerReview is temporarily unavailable
          </h1>
          <p style={{ fontSize: "0.9rem", color: "#96969F", marginBottom: "2rem" }}>
            We hit an unexpected error loading the app. Please try again in a moment.
          </p>
          <button
            onClick={reset}
            style={{
              background: "linear-gradient(135deg, #FFFFFF 0%, #9A9AA3 100%)",
              color: "#08080B",
              padding: "0.65rem 1.5rem",
              borderRadius: "999px",
              fontWeight: 500,
              border: "none",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
