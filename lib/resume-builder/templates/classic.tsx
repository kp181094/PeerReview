import React from "react";
import { Document, Page, Text, View, Link, StyleSheet } from "@react-pdf/renderer";
import type { ResumeData } from "../types";
import { TEMPLATE_COLORS as C } from "./colors";
import {
  contactItems,
  parseSkillGroups,
  formatRange,
  ensureHref,
  displayUrl,
} from "./helpers";

/**
 * Classic — a faithful rebuild of Jake Gutierrez's resume template, the
 * most-forked software-engineering resume on Overleaf and the format a huge
 * share of recruiters already recognize on sight:
 *   - centered NAME with a single contact line beneath it
 *   - section headings in small caps with a full-width rule directly under
 *   - two-row justified entries (bold heading row + italic sub row) for
 *     education and experience
 *   - a distinct single-row heading for projects (name + stack left, date right)
 *   - a categorized Technical Skills block
 *   - tight vertical rhythm — dense on purpose, built to fit a career on one page
 */

const s = StyleSheet.create({
  page: {
    paddingTop: 30,
    paddingBottom: 34,
    paddingHorizontal: 42,
    fontFamily: "Times-Roman",
    fontSize: 10.5,
    color: C.ink,
    lineHeight: 1.3,
  },

  header: { alignItems: "center", marginBottom: 8 },
  name: { fontSize: 22, fontFamily: "Times-Bold", letterSpacing: 1.4, lineHeight: 1.15, marginBottom: 3 },
  addressLine: { fontSize: 9.5, marginTop: 1 },
  contactLine: { fontSize: 9.5, marginTop: 2 },
  contactLink: { color: C.ink, textDecoration: "none" },

  section: { marginBottom: 8 },
  sectionTitle: { fontSize: 11, fontFamily: "Times-Bold", textTransform: "uppercase", letterSpacing: 1 },
  sectionRule: { borderBottomWidth: 1, borderBottomColor: C.ink, marginTop: 2, marginBottom: 5 },

  entry: { marginBottom: 6 },
  subRow: { flexDirection: "row", justifyContent: "space-between" },
  boldLeft: { fontSize: 10.5, fontFamily: "Times-Bold" },
  boldRight: { fontSize: 10, fontFamily: "Times-Bold" },
  italicLeft: { fontSize: 10, fontFamily: "Times-Italic" },
  italicRight: { fontSize: 10, fontFamily: "Times-Italic" },

  projectRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  projectNameLine: { fontSize: 10.5, flex: 1, paddingRight: 8 },
  projectName: { fontFamily: "Times-Bold" },
  projectStack: { fontFamily: "Times-Italic" },
  projectDate: { fontSize: 10, fontFamily: "Times-Bold" },
  projectLink: { fontSize: 8.5, fontFamily: "Times-Italic", color: C.muted, marginTop: 1 },

  bulletRow: { flexDirection: "row", marginTop: 2, paddingLeft: 6, paddingRight: 4 },
  bulletDot: { width: 10, fontSize: 9 },
  bulletText: { flex: 1, fontSize: 9.5, lineHeight: 1.35 },

  skillLine: { fontSize: 9.5, marginBottom: 2, lineHeight: 1.35 },
  skillLabel: { fontFamily: "Times-Bold" },

  pageNumber: {
    position: "absolute",
    bottom: 18,
    left: 42,
    right: 42,
    textAlign: "center",
    fontSize: 8,
    fontFamily: "Times-Roman",
    color: C.faint,
  },
});

function Bullets({ items }: { items: string[] }) {
  return (
    <>
      {items.filter(Boolean).map((b, i) => (
        <View key={i} style={s.bulletRow}>
          <Text style={s.bulletDot}>•</Text>
          <Text style={s.bulletText}>{b}</Text>
        </View>
      ))}
    </>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Text style={s.sectionTitle}>{children}</Text>
      <View style={s.sectionRule} />
    </>
  );
}

export default function ClassicTemplate({ data }: { data: ResumeData }) {
  const contacts = contactItems({ ...data, location: "" }); // address shown on its own line
  const skillGroups = parseSkillGroups(data.skills);
  const grouped = skillGroups.some((g) => g.label);

  return (
    <Document
      title={`${data.fullName || "Resume"}${data.title ? " — " + data.title : ""}`}
      author={data.fullName || undefined}
    >
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.name}>{(data.fullName || "Your Name").toUpperCase()}</Text>
          {data.location ? <Text style={s.addressLine}>{data.location}</Text> : null}
          {contacts.length > 0 ? (
            <Text style={s.contactLine}>
              {contacts.map((c, i) => (
                <React.Fragment key={i}>
                  {i > 0 ? "  |  " : ""}
                  {c.href ? (
                    <Link src={c.href} style={s.contactLink}>
                      {c.text}
                    </Link>
                  ) : (
                    c.text
                  )}
                </React.Fragment>
              ))}
            </Text>
          ) : null}
        </View>

        {/* Summary — not in the original template, but common enough that
            dropping it hurts more resumes than the strict replica helps.
            Kept understated to match. */}
        {data.summary ? (
          <View style={s.section}>
            <SectionHeading>Summary</SectionHeading>
            <Text style={{ fontSize: 9.5, lineHeight: 1.4 }}>{data.summary}</Text>
          </View>
        ) : null}

        {/* Education */}
        {data.education.length > 0 ? (
          <View style={s.section}>
            <SectionHeading>Education</SectionHeading>
            {data.education.map((edu) => (
              <View key={edu.id} style={s.entry} wrap={false}>
                <View style={s.subRow}>
                  <Text style={s.boldLeft}>{edu.school || "School"}</Text>
                  <Text style={s.boldRight}>{formatRange(edu.startDate, edu.endDate)}</Text>
                </View>
                <View style={s.subRow}>
                  <Text style={s.italicLeft}>{edu.degree || "Degree"}</Text>
                  <Text style={s.italicRight}>{edu.location}</Text>
                </View>
                {edu.details ? (
                  <View style={s.bulletRow}>
                    <Text style={s.bulletDot}>•</Text>
                    <Text style={s.bulletText}>{edu.details}</Text>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Experience */}
        {data.experience.length > 0 ? (
          <View style={s.section}>
            <SectionHeading>Experience</SectionHeading>
            {data.experience.map((exp) => (
              <View key={exp.id} style={s.entry} wrap={false}>
                <View style={s.subRow}>
                  <Text style={s.boldLeft}>{exp.company || "Company"}</Text>
                  <Text style={s.boldRight}>{formatRange(exp.startDate, exp.endDate)}</Text>
                </View>
                <View style={s.subRow}>
                  <Text style={s.italicLeft}>{exp.role || "Role"}</Text>
                  <Text style={s.italicRight}>{exp.location}</Text>
                </View>
                <Bullets items={exp.bullets} />
              </View>
            ))}
          </View>
        ) : null}

        {/* Projects — single-row heading, distinct from the two-row pattern */}
        {data.projects.length > 0 ? (
          <View style={s.section}>
            <SectionHeading>Projects</SectionHeading>
            {data.projects.map((proj) => (
              <View key={proj.id} style={s.entry} wrap={false}>
                <View style={s.projectRow}>
                  <Text style={s.projectNameLine}>
                    <Text style={s.projectName}>{proj.name || "Project"}</Text>
                    {proj.description ? (
                      <Text style={s.projectStack}>{"  |  " + proj.description}</Text>
                    ) : null}
                  </Text>
                  {proj.date ? <Text style={s.projectDate}>{proj.date}</Text> : null}
                </View>
                {proj.link ? (
                  <Link src={ensureHref(proj.link)} style={s.projectLink}>
                    {displayUrl(proj.link)}
                  </Link>
                ) : null}
                <Bullets items={proj.bullets} />
              </View>
            ))}
          </View>
        ) : null}

        {/* Technical Skills — categorized block, one line per category */}
        {skillGroups.length > 0 ? (
          <View style={s.section}>
            <SectionHeading>Technical Skills</SectionHeading>
            {grouped ? (
              skillGroups.map((g, i) => (
                <Text key={i} style={s.skillLine}>
                  <Text style={s.skillLabel}>{g.label}: </Text>
                  {g.items.join(", ")}
                </Text>
              ))
            ) : (
              <Text style={s.skillLine}>
                <Text style={s.skillLabel}>Skills: </Text>
                {skillGroups[0].items.join(", ")}
              </Text>
            )}
          </View>
        ) : null}

        <Text
          style={s.pageNumber}
          fixed
          render={({ pageNumber, totalPages }) =>
            totalPages > 1 ? `${data.fullName || "Resume"} — ${pageNumber} / ${totalPages}` : ""
          }
        />
      </Page>
    </Document>
  );
}
