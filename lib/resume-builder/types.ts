/**
 * The canonical shape of a resume built through the template builder.
 * Every template component renders from this exact same structure —
 * that's what makes "5 different professional layouts" possible without
 * 5 different data models: one form, one JSON blob, N visual renderings.
 */

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string; // free text, e.g. "Jan 2023"
  endDate: string; // free text, e.g. "Present"
  bullets: string[];
}

export interface EducationEntry {
  id: string;
  school: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  details: string; // e.g. "GPA: 3.8" or honors
}

export interface ProjectEntry {
  id: string;
  name: string;
  link: string;
  description: string; // shown as the tech stack / one-line subtitle next to the name
  date: string; // e.g. "Jan 2026" — optional, shown right-aligned on the heading row
  bullets: string[];
}

export interface ResumeData {
  fullName: string;
  title: string; // e.g. "Frontend Engineer"
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  summary: string;
  // Free text. Either a plain comma-separated list ("React, TypeScript, Go")
  // or, for a real engineering resume, one category per line:
  //   "Languages: TypeScript, Go\nFrameworks: React, Next.js\nTools: Docker, AWS"
  // Templates parse this via lib/resume-builder/templates/helpers.ts.
  skills: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  projects: ProjectEntry[];
}

export function emptyResumeData(): ResumeData {
  return {
    fullName: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    website: "",
    summary: "",
    skills: "",
    experience: [],
    education: [],
    projects: [],
  };
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function emptyExperience(): ExperienceEntry {
  return { id: newId(), company: "", role: "", location: "", startDate: "", endDate: "", bullets: [""] };
}

export function emptyEducation(): EducationEntry {
  return { id: newId(), school: "", degree: "", location: "", startDate: "", endDate: "", details: "" };
}

export function emptyProject(): ProjectEntry {
  return { id: newId(), name: "", link: "", description: "", date: "", bullets: [""] };
}

/**
 * Realistic one-page resume used for every template's gallery preview and
 * for the "start from a sample" builder flow. Written the way a strong
 * mid/senior engineering resume actually reads: a specific title, a summary
 * with one concrete result, categorized skills, and experience bullets that
 * lead with an action verb and land on a measurable outcome.
 */
export const SAMPLE_RESUME_DATA: ResumeData = {
  fullName: "Priya Sharma",
  title: "Senior Frontend Engineer",
  email: "priya.sharma@gmail.com",
  phone: "+1 (415) 555-0132",
  location: "San Francisco, CA",
  linkedin: "linkedin.com/in/priyasharma",
  github: "github.com/priyasharma",
  website: "priyasharma.dev",
  summary:
    "Frontend engineer with 6 years building accessible, high-performance web applications in React and TypeScript. Led a design-system consolidation adopted by 8 product teams and cut median page load 40%. Comfortable owning features end to end, from API design through production monitoring.",
  skills:
    "Languages: TypeScript, JavaScript, Python, SQL, HTML, CSS\n" +
    "Frameworks: React, Next.js, Node.js, Express, GraphQL, Redux\n" +
    "Tools & Platforms: PostgreSQL, Redis, Docker, AWS, GitHub Actions, Jest, Playwright, Figma",
  experience: [
    {
      id: newId(),
      company: "Lumen Health",
      role: "Senior Frontend Engineer",
      location: "San Francisco, CA",
      startDate: "Apr 2022",
      endDate: "Present",
      bullets: [
        "Led consolidation of three divergent UI codebases into one component library now used by 8 product teams, cutting new-feature build time ~30%",
        "Reduced median page load from 4.1s to 2.4s via route-based code splitting, image optimization, and a CDN caching layer",
        "Drove the patient portal to WCAG 2.1 AA compliance, clearing a contractual blocker tied to $1.2M in annual enterprise revenue",
        "Mentored 4 engineers and authored the team's code-review guidelines and onboarding curriculum",
      ],
    },
    {
      id: newId(),
      company: "Brightwave Commerce",
      role: "Frontend Engineer",
      location: "Remote",
      startDate: "Jul 2019",
      endDate: "Mar 2022",
      bullets: [
        "Rebuilt the checkout funnel in Next.js, lifting mobile conversion 18% and cutting client-side errors 60%",
        "Shipped an A/B testing framework adopted org-wide, enabling 40+ experiments in its first year",
        "Partnered with design to roll out a dark-mode redesign across 120+ screens with zero reported regressions",
      ],
    },
  ],
  education: [
    {
      id: newId(),
      school: "University of California, Berkeley",
      degree: "B.S. Electrical Engineering & Computer Science",
      location: "Berkeley, CA",
      startDate: "2015",
      endDate: "2019",
      details: "GPA 3.8/4.0  ·  Coursework: Data Structures, Operating Systems, Human–Computer Interaction",
    },
  ],
  projects: [
    {
      id: newId(),
      name: "a11y-lint",
      link: "github.com/priyasharma/a11y-lint",
      description: "TypeScript, ESLint",
      date: "2023",
      bullets: [
        "Open-source ESLint plugin that flags 20+ common accessibility mistakes in JSX at author time",
        "1,900+ GitHub stars and ~60k monthly npm downloads",
      ],
    },
    {
      id: newId(),
      name: "Ledger",
      link: "ledger-demo.priyasharma.dev",
      description: "Next.js, PostgreSQL, Stripe",
      date: "2022",
      bullets: [
        "Personal-finance dashboard with bank sync, budgeting, and cash-flow forecasting",
        "Serves 2M+ transactions with sub-100ms p95 query latency",
      ],
    },
  ],
};
