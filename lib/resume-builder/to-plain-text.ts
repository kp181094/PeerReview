import type { ResumeData } from "./types";

export function resumeDataToPlainText(data: ResumeData): string {
  const lines: string[] = [];

  lines.push(data.fullName || "Untitled");
  if (data.title) lines.push(data.title);
  const contact = [data.email, data.phone, data.location, data.linkedin, data.github, data.website]
    .filter(Boolean)
    .join(" | ");
  if (contact) lines.push(contact);
  lines.push("");

  if (data.summary) {
    lines.push("Summary");
    lines.push(data.summary);
    lines.push("");
  }

  if (data.experience.length > 0) {
    lines.push("Experience");
    for (const exp of data.experience) {
      lines.push(`${exp.role} — ${exp.company} (${exp.startDate} – ${exp.endDate})`);
      for (const bullet of exp.bullets.filter(Boolean)) lines.push(`- ${bullet}`);
    }
    lines.push("");
  }

  if (data.projects.length > 0) {
    lines.push("Projects");
    for (const proj of data.projects) {
      lines.push(`${proj.name}${proj.date ? ` (${proj.date})` : ""}${proj.link ? ` — ${proj.link}` : ""}`);
      if (proj.description) lines.push(proj.description);
      for (const bullet of proj.bullets.filter(Boolean)) lines.push(`- ${bullet}`);
    }
    lines.push("");
  }

  if (data.education.length > 0) {
    lines.push("Education");
    for (const edu of data.education) {
      lines.push(`${edu.degree} — ${edu.school} (${edu.startDate} – ${edu.endDate})`);
      if (edu.details) lines.push(edu.details);
    }
    lines.push("");
  }

  if (data.skills) {
    lines.push("Skills");
    lines.push(data.skills);
  }

  return lines.join("\n").trim();
}
