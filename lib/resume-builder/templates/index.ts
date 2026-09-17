import type { ComponentType } from "react";
import type { ResumeData } from "../types";
import MinimalTemplate from "./minimal";
import ClassicTemplate from "./classic";
import ModernTemplate from "./modern";
import TechnicalTemplate from "./technical";
import CompactTemplate from "./compact";

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  bestFor: string;
  component: ComponentType<{ data: ResumeData }>;
}

// Order matters: this is also the unlock order. A tier can use the first
// `plan.templateAccess` templates (see lib/plans.ts) — Free gets the first
// 2, Lifetime gets all of them.
export const TEMPLATES: TemplateDefinition[] = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean single column, generous whitespace, quiet type hierarchy. Doesn't look like a template.",
    bestFor: "Most roles — a safe, modern default that reads well and parses cleanly",
    component: MinimalTemplate,
  },
  {
    id: "compact",
    name: "Compact",
    description: "Deliberately plain — one column, standard fonts, black on white, no graphics. Built to survive an aggressive ATS.",
    bestFor: "Postings that ask for simple formatting, or when you don't know what will scan it first",
    component: CompactTemplate,
  },
  {
    id: "classic",
    name: "Classic",
    description: "A faithful rebuild of Jake Gutierrez's template — the most widely recognized software-engineering resume format on Overleaf.",
    bestFor: "Software and hardware engineering roles where recruiters expect the familiar format",
    component: ClassicTemplate,
  },
  {
    id: "modern",
    name: "Modern",
    description: "Two columns with a colored sidebar for contact, skills, and education; the main column carries the narrative.",
    bestFor: "Design, product, and marketing-adjacent roles that expect some visual structure",
    component: ModernTemplate,
  },
  {
    id: "technical",
    name: "Technical",
    description: "Single column with monospace accents and a skills-pill row — personality without tipping into a designed resume.",
    bestFor: "Engineering roles where you want a little more character than the standard format",
    component: TechnicalTemplate,
  },
];

export function getTemplate(id: string): TemplateDefinition | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export function getTemplateIndex(id: string): number {
  return TEMPLATES.findIndex((t) => t.id === id);
}

export function isTemplateUnlocked(id: string, templateAccessCount: number): boolean {
  const index = getTemplateIndex(id);
  if (index === -1) return false;
  return index < templateAccessCount;
}
