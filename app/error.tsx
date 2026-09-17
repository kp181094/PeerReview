"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In a real deployment, send this to your error tracking service
    // (Sentry, etc.) instead of just the console.
    console.error("Unhandled app error:", error);
  }, [error]);

  return (
    <div className="max-w-md mx-auto px-5 py-24 text-center">
      <h1 className="font-display text-2xl font-semibold mb-2">Something went wrong</h1>
      <p className="text-sm text-inkmuted mb-8">
        That's on us, not you. The error's been logged — try again, or head back home.
      </p>
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={reset}
          className="bg-accent-gradient text-bg px-5 py-2.5 rounded-full font-medium hover:opacity-90 transition-opacity"
        >
          Try again
        </button>
        <Link href="/" className="text-sm text-inkmuted hover:text-ink transition-colors">
          Go home
        </Link>
      </div>
    </div>
  );
}
