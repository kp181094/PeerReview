/**
 * Heuristic "AI" resume analyzer.
 *
 * This runs entirely locally so the app works with zero API keys out of the
 * box. If you want to swap in a real LLM (Claude, OpenAI, etc.), replace the
 * body of `analyzeResume` with an API call and keep the same return shape —
 * every caller in the app only depends on the `AnalysisResult` type below.
 */

export interface AnalysisResult {
  overall: number;
  ats: number;
  grammar: number;
  projects: number;
  experience: number;
  skills: number;
  design: number;
  achievements: number;
  completeness: number;
  suggestions: string[];
}

const STRONG_VERBS = [
  "built", "led", "launched", "architected", "designed", "implemented",
  "optimized", "reduced", "increased", "automated", "shipped", "scaled",
  "developed", "engineered", "spearheaded", "drove", "delivered", "created",
  "improved", "migrated", "mentored", "negotiated", "streamlined",
];

const WEAK_VERBS = [
  "worked on", "helped with", "responsible for", "involved in", "did",
  "handled", "was part of", "assisted", "participated in",
];

const SECTION_KEYWORDS: Record<string, string[]> = {
  Experience: ["experience", "employment", "work history"],
  Projects: ["projects", "project"],
  Education: ["education", "university", "college", "b.tech", "bachelor", "master"],
  Skills: ["skills", "technologies", "tech stack", "tools"],
  Achievements: ["achievements", "awards", "certifications", "honors"],
};

function countMatches(text: string, terms: string[]): number {
  const lower = text.toLowerCase();
  return terms.reduce((n, t) => n + (lower.includes(t) ? 1 : 0), 0);
}

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function analyzeResume(content: string, targetRole?: string): AnalysisResult {
  const text = content || "";
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const bullets = text
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const suggestions: string[] = [];

  // --- Completeness: which sections exist ---
  const sectionsFound = Object.entries(SECTION_KEYWORDS).filter(([, kws]) =>
    countMatches(lower, kws) > 0
  );
  const completeness = clamp((sectionsFound.length / Object.keys(SECTION_KEYWORDS).length) * 100);
  const missingSections = Object.keys(SECTION_KEYWORDS).filter(
    (s) => !sectionsFound.some(([name]) => name === s)
  );
  if (missingSections.length > 0) {
    suggestions.push(`Add a clear ${missingSections.join(", ")} section — recruiters scan for these headings first.`);
  }

  // --- Quantifiable metrics ---
  const numberMatches = text.match(/\d+(\.\d+)?%?/g) || [];
  const metricsScore = clamp(Math.min(numberMatches.length, 10) * 10);
  if (numberMatches.length < 3) {
    suggestions.push("Add more measurable outcomes (%, counts, time saved, users served) to back up your bullet points.");
  }

  // --- Action verbs ---
  const strongCount = countMatches(lower, STRONG_VERBS);
  const weakCount = countMatches(lower, WEAK_VERBS);
  const verbScore = clamp(50 + strongCount * 6 - weakCount * 10);
  if (weakCount > 0) {
    suggestions.push(`Replace weak phrasing like "responsible for" or "worked on" with strong action verbs (built, led, optimized, shipped).`);
  }
  if (strongCount === 0) {
    suggestions.push("Start bullet points with strong action verbs instead of nouns or soft phrases.");
  }

  // --- Length / readability ---
  const wordCount = words.length;
  let lengthScore = 100;
  if (wordCount < 150) {
    lengthScore = 55;
    suggestions.push("Your resume looks thin — expand on your projects and experience with more concrete detail.");
  } else if (wordCount > 900) {
    lengthScore = 60;
    suggestions.push("Your resume is quite long — tighten bullet points and cut anything not relevant to your target role.");
  }
  const longBullets = bullets.filter((b) => b.split(/\s+/).length > 35).length;
  if (longBullets > 0) {
    suggestions.push(`${longBullets} bullet point(s) run long — aim for one or two lines each.`);
  }

  // --- ATS / keywords ---
  const roleKeywords = targetRole ? targetRole.toLowerCase().split(/\s+/) : [];
  const roleMatch = roleKeywords.length
    ? countMatches(lower, roleKeywords) / roleKeywords.length
    : 0.6;
  const hasContact = /@/.test(text) || /linkedin|github/.test(lower);
  const ats = clamp(40 + roleMatch * 30 + (hasContact ? 15 : 0) + Math.min(strongCount, 5) * 3);
  if (!hasContact) {
    suggestions.push("Add contact details or links (email, GitHub, LinkedIn) so ATS systems and recruiters can reach you.");
  }

  // --- Grammar (very rough heuristic) ---
  const sentencesStartingLower = bullets.filter((b) => /^[a-z]/.test(b)).length;
  const doubleSpaces = (text.match(/ {2,}/g) || []).length;
  const grammar = clamp(95 - sentencesStartingLower * 4 - doubleSpaces * 2);
  if (sentencesStartingLower > 2) {
    suggestions.push("Capitalize the first letter of each bullet point for a more polished look.");
  }

  // --- Sub-scores per category ---
  const projects = clamp(
    (countMatches(lower, SECTION_KEYWORDS.Projects) > 0 ? 60 : 30) + strongCount * 3 + metricsScore * 0.2
  );
  const experience = clamp(
    (countMatches(lower, SECTION_KEYWORDS.Experience) > 0 ? 60 : 30) + strongCount * 3 + metricsScore * 0.2
  );
  const skills = clamp(countMatches(lower, SECTION_KEYWORDS.Skills) > 0 ? 80 : 45);
  const achievements = clamp(countMatches(lower, SECTION_KEYWORDS.Achievements) > 0 ? 80 : 40 + metricsScore * 0.2);
  const design = clamp(70 + (doubleSpaces === 0 ? 15 : -10) + (bullets.length > 5 ? 10 : -10));

  const overall = clamp(
    (ats + grammar + projects + experience + skills + design + achievements + completeness) / 8
  );

  if (suggestions.length === 0) {
    suggestions.push("Solid resume overall — consider getting a human review for role-specific feedback.");
  }

  return {
    overall,
    ats,
    grammar,
    projects,
    experience,
    skills,
    design,
    achievements,
    completeness,
    suggestions: suggestions.slice(0, 6),
  };
}

const VERB_UPGRADES: Record<string, string> = {
  "worked on": "built",
  "helped with": "contributed to",
  "responsible for": "owned",
  "involved in": "drove",
  "was part of": "collaborated on",
  "did": "executed",
  "handled": "managed",
  "assisted": "supported",
  "participated in": "contributed to",
};

/** Produces a heuristic rewrite of a single resume bullet point. */
export function aiRewriteBullet(bullet: string): string {
  let rewritten = bullet.trim();

  for (const [weak, strong] of Object.entries(VERB_UPGRADES)) {
    const re = new RegExp(weak, "i");
    if (re.test(rewritten)) {
      rewritten = rewritten.replace(re, strong);
    }
  }

  const hasNumber = /\d/.test(rewritten);
  const hasTech = /(using|with)\s+[A-Za-z]/.test(rewritten);

  if (!/^[A-Z]/.test(rewritten)) {
    rewritten = rewritten.charAt(0).toUpperCase() + rewritten.slice(1);
  }

  const additions: string[] = [];
  if (!hasNumber) additions.push("quantify the impact (e.g. users, %, time saved)");
  if (!hasTech) additions.push("name the specific tools/technologies used");

  if (additions.length > 0) {
    rewritten += ` — consider adding: ${additions.join(" and ")}.`;
  }

  return rewritten;
}
