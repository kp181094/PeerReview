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
 * Minimal — a clean single-column layout with generous whitespace and a
 * quiet type hierarchy. The safe modern default: reads well to a human,
 * parses cleanly for an ATS, and never looks like a template.
 */

const s = StyleSheet.create({
  page: {
    paddingVertical: 34,
    paddingHorizontal: 52,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: C.ink,
    lineHeight: 1.4,
  },

  name: { fontSize: 21, fontFamily: "Helvetica-Bold", letterSpacing: 0.3, lineHeight: 1.15 },
  title: { fontSize: 11, color: C.muted, marginTop: 2 },

  contactRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginTop: 6 },
  contactItem: { fontSize: 9, color: C.muted },
  contactSep: { fontSize: 9, color: C.line, marginHorizontal: 5 },

  section: { marginTop: 10 },
  sectionTitle: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.4,
    textTransform: "uppercase",
    color: C.ink,
  },
  sectionRule: { borderBottomWidth: 0.75, borderBottomColor: C.line, marginTop: 3, marginBottom: 6 },

  summary: { fontSize: 9.5, color: C.ink, lineHeight: 1.45 },

  entry: { marginBottom: 7 },
  entryHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  entryTitle: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
  entryDate: { fontSize: 9, color: C.faint },
  entrySub: { fontSize: 9.5, color: C.muted, marginTop: 1 },
  entryLink: { fontSize: 8.5, color: C.accent, marginTop: 1 },

  bulletRow: { flexDirection: "row", marginTop: 2, paddingRight: 6 },
  bulletDot: { width: 12, fontSize: 9 },
  bulletText: { flex: 1, fontSize: 9.5, lineHeight: 1.45 },

  skillRow: { flexDirection: "row", marginBottom: 3 },
  skillLabel: { width: 96, fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  skillItems: { flex: 1, fontSize: 9.5, color: C.muted },
  skillFlat: { fontSize: 9.5, color: C.muted },

  pageNumber: {
    position: "absolute",
    bottom: 24,
    left: 52,
    right: 52,
    textAlign: "center",
    fontSize: 8,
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

export default function MinimalTemplate({ data }: { data: ResumeData }) {
  const contacts = contactItems(data);
  const skillGroups = parseSkillGroups(data.skills);
  const grouped = skillGroups.some((g) => g.label);

  return (
    <Document
      title={`${data.fullName || "Resume"}${data.title ? " — " + data.title : ""}`}
      author={data.fullName || undefined}
    >
      <Page size="A4" style={s.page}>
        <Text style={s.name}>{data.fullName || "Your Name"}</Text>
        {data.title ? <Text style={s.title}>{data.title}</Text> : null}

        {contacts.length > 0 ? (
          <View style={s.contactRow}>
            {contacts.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 ? <Text style={s.contactSep}>·</Text> : null}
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
            <Text style={s.sectionTitle}>Summary</Text>
            <View style={s.sectionRule} />
            <Text style={s.summary}>{data.summary}</Text>
          </View>
        ) : null}

        {data.experience.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Experience</Text>
            <View style={s.sectionRule} />
            {data.experience.map((exp) => (
              <View key={exp.id} style={s.entry} wrap={false}>
                <View style={s.entryHead}>
                  <Text style={s.entryTitle}>{exp.role || "Role"}</Text>
                  <Text style={s.entryDate}>{formatRange(exp.startDate, exp.endDate)}</Text>
                </View>
                <Text style={s.entrySub}>
                  {[exp.company || "Company", exp.location].filter(Boolean).join("  ·  ")}
                </Text>
                <Bullets items={exp.bullets} />
              </View>
            ))}
          </View>
        ) : null}

        {data.projects.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Projects</Text>
            <View style={s.sectionRule} />
            {data.projects.map((proj) => (
              <View key={proj.id} style={s.entry} wrap={false}>
                <View style={s.entryHead}>
                  <Text style={s.entryTitle}>
                    {proj.name || "Project"}
                    {proj.description ? (
                      <Text style={{ fontFamily: "Helvetica-Oblique", color: C.muted }}>
                        {"  —  " + proj.description}
                      </Text>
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
            <Text style={s.sectionTitle}>Education</Text>
            <View style={s.sectionRule} />
            {data.education.map((edu) => (
              <View key={edu.id} style={s.entry} wrap={false}>
                <View style={s.entryHead}>
                  <Text style={s.entryTitle}>{edu.school || "School"}</Text>
                  <Text style={s.entryDate}>{formatRange(edu.startDate, edu.endDate)}</Text>
                </View>
                <Text style={s.entrySub}>
                  {[edu.degree || "Degree", edu.location].filter(Boolean).join("  ·  ")}
                </Text>
                {edu.details ? <Text style={s.entrySub}>{edu.details}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {skillGroups.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Skills</Text>
            <View style={s.sectionRule} />
            {grouped ? (
              skillGroups.map((g, i) => (
                <View key={i} style={s.skillRow}>
                  <Text style={s.skillLabel}>{g.label}</Text>
                  <Text style={s.skillItems}>{g.items.join(", ")}</Text>
                </View>
              ))
            ) : (
              <Text style={s.skillFlat}>{skillGroups[0].items.join("  ·  ")}</Text>
            )}
          </View>
        ) : null}

        <Text
          style={s.pageNumber}
          fixed
          render={({ pageNumber, totalPages }) =>
            totalPages > 1 ? `${data.fullName || "Resume"}  —  ${pageNumber} / ${totalPages}` : ""
          }
        />
      </Page>
    </Document>
  );
}
