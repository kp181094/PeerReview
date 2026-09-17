import React from "react";
import { Document, Page, Text, View, Link, StyleSheet } from "@react-pdf/renderer";
import type { ResumeData } from "../types";
import { TEMPLATE_COLORS as C } from "./colors";
import {
  contactItems,
  parseSkillGroups,
  flatSkills,
  formatRange,
  ensureHref,
  displayUrl,
} from "./helpers";

/**
 * Technical — a single-column layout with monospace accents (section
 * headings, dates, contact line) and a skills row rendered as pills. More
 * visual personality than Classic without tipping into a "designed" resume:
 * the body copy is still a clean sans-serif and the structure is standard,
 * so it stays readable to a recruiter and safe for an ATS.
 */

const s = StyleSheet.create({
  page: {
    paddingVertical: 36,
    paddingHorizontal: 44,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: C.ink,
    lineHeight: 1.4,
  },

  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  name: { fontSize: 19, fontFamily: "Helvetica-Bold", lineHeight: 1.15 },
  title: { fontSize: 9.5, fontFamily: "Courier", color: C.accent },

  contactRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginTop: 8, marginBottom: 4 },
  contactItem: { fontSize: 8.5, fontFamily: "Courier", color: C.muted, textDecoration: "none" },
  contactSep: { fontSize: 8.5, fontFamily: "Courier", color: C.line, marginHorizontal: 5 },

  section: { marginTop: 10 },
  sectionTitle: { fontSize: 9, fontFamily: "Courier-Bold", color: C.accent, letterSpacing: 1, textTransform: "uppercase" },
  sectionRule: { borderBottomWidth: 1, borderBottomColor: C.accentSoft, marginTop: 3, marginBottom: 6 },

  summary: { fontSize: 9.5, lineHeight: 1.5 },

  entry: { marginBottom: 7 },
  entryHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  entryTitle: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  entryCompany: { fontFamily: "Helvetica" },
  entrySubtitle: { fontSize: 8.5, color: C.muted, marginTop: 1 },
  entryDate: { fontSize: 8.5, fontFamily: "Courier", color: C.faint },
  entryLink: { fontSize: 8, fontFamily: "Courier", color: C.accent, marginTop: 1 },

  bulletRow: { flexDirection: "row", marginTop: 2, paddingRight: 4 },
  bulletDot: { width: 10, fontSize: 9, color: C.accent },
  bulletText: { flex: 1, fontSize: 9, lineHeight: 1.4 },

  skillGroupLabel: { fontSize: 8, fontFamily: "Courier-Bold", color: C.muted, marginTop: 4, marginBottom: 3 },
  pillWrap: { flexDirection: "row", flexWrap: "wrap" },
  pill: {
    fontSize: 8,
    fontFamily: "Courier",
    color: C.accent,
    backgroundColor: C.accentSoft,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 3,
    marginRight: 4,
    marginBottom: 3,
  },

  footer: {
    position: "absolute",
    bottom: 22,
    left: 44,
    right: 44,
    textAlign: "center",
    fontSize: 7.5,
    fontFamily: "Courier",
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

export default function TechnicalTemplate({ data }: { data: ResumeData }) {
  const contacts = contactItems(data);
  const skillGroups = parseSkillGroups(data.skills);
  const grouped = skillGroups.some((g) => g.label);

  return (
    <Document
      title={`${data.fullName || "Resume"}${data.title ? " — " + data.title : ""}`}
      author={data.fullName || undefined}
    >
      <Page size="A4" style={s.page}>
        <View style={s.headerRow}>
          <Text style={s.name}>{data.fullName || "Your Name"}</Text>
          {data.title ? <Text style={s.title}>{data.title}</Text> : null}
        </View>

        {contacts.length > 0 ? (
          <View style={s.contactRow}>
            {contacts.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 ? <Text style={s.contactSep}>/</Text> : null}
                {c.href ? (
                  <Link src={c.href} style={s.contactItem}>
                    {c.text}
                  </Link>
                ) : (
                  <Text style={s.contactItem}>{c.text}</Text>
                )}
              </React.Fragment>
            ))}
          </View>
        ) : null}

        {data.summary ? (
          <View style={s.section}>
            <SectionHeading>Summary</SectionHeading>
            <Text style={s.summary}>{data.summary}</Text>
          </View>
        ) : null}

        {skillGroups.length > 0 ? (
          <View style={s.section}>
            <SectionHeading>Skills</SectionHeading>
            {grouped ? (
              skillGroups.map((g, i) => (
                <View key={i}>
                  <Text style={s.skillGroupLabel}>{g.label}</Text>
                  <View style={s.pillWrap}>
                    {g.items.map((sk, j) => (
                      <Text key={j} style={s.pill}>
                        {sk}
                      </Text>
                    ))}
                  </View>
                </View>
              ))
            ) : (
              <View style={s.pillWrap}>
                {flatSkills(data.skills).map((sk, i) => (
                  <Text key={i} style={s.pill}>
                    {sk}
                  </Text>
                ))}
              </View>
            )}
          </View>
        ) : null}

        {data.experience.length > 0 ? (
          <View style={s.section}>
            <SectionHeading>Experience</SectionHeading>
            {data.experience.map((exp) => (
              <View key={exp.id} style={s.entry} wrap={false}>
                <View style={s.entryHeaderRow}>
                  <Text style={s.entryTitle}>
                    {exp.role || "Role"}
                    <Text style={s.entryCompany}>{"  ·  " + (exp.company || "Company")}</Text>
                  </Text>
                  <Text style={s.entryDate}>{formatRange(exp.startDate, exp.endDate)}</Text>
                </View>
                {exp.location ? <Text style={s.entrySubtitle}>{exp.location}</Text> : null}
                <Bullets items={exp.bullets} />
              </View>
            ))}
          </View>
        ) : null}

        {data.projects.length > 0 ? (
          <View style={s.section}>
            <SectionHeading>Projects</SectionHeading>
            {data.projects.map((proj) => (
              <View key={proj.id} style={s.entry} wrap={false}>
                <View style={s.entryHeaderRow}>
                  <Text style={s.entryTitle}>
                    {proj.name || "Project"}
                    {proj.description ? (
                      <Text style={s.entryCompany}>{"  ·  " + proj.description}</Text>
                    ) : null}
                  </Text>
                  {proj.date ? <Text style={s.entryDate}>{proj.date}</Text> : null}
                </View>
                {proj.link ? (
                  <Link src={ensureHref(proj.link)} style={s.entryLink}>
                    {displayUrl(proj.link)}
                  </Link>
                ) : null}
                <Bullets items={proj.bullets} />
              </View>
            ))}
          </View>
        ) : null}

        {data.education.length > 0 ? (
          <View style={s.section}>
            <SectionHeading>Education</SectionHeading>
            {data.education.map((edu) => (
              <View key={edu.id} style={s.entry} wrap={false}>
                <View style={s.entryHeaderRow}>
                  <Text style={s.entryTitle}>
                    {edu.degree || "Degree"}
                    <Text style={s.entryCompany}>{"  ·  " + (edu.school || "School")}</Text>
                  </Text>
                  <Text style={s.entryDate}>{formatRange(edu.startDate, edu.endDate)}</Text>
                </View>
                {edu.location ? <Text style={s.entrySubtitle}>{edu.location}</Text> : null}
                {edu.details ? <Text style={s.entrySubtitle}>{edu.details}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        <Text
          style={s.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            totalPages > 1 ? `${data.fullName || "resume"} — ${pageNumber}/${totalPages}` : ""
          }
        />
      </Page>
    </Document>
  );
}
