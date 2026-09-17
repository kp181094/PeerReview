/**
 * Generates plausible interview questions from a resume's content, entirely
 * locally (no LLM call). It works by detecting signals in the text —
 * technologies mentioned, whether metrics/leadership language appears,
 * project vs. work-experience sections — and pairing those signals with a
 * bank of question templates.
 *
 * This won't be as sharp as a model reading the resume, but it's instant,
 * free, and fully explainable: every question is traceable to a detected
 * signal in the resume.
 */

const TECH_KEYWORDS = [
  "react", "next.js", "nextjs", "node", "node.js", "typescript", "javascript",
  "python", "java", "c++", "sql", "postgres", "mongodb", "docker", "kubernetes",
  "aws", "gcp", "azure", "graphql", "rest api", "redis", "django", "flask",
  "express", "vue", "angular", "tailwind", "git", "ci/cd", "microservices",
  "machine learning", "tensorflow", "pytorch", "prisma", "firebase",
];

const BEHAVIORAL_TEMPLATES = [
  "Tell me about a time you disagreed with a teammate about a technical decision. How did you resolve it?",
  "Walk me through the most challenging bug you've had to fix. How did you track it down?",
  "Describe a project that didn't go as planned. What would you do differently?",
  "Tell me about a time you had to learn a new technology quickly to finish a project.",
  "How do you prioritize when you have multiple deadlines at once?",
];

const LEADERSHIP_TEMPLATES = [
  "You mention leading or mentoring — tell me about a time you helped a teammate grow.",
  "Describe a situation where you had to make a decision without complete information.",
  "How do you handle giving feedback that someone might not want to hear?",
];

const METRIC_TEMPLATES = [
  "You cite a specific improvement number here — walk me through how you measured that.",
  "How did you validate that this change actually caused the improvement you're claiming?",
];

export interface InterviewQuestion {
  question: string;
  basedOn: string;
}

export function generateInterviewQuestions(resumeContent: string): InterviewQuestion[] {
  const lower = resumeContent.toLowerCase();
  const questions: InterviewQuestion[] = [];

  const foundTech = TECH_KEYWORDS.filter((t) => lower.includes(t));
  for (const tech of foundTech.slice(0, 5)) {
    questions.push({
      question: `You listed ${tech} — describe a specific problem you solved with it and why you chose that approach over alternatives.`,
      basedOn: tech,
    });
  }

  if (/\d+%|\d+x\b|reduced|increased|improved|saved \d/.test(lower)) {
    for (const q of METRIC_TEMPLATES) {
      questions.push({ question: q, basedOn: "a quantified result on your resume" });
    }
  }

  if (/led|lead|mentored|managed|supervised/.test(lower)) {
    for (const q of LEADERSHIP_TEMPLATES) {
      questions.push({ question: q, basedOn: "leadership/mentoring language on your resume" });
    }
  }

  if (/project/.test(lower)) {
    questions.push({
      question: "Pick your favorite project on this resume — what was the hardest technical decision you made building it?",
      basedOn: "your Projects section",
    });
  }

  // Always include a few general behavioral questions to round things out.
  for (const q of BEHAVIORAL_TEMPLATES.slice(0, 3)) {
    questions.push({ question: q, basedOn: "general behavioral fit" });
  }

  // De-duplicate and cap the list to something a person could reasonably prep for.
  const seen = new Set<string>();
  const unique = questions.filter((q) => {
    if (seen.has(q.question)) return false;
    seen.add(q.question);
    return true;
  });

  return unique.slice(0, 10);
}
