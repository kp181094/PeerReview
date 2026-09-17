/**
 * Shared, template-agnostic helpers for the PDF resume templates.
 *
 * Every template renders from the same `ResumeData`, so the little bits of
 * logic that make output look professional — turning a bare "linkedin.com/in/x"
 * into a real clickable link, formatting a date range consistently, and
 * splitting a skills string into labelled categories the way an actual
 * engineering resume does — live here once instead of being re-derived
 * (and drifting) in five files.
 */

/** A skills category, e.g. { label: "Languages", items: ["TypeScript", "Go"] }. */
export interface SkillGroup {
  label: string | null;
  items: string[];
}

function splitItems(s: string): string[] {
  return s
    .split(/[,•|]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

/**
 * Parses the free-text skills field into categories.
 *
 * - "Languages: TypeScript, Go\nTools: Docker, AWS"  -> two labelled groups
 * - "React, TypeScript, GraphQL"                     -> one unlabelled group
 *
 * Segments are separated by a newline or a semicolon; a leading
 * "Word Word:" turns that segment into a labelled category. If no segment
 * has a label, everything collapses back to a single flat list so plain
 * comma-separated input keeps working exactly as before.
 */
export function parseSkillGroups(raw: string): SkillGroup[] {
  const text = (raw || "").trim();
  if (!text) return [];

  const segments = text
    .split(/\r?\n|;/)
    .map((s) => s.trim())
    .filter(Boolean);

  const groups: SkillGroup[] = segments.map((seg) => {
    const m = seg.match(/^([A-Za-z][A-Za-z0-9 /&+.-]{0,28}):\s*(.+)$/);
    return m
      ? { label: m[1].trim(), items: splitItems(m[2]) }
      : { label: null, items: splitItems(seg) };
  });

  if (groups.every((g) => g.label === null)) {
    return [{ label: null, items: groups.flatMap((g) => g.items) }];
  }
  return groups.filter((g) => g.items.length > 0);
}

/** Flat list of every skill, regardless of how it was grouped. */
export function flatSkills(raw: string): string[] {
  return parseSkillGroups(raw).flatMap((g) => g.items);
}

/**
 * Normalizes a user-entered URL/handle into something usable as a link
 * target: "linkedin.com/in/x" -> "https://linkedin.com/in/x", while
 * leaving real URLs and mailto:/tel: alone.
 */
export function ensureHref(value: string): string {
  const v = (value || "").trim();
  if (!v) return "";
  if (/^(https?:|mailto:|tel:)/i.test(v)) return v;
  if (/^www\./i.test(v)) return `https://${v}`;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(v)) return `https://${v}`;
  return v;
}

/** Display form of a URL — no scheme, no "www.", no trailing slash. */
export function displayUrl(value: string): string {
  return (value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
}

export function emailHref(value: string): string {
  const v = (value || "").trim();
  return v ? `mailto:${v}` : "";
}

export function telHref(value: string): string {
  const v = (value || "").replace(/[^\d+]/g, "");
  return v ? `tel:${v}` : "";
}

/** "Jun 2022 – Present", "2019 – 2022", or whichever side is filled in. */
export function formatRange(start: string, end: string, sep = " – "): string {
  const s = (start || "").trim();
  const e = (end || "").trim();
  if (s && e) return `${s}${sep}${e}`;
  return s || e || "";
}

export interface ContactItem {
  text: string;
  href: string;
}

/**
 * The header contact entries in a stable order, each with a display string
 * and (where it makes sense) a link target. Empty fields are dropped.
 */
export function contactItems(data: {
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
}): ContactItem[] {
  const items: ContactItem[] = [];
  if (data.email) items.push({ text: data.email.trim(), href: emailHref(data.email) });
  if (data.phone) items.push({ text: data.phone.trim(), href: telHref(data.phone) });
  if (data.location) items.push({ text: data.location.trim(), href: "" });
  if (data.linkedin) items.push({ text: displayUrl(data.linkedin), href: ensureHref(data.linkedin) });
  if (data.github) items.push({ text: displayUrl(data.github), href: ensureHref(data.github) });
  if (data.website) items.push({ text: displayUrl(data.website), href: ensureHref(data.website) });
  return items;
}
