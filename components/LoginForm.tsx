"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="field-label">Email</span>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input"
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="field-label">Password</span>
          <input
            required
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input"
            autoComplete="current-password"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="text-body-sm text-del bg-delbg rounded-lg px-3.5 py-2.5"
          >
            {error}
          </p>
        )}

        <button
          disabled={loading}
          className="btn btn-primary btn-block"
        >
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="text-body-sm text-textMuted mt-7 text-center">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-text font-medium hover:underline underline-offset-2">
          Create one
        </Link>
      </p>
    </>
  );
}
