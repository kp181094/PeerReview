"use client";

import { useState } from "react";

export default function AIRewriteWidget() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function rewrite() {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/ai-rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      });
      const data = await res.json();
      setResult(data.rewritten);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-line rounded-md p-4 bg-paperdim">
      <h3 className="font-display font-semibold mb-1">AI rewrite</h3>
      <p className="text-xs text-inkmuted mb-3">Paste a weak bullet point and get an instant rewrite suggestion.</p>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={2}
        placeholder="Built an ecommerce website."
        className="w-full border border-line rounded py-2 px-3 text-sm bg-paperdim font-mono"
      />
      <button
        onClick={rewrite}
        disabled={loading}
        className="mt-2 bg-ink text-paper px-3 py-1.5 rounded text-xs font-medium hover:bg-brand transition-colors disabled:opacity-50"
      >
        {loading ? "Rewriting…" : "Rewrite with AI"}
      </button>

      {result && (
        <div className="mt-3 diff-add px-2 py-1.5 rounded-sm text-sm font-mono">+ {result}</div>
      )}
    </div>
  );
}
