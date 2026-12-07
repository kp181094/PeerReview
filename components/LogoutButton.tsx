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
        className={className ?? "btn btn-ghost btn-sm hover:text-del"}
      >
        Log out
      </button>

      {confirming && (
        <div
          className="fixed inset-0 z-50 bg-bg/70 backdrop-blur-md flex items-center justify-center px-5 animate-fade-up"
          onClick={() => !loading && setConfirming(false)}
        >
          <div
            className="panel shadow-float bg-surface2 p-6 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-title-lg mb-1.5">Log out?</h2>
            <p className="text-body-sm text-textMuted mb-6">You'll need to log back in to access your dashboard.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirming(false)}
                disabled={loading}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={logout}
                disabled={loading}
                className="btn btn-danger flex-1"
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
