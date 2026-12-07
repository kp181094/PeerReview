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

  // This file must render its own <html>/<body> — it replaces the entire root
  // layout, which is the only way to catch an error thrown by the layout
  // itself (the session lookup that runs on every page, for instance).
  //
  // For the same reason it cannot use Tailwind classes or the font variables:
  // if the layout failed, the stylesheet and font links it renders may never
  // have made it to the document. Everything here is inline and self-contained
  // on purpose, using literal values from the palette rather than tokens.
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: "#08090B",
          color: "#EDEDEF",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          WebkitFontSmoothing: "antialiased",
        }}
      >
        <div
          style={{
            maxWidth: 440,
            margin: "0 auto",
            padding: "7rem 1.25rem",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: "1.625rem",
              lineHeight: 1.2,
              letterSpacing: "-0.022em",
              fontWeight: 600,
              margin: "0 0 0.75rem",
            }}
          >
            PeerReview is temporarily unavailable
          </h1>
          <p
            style={{
              fontSize: "0.9375rem",
              lineHeight: 1.6,
              color: "#8F9096",
              margin: "0 0 2rem",
            }}
          >
            We hit an unexpected error loading the app. Please try again in a moment.
          </p>
          <button
            onClick={reset}
            style={{
              background: "#EDEDEF",
              color: "#08090B",
              height: "2.5rem",
              padding: "0 1.25rem",
              borderRadius: "10px",
              fontSize: "0.875rem",
              fontWeight: 560,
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
