/**
 * Computes how well a resume matches a job description, the same way tools
 * like Jobalytics present an "ATS match score" — by extracting meaningful
 * keywords/phrases from the job description and checking which ones
 * actually appear in the resume text.
 *
 * This is intentionally a transparent, explainable heuristic (no black-box
 * API call) so the "why" behind a score is always inspectable — same
 * philosophy as lib/ai-review.ts.
 */

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "but", "if", "then", "so", "of", "to", "in",
  "on", "for", "with", "at", "by", "from", "as", "is", "are", "was", "were",
  "be", "been", "being", "this", "that", "these", "those", "it", "its",
  "you", "your", "we", "our", "they", "their", "will", "would", "should",
  "can", "could", "may", "might", "must", "have", "has", "had", "do", "does",
  "did", "not", "no", "yes", "who", "what", "when", "where", "why", "how",
  "job", "role", "work", "working", "team", "years", "year", "experience",
  "including", "etc", "such", "into", "than", "also", "all", "each", "other",
  "more", "most", "some", "any", "about", "across", "per", "via",
  // Generic job-posting filler that isn't a meaningful skill/keyword signal
  "candidate", "candidates", "looking", "ideal", "plus", "strong",
  "excellent", "ability", "abilities", "opportunity", "opportunities",
  "responsibilities", "requirements", "preferred", "required", "minimum",
  "bonus", "familiarity", "familiar", "proficiency", "proficient",
  "knowledge", "understanding", "demonstrated", "proven", "track", "record",
  "environment", "fast-paced", "paced", "collaborative", "dynamic",
  "growing", "passionate", "passion", "join", "join us", "apply", "seeking",
  "seek", "successful", "great", "good", "well", "highly", "self",
  "individual", "someone", "position", "company", "organization",
  "senior", "junior", "comfortable", "skills",
  "hiring", "hire",
]);

/** Extracts single words + adjacent word-pairs (bigrams) as candidate keywords. */
function extractCandidateTerms(text: string): string[] {
  // Split into clauses on sentence/clause punctuation FIRST — bigrams are
  // only generated within a clause, never across one (see below). Commas,
  // semicolons, colons, and parens always split. Periods only split when
  // they're genuinely sentence-ending (followed by whitespace or the end
  // of the string) — a bare `.` would also break apart compound terms
  // like "Node.js" or "e.g." into meaningless fragments, which is exactly
  // the kind of thing this function exists to get right.
  const clauses = text
    .toLowerCase()
    .split(/[,;:\n()]+|[.!?]+(?=\s|$)/)
    .map((clause) =>
      clause
        .replace(/[^\w\s+#./-]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(Boolean);

  const unigrams: string[] = [];
  const bigrams: string[] = [];

  for (const clause of clauses) {
    const rawWords = clause
      .split(" ")
      .map((w) => w.replace(/^[./-]+|[./-]+$/g, "")) // strip stray leading/trailing punctuation
      .filter(Boolean);

    // Unigrams: any non-stopword word on its own.
    for (const w of rawWords) {
      if (w.length > 2 && !STOPWORDS.has(w)) unigrams.push(w);
    }

    // Bigrams: only from words that were genuinely adjacent in the
    // original clause — pairing must happen BEFORE stopword removal, or
    // words that were never next to each other (separated by a removed
    // stopword) get treated as if they were. Both words in the pair still
    // have to be real, non-stopword terms to be worth surfacing.
    for (let i = 0; i < rawWords.length - 1; i++) {
      const a = rawWords[i];
      const b = rawWords[i + 1];
      if (a.length > 2 && b.length > 2 && !STOPWORDS.has(a) && !STOPWORDS.has(b)) {
        bigrams.push(`${a} ${b}`);
      }
    }
  }

  return [...unigrams, ...bigrams];
}

function frequency(terms: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const t of terms) map.set(t, (map.get(t) ?? 0) + 1);
  return map;
}

export interface JobMatchResult {
  score: number; // 0-100
  matchedKeywords: string[];
  missingKeywords: string[];
}

export function computeJobMatch(resumeText: string, jobDescription: string): JobMatchResult {
  const jdTerms = extractCandidateTerms(jobDescription);
  const jdFreq = frequency(jdTerms);

  // Rank job-description terms by frequency — the phrases repeated most in
  // a JD are usually the ones an ATS is actually configured to look for.
  const rankedJdTerms = [...jdFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([term]) => term)
    .slice(0, 40);

  const resumeLower = resumeText.toLowerCase();

  const matched: string[] = [];
  const missing: string[] = [];

  for (const term of rankedJdTerms) {
    if (resumeLower.includes(term)) {
      matched.push(term);
    } else {
      missing.push(term);
    }
  }

  // Prefer showing multi-word phrases and longer/more specific terms first —
  // more actionable for the person reading the results.
  const bySpecificity = (a: string, b: string) => {
    const aBigram = a.includes(" ") ? 1 : 0;
    const bBigram = b.includes(" ") ? 1 : 0;
    if (aBigram !== bBigram) return bBigram - aBigram;
    return b.length - a.length;
  };

  matched.sort(bySpecificity);
  missing.sort(bySpecificity);

  const score = rankedJdTerms.length > 0
    ? Math.round((matched.length / rankedJdTerms.length) * 100)
    : 0;

  return {
    score,
    matchedKeywords: matched.slice(0, 25),
    missingKeywords: missing.slice(0, 25),
  };
}

export interface TailoringSuggestions {
  skillsToConsider: string[]; // single-word terms — usually tools/technologies, fits a Skills line
  phrasesToWeaveIn: string[]; // multi-word phrases — usually responsibilities, fit better inside a bullet
  notes: string[]; // general, honest guidance — not keyword-stuffing advice
}

/**
 * Turns a match result into something closer to actual advice instead of a
 * flat word list. The categorization is deliberately simple and
 * inspectable: single missing words are treated as things that plausibly
 * belong on a Skills line, missing two-word phrases are treated as
 * responsibilities worth working into a bullet point instead, since
 * that's usually what a bigram pulled from a JD actually is ("cross
 * functional", "code review", "on call"). No hardcoded dictionary of
 * "real" tech terms — that would be arbitrary and go stale immediately.
 */
export function generateTailoringSuggestions(
  match: JobMatchResult,
  resumeText: string
): TailoringSuggestions {
  const skillsToConsider = match.missingKeywords.filter((k) => !k.includes(" ")).slice(0, 12);
  const phrasesToWeaveIn = match.missingKeywords.filter((k) => k.includes(" ")).slice(0, 8);

  const notes: string[] = [];

  if (match.score < 30) {
    notes.push(
      "The overlap here is pretty thin. Before editing wording, it's worth checking whether this role's core requirements are things you can genuinely speak to — tailoring only helps if the underlying experience is actually there."
    );
  } else if (match.score < 60) {
    notes.push(
      "You've got a real foundation for this one. A focused pass on the missing terms below, added only where they're true, should move the score meaningfully."
    );
  } else {
    notes.push(
      "Strong overlap already. At this point the marginal gains are in wording specific bullets to mirror the JD's phrasing rather than adding new content."
    );
  }

  const hasNumbers = /\d/.test(resumeText);
  if (!hasNumbers && /\b(results?|impact|metrics?|kpi|revenue|growth)\b/i.test(match.matchedKeywords.join(" ") + " " + match.missingKeywords.join(" "))) {
    notes.push(
      "This posting leans on results language, but your resume doesn't have much in the way of numbers. A metric on even one or two bullets (%, time saved, users, revenue) will do more than most keyword additions."
    );
  }

  if (skillsToConsider.length === 0 && phrasesToWeaveIn.length === 0) {
    notes.push("No obvious gaps in the top terms from this posting — nice place to be.");
  } else {
    notes.push(
      "Only add what's actually true. A keyword that doesn't hold up in an interview does more harm than leaving it out."
    );
  }

  return { skillsToConsider, phrasesToWeaveIn, notes };
}
