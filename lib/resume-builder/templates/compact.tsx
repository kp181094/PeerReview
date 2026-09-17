import React from "react";
import { Document, Page, Text, View, Link, StyleSheet } from "@react-pdf/renderer";
import type { ResumeData } from "../types";
import {
  contactItems,
  parseSkillGroups,
  formatRange,
  ensureHref,
  displayUrl,
} from "./helpers";

/**
 * Compact — deliberately plain: one column, standard fonts, pure black on
 * white, no rules of color, no graphics, tight spacing. This is the one to
 * pick when a posting says "simple formatting," when you don't know what
 * will parse it first, or when you just want to fit more on one page.
 * Everything here is chosen to survive an aggressive ATS text extraction.
 */

const INK = "#000000";
const SUB = "#222222";

const s = StyleSheet.create({
  page: {
    paddingVertical: 40,
    paddingHorizontal: 44,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: INK,
    lineHeight: 1.35,
  },

  name: { fontSize: 15, fontFamily: "Helvetica-Bold", lineHeight: 1.2 },
  contactLine: { fontSize: 9, color: SUB, marginTop: 4 },
  contactLink: { color: SUB, textDecoration: "none" },

  sectionTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginTop: 12,
    marginBottom: 4,
    borderBottomWidth: 0.75,
    borderBottomColor: INK,
    paddingBottom: 2,
  },

  entry: { marginBottom: 6 },
  entryHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  entryTitle: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  entrySub: { fontSize: 9, color: SUB },
  entryDate: { fontSize: 9, color: SUB },

  bulletRow: { flexDirection: "row", marginTop: 1.5, paddingRight: 4 },
  bulletDot: { width: 10, fontSize: 9 },
  bulletText: { flex: 1, fontSize: 9, lineHeight: 1.35 },

  summary: { fontSize: 9, lineHeight: 1.4 },
  skillRow: { fontSize: 9, marginBottom: 2, lineHeight: 1.4 },
  skillLabel: { fontFamily: "Helvetica-Bold" },

  footer: {
    position: "absolute",
    bottom: 22,
    left: 44,
    right: 44,
    textAlign: "center",
    fontSize: 7.5,
    color: SUB,
  },
});

function Bullets({ items }: { items: string[] }) {
  return (
    <>
      {items.filter(Boolean).map((b, i) => (
        <View key={i} style={s.bulletRow}>
          <Text style={s.bulletDot}>-</Text>
          <Text style={s.bulletText}>{b}</Text>
        </View>
      ))}
    </>
  );
}

export default function CompactTemplate({ data }: { data: ResumeData }) {
  const contacts = contactItems(data);
  const skillGroups = parseSkillGroups(data.skills);
  const grouped = skillGroups.some((g) => g.label);

  return (
    <Document
      title={`${data.fullName || "Resume"}${data.title ? " — " + data.title : ""}`}
      author={data.fullName || undefined}
    >
      <Page size="A4" style={s.page}>
        <Text style={s.name}>
          {data.fullName || "Your Name"}
          {data.title ? `  —  ${data.title}` : ""}
        </Text>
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

        {data.summary ? (
          <View>
            <Text style={s.sectionTitle}>Summary</Text>
            <Text style={s.summary}>{data.summary}</Text>
          </View>
        ) : null}

        {data.experience.length > 0 ? (
          <View>
            <Text style={s.sectionTitle}>Experience</Text>
            {data.experience.map((exp) => (
              <View key={exp.id} style={s.entry} wrap={false}>
                <View style={s.entryHeaderRow}>
                  <Text style={s.entryTitle}>
                    {exp.role || "Role"}, {exp.company || "Company"}
                  </Text>
                  <Text style={s.entryDate}>{formatRange(exp.startDate, exp.endDate)}</Text>
                </View>
                {exp.location ? <Text style={s.entrySub}>{exp.location}</Text> : null}
                <Bullets items={exp.bullets} />
              </View>
            ))}
          </View>
        ) : null}

        {data.projects.length > 0 ? (
          <View>
            <Text style={s.sectionTitle}>Projects</Text>
            {data.projects.map((proj) => (
              <View key={proj.id} style={s.entry} wrap={false}>
                <View style={s.entryHeaderRow}>
                  <Text style={s.entryTitle}>
                    {proj.name || "Project"}
                    {proj.description ? ` — ${proj.description}` : ""}
                  </Text>
                  {proj.date ? <Text style={s.entryDate}>{proj.date}</Text> : null}
                </View>
                {proj.link ? (
                  <Link src={ensureHref(proj.link)} style={s.entrySub}>
                    {displayUrl(proj.link)}
                  </Link>
                ) : null}
                <Bullets items={proj.bullets} />
              </View>
            ))}
          </View>
        ) : null}

        {data.education.length > 0 ? (
          <View>
            <Text style={s.sectionTitle}>Education</Text>
            {data.education.map((edu) => (
              <View key={edu.id} style={s.entry} wrap={false}>
                <View style={s.entryHeaderRow}>
                  <Text style={s.entryTitle}>
                    {edu.degree || "Degree"}, {edu.school || "School"}
                  </Text>
                  <Text style={s.entryDate}>{formatRange(edu.startDate, edu.endDate)}</Text>
                </View>
                {edu.location ? <Text style={s.entrySub}>{edu.location}</Text> : null}
                {edu.details ? <Text style={s.entrySub}>{edu.details}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {skillGroups.length > 0 ? (
          <View>
            <Text style={s.sectionTitle}>Skills</Text>
            {grouped ? (
              skillGroups.map((g, i) => (
                <Text key={i} style={s.skillRow}>
                  <Text style={s.skillLabel}>{g.label}: </Text>
                  {g.items.join(", ")}
                </Text>
              ))
            ) : (
              <Text style={s.skillRow}>{skillGroups[0].items.join(", ")}</Text>
            )}
          </View>
        ) : null}

        <Text
          style={s.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            totalPages > 1 ? `${data.fullName || "Resume"}  —  Page ${pageNumber} of ${totalPages}` : ""
          }
        />
      </Page>
    </Document>
  );
}
