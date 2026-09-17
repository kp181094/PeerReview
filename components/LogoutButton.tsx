"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <button
        onClick={() => setConfirming(true)}
        className={className ?? "text-sm text-inkmuted hover:text-del transition-colors"}
      >
        Log out
      </button>

      {confirming && (
        <div
          className="fixed inset-0 z-50 bg-bg/80 backdrop-blur-sm flex items-center justify-center px-5"
          onClick={() => !loading && setConfirming(false)}
        >
          <div
            className="bg-surface border border-line rounded-lg p-6 max-w-sm w-full shadow-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-lg font-semibold mb-1">Log out?</h2>
            <p className="text-sm text-inkmuted mb-5">You'll need to log back in to access your dashboard.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirming(false)}
                disabled={loading}
                className="flex-1 text-sm px-4 py-2.5 rounded-full border border-line hover:border-borderHover transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={logout}
                disabled={loading}
                className="flex-1 text-sm px-4 py-2.5 rounded-full bg-del text-bg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? "Logging out…" : "Log out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
