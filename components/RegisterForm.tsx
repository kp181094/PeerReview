"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/register", {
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
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="block text-sm text-inkmuted mb-1">Full name</span>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input"
            placeholder="Ada Lovelace"
            autoComplete="name"
          />
        </label>
        <label className="block">
          <span className="block text-sm text-inkmuted mb-1">Username</span>
          <input
            required
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })}
            className="input"
            placeholder="ada_l"
            autoComplete="username"
          />
        </label>
        <label className="block">
          <span className="block text-sm text-inkmuted mb-1">Email</span>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input"
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="block text-sm text-inkmuted mb-1">Password</span>
          <input
            required
            type="password"
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input"
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
        </label>

        {error && <p className="text-del text-sm">{error}</p>}

        <button
          disabled={loading}
          className="w-full bg-accent-gradient text-bg rounded-full py-2.5 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="text-sm text-inkmuted mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-accent-light font-medium hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
