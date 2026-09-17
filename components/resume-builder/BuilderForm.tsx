"use client";

import type { ResumeData, ExperienceEntry, EducationEntry, ProjectEntry } from "@/lib/resume-builder/types";
import { emptyExperience, emptyEducation, emptyProject } from "@/lib/resume-builder/types";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs text-inkmuted mb-1">{label}</span>
      {children}
    </label>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-xs text-del hover:underline shrink-0">
      Remove
    </button>
  );
}

function BulletsEditor({
  bullets,
  onChange,
}: {
  bullets: string[];
  onChange: (bullets: string[]) => void;
}) {
  return (
    <div className="space-y-1.5 mt-2">
      {bullets.map((b, i) => (
        <div key={i} className="flex gap-2 items-start">
          <span className="text-xs text-textFaint mt-2">•</span>
          <input
            value={b}
            onChange={(e) => {
              const next = [...bullets];
              next[i] = e.target.value;
              onChange(next);
            }}
            placeholder="Rebuilt the checkout flow, cutting load time 42%…"
            className="input text-xs py-1.5 flex-1"
          />
          {bullets.length > 1 && (
            <button
              type="button"
              onClick={() => onChange(bullets.filter((_, idx) => idx !== i))}
              className="text-xs text-textFaint hover:text-del mt-2"
            >
              ✕
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...bullets, ""])}
        className="text-xs text-accent-light hover:underline"
      >
        + add bullet
      </button>
    </div>
  );
}

export default function BuilderForm({
  data,
  onChange,
}: {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
}) {
  function set<K extends keyof ResumeData>(key: K, value: ResumeData[K]) {
    onChange({ ...data, [key]: value });
  }

  function updateExperience(id: string, patch: Partial<ExperienceEntry>) {
    set("experience", data.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }
  function updateEducation(id: string, patch: Partial<EducationEntry>) {
    set("education", data.education.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }
  function updateProject(id: string, patch: Partial<ProjectEntry>) {
    set("projects", data.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  return (
    <div className="space-y-8">
      {/* Contact */}
      <section>
        <h3 className="font-display font-semibold mb-3">Contact</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Full name">
            <input value={data.fullName} onChange={(e) => set("fullName", e.target.value)} className="input" placeholder="Jordan Lee" />
          </Field>
          <Field label="Title">
            <input value={data.title} onChange={(e) => set("title", e.target.value)} className="input" placeholder="Frontend Engineer" />
          </Field>
          <Field label="Email">
            <input value={data.email} onChange={(e) => set("email", e.target.value)} className="input" placeholder="you@example.com" />
          </Field>
          <Field label="Phone">
            <input value={data.phone} onChange={(e) => set("phone", e.target.value)} className="input" placeholder="+1 (555) 012-3456" />
          </Field>
          <Field label="Location">
            <input value={data.location} onChange={(e) => set("location", e.target.value)} className="input" placeholder="Austin, TX" />
          </Field>
          <Field label="LinkedIn">
            <input value={data.linkedin} onChange={(e) => set("linkedin", e.target.value)} className="input" placeholder="linkedin.com/in/you" />
          </Field>
          <Field label="GitHub">
            <input value={data.github} onChange={(e) => set("github", e.target.value)} className="input" placeholder="github.com/you" />
          </Field>
          <Field label="Website">
            <input value={data.website} onChange={(e) => set("website", e.target.value)} className="input" placeholder="yoursite.com" />
          </Field>
        </div>
      </section>

      {/* Summary */}
      <section>
        <h3 className="font-display font-semibold mb-3">Summary</h3>
        <textarea
          value={data.summary}
          onChange={(e) => set("summary", e.target.value)}
          rows={3}
          placeholder="A 2-3 sentence pitch — what you do, your strongest result, and what you're looking for."
          className="input"
        />
      </section>

      {/* Skills */}
      <section>
        <h3 className="font-display font-semibold mb-3">Skills</h3>
        <textarea
          value={data.skills}
          onChange={(e) => set("skills", e.target.value)}
          rows={3}
          placeholder={"Languages: TypeScript, Python, SQL\nFrameworks: React, Next.js, Node.js\nTools: PostgreSQL, Docker, AWS"}
          className="input font-mono text-xs"
        />
        <p className="text-xs text-textFaint mt-1">
          One category per line as <span className="font-mono">Label: a, b, c</span>, or just a plain
          comma-separated list — templates handle both.
        </p>
      </section>

      {/* Experience */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold">Experience</h3>
          <button
            type="button"
            onClick={() => set("experience", [...data.experience, emptyExperience()])}
            className="text-xs text-accent-light hover:underline"
          >
            + add role
          </button>
        </div>
        <div className="space-y-4">
          {data.experience.map((exp) => (
            <div key={exp.id} className="border border-line rounded-md p-3 bg-surface2">
              <div className="flex justify-between items-start mb-2">
                <div className="grid sm:grid-cols-2 gap-2 flex-1">
                  <input value={exp.role} onChange={(e) => updateExperience(exp.id, { role: e.target.value })} placeholder="Role" className="input text-sm py-1.5" />
                  <input value={exp.company} onChange={(e) => updateExperience(exp.id, { company: e.target.value })} placeholder="Company" className="input text-sm py-1.5" />
                  <input value={exp.location} onChange={(e) => updateExperience(exp.id, { location: e.target.value })} placeholder="Location" className="input text-sm py-1.5" />
                  <div className="flex gap-2">
                    <input value={exp.startDate} onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })} placeholder="Start" className="input text-sm py-1.5" />
                    <input value={exp.endDate} onChange={(e) => updateExperience(exp.id, { endDate: e.target.value })} placeholder="End / Present" className="input text-sm py-1.5" />
                  </div>
                </div>
                <RemoveButton onClick={() => set("experience", data.experience.filter((e) => e.id !== exp.id))} />
              </div>
              <BulletsEditor bullets={exp.bullets} onChange={(bullets) => updateExperience(exp.id, { bullets })} />
            </div>
          ))}
          {data.experience.length === 0 && <p className="text-xs text-textFaint">No experience added yet.</p>}
        </div>
      </section>

      {/* Projects */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold">Projects</h3>
          <button
            type="button"
            onClick={() => set("projects", [...data.projects, emptyProject()])}
            className="text-xs text-accent-light hover:underline"
          >
            + add project
          </button>
        </div>
        <div className="space-y-4">
          {data.projects.map((proj) => (
            <div key={proj.id} className="border border-line rounded-md p-3 bg-surface2">
              <div className="flex justify-between items-start mb-2">
                <div className="grid sm:grid-cols-3 gap-2 flex-1">
                  <input value={proj.name} onChange={(e) => updateProject(proj.id, { name: e.target.value })} placeholder="Project name" className="input text-sm py-1.5" />
                  <input value={proj.date} onChange={(e) => updateProject(proj.id, { date: e.target.value })} placeholder="Date (e.g. Jan 2026)" className="input text-sm py-1.5" />
                  <input value={proj.link} onChange={(e) => updateProject(proj.id, { link: e.target.value })} placeholder="Link (optional)" className="input text-sm py-1.5" />
                </div>
                <RemoveButton onClick={() => set("projects", data.projects.filter((p) => p.id !== proj.id))} />
              </div>
              <input
                value={proj.description}
                onChange={(e) => updateProject(proj.id, { description: e.target.value })}
                placeholder="Tech stack or one-line description"
                className="input text-sm py-1.5 mb-1"
              />
              <BulletsEditor bullets={proj.bullets} onChange={(bullets) => updateProject(proj.id, { bullets })} />
            </div>
          ))}
          {data.projects.length === 0 && <p className="text-xs text-textFaint">No projects added yet.</p>}
        </div>
      </section>

      {/* Education */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold">Education</h3>
          <button
            type="button"
            onClick={() => set("education", [...data.education, emptyEducation()])}
            className="text-xs text-accent-light hover:underline"
          >
            + add school
          </button>
        </div>
        <div className="space-y-4">
          {data.education.map((edu) => (
            <div key={edu.id} className="border border-line rounded-md p-3 bg-surface2">
              <div className="flex justify-between items-start mb-2">
                <div className="grid sm:grid-cols-2 gap-2 flex-1">
                  <input value={edu.school} onChange={(e) => updateEducation(edu.id, { school: e.target.value })} placeholder="School" className="input text-sm py-1.5" />
                  <input value={edu.degree} onChange={(e) => updateEducation(edu.id, { degree: e.target.value })} placeholder="Degree" className="input text-sm py-1.5" />
                  <input value={edu.location} onChange={(e) => updateEducation(edu.id, { location: e.target.value })} placeholder="Location" className="input text-sm py-1.5" />
                  <div className="flex gap-2">
                    <input value={edu.startDate} onChange={(e) => updateEducation(edu.id, { startDate: e.target.value })} placeholder="Start" className="input text-sm py-1.5" />
                    <input value={edu.endDate} onChange={(e) => updateEducation(edu.id, { endDate: e.target.value })} placeholder="End" className="input text-sm py-1.5" />
                  </div>
                </div>
                <RemoveButton onClick={() => set("education", data.education.filter((e) => e.id !== edu.id))} />
              </div>
              <input
                value={edu.details}
                onChange={(e) => updateEducation(edu.id, { details: e.target.value })}
                placeholder="GPA, honors, relevant coursework (optional)"
                className="input text-sm py-1.5"
              />
            </div>
          ))}
          {data.education.length === 0 && <p className="text-xs text-textFaint">No education added yet.</p>}
        </div>
      </section>
    </div>
  );
}
