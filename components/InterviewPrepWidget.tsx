"use client";

import { useState } from "react";

interface Question {
  question: string;
  basedOn: string;
}

export default function InterviewPrepWidget({ versionId }: { versionId: string }) {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/interview-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Couldn't generate questions.");
      } else {
        setQuestions(data.questions);
      }
    } catch {
      setError("Something went wrong generating questions.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-line rounded-md p-4 bg-paperdim">
      <h3 className="font-display font-semibold mb-1">Interview prep</h3>
      <p className="text-xs text-inkmuted mb-3">Likely questions based on what&apos;s actually on this resume.</p>

      {!questions && (
        <button
          onClick={generate}
          disabled={loading}
          className="text-sm px-3 py-1.5 rounded-md bg-accent-gradient text-bg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "Generating…" : "Generate questions"}
        </button>
      )}

      {error && <p className="text-del text-xs mt-2">{error}</p>}

      {questions && (
        <ul className="space-y-3 mt-1">
          {questions.map((q, i) => (
            <li key={i} className="text-sm border-l-2 border-accent/40 pl-3">
              <p>{q.question}</p>
              <p className="commit-tag text-[10px] text-textFaint mt-1">based on: {q.basedOn}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
