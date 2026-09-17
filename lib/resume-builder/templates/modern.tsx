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
 * Modern — a two-column layout with a colored sidebar carrying contact,
 * skills, and education, and the main column carrying the narrative
 * (summary, experience, projects). Common in design, product, and
 * marketing-adjacent engineering roles where a bit of visual structure is
 * expected. The sidebar is painted by a page-height fixed band so the color
 * runs to the bottom edge even when the resume spills onto a second page.
 */

const SIDEBAR_WIDTH = "33%";
const SIDE_TEXT = "#E9E6F6";

const s = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9.5, color: C.ink },

  // Full-height background band behind the sidebar column.
  sidebarBand: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    backgroundColor: C.accent,
  },

  row: { flexDirection: "row" },
  sidebar: { width: SIDEBAR_WIDTH, paddingVertical: 30, paddingHorizontal: 20 },
  main: { width: "67%", paddingVertical: 30, paddingHorizontal: 26 },

  name: { fontSize: 17, fontFamily: "Helvetica-Bold", color: "#FFFFFF", lineHeight: 1.15 },
  title: { fontSize: 9.5, color: SIDE_TEXT, marginTop: 3, marginBottom: 4 },

  sideSectionTitle: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1.1,
    color: "#FFFFFF",
    marginTop: 18,
    marginBottom: 6,
  },
  sideText: { fontSize: 8.5, color: SIDE_TEXT, marginBottom: 3, lineHeight: 1.4 },
  sideLink: { fontSize: 8.5, color: SIDE_TEXT, textDecoration: "none", marginBottom: 3 },
  sideStrong: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: "#FFFFFF", marginBottom: 1 },
  sideGroupLabel: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
    marginTop: 5,
    marginBottom: 2,
  },

  mainSectionTitle: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: C.accent,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 7,
  },
  mainSection: { marginBottom: 15 },
  summary: { fontSize: 9.5, lineHeight: 1.5 },

  entry: { marginBottom: 10 },
  entryHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  entryTitle: { fontSize: 10, fontFamily: "Helvetica-Bold" },
  entrySub: { fontSize: 9, color: C.muted, marginTop: 1 },
  entryDate: { fontSize: 8.5, color: C.faint },
  entryLink: { fontSize: 8, color: C.accent, marginTop: 1 },

  bulletRow: { flexDirection: "row", marginTop: 2.5, paddingRight: 4 },
  bulletDot: { width: 10, fontSize: 9, color: C.accent },
  bulletText: { flex: 1, fontSize: 9, lineHeight: 1.4 },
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

export default function ModernTemplate({ data }: { data: ResumeData }) {
  const contacts = contactItems(data);
  const skillGroups = parseSkillGroups(data.skills);
  const grouped = skillGroups.some((g) => g.label);

  return (
    <Document
      title={`${data.fullName || "Resume"}${data.title ? " — " + data.title : ""}`}
      author={data.fullName || undefined}
    >
      <Page size="A4" style={s.page}>
        <View style={s.sidebarBand} fixed />

        <View style={s.row}>
          {/* Sidebar */}
          <View style={s.sidebar}>
            <Text style={s.name}>{data.fullName || "Your Name"}</Text>
            {data.title ? <Text style={s.title}>{data.title}</Text> : null}

            {contacts.length > 0 ? (
              <>
                <Text style={s.sideSectionTitle}>Contact</Text>
                {contacts.map((c, i) =>
                  c.href ? (
                    <Link key={i} src={c.href} style={s.sideLink}>
                      {c.text}
                    </Link>
                  ) : (
                    <Text key={i} style={s.sideText}>
                      {c.text}
                    </Text>
                  )
                )}
              </>
            ) : null}

            {skillGroups.length > 0 ? (
              <>
                <Text style={s.sideSectionTitle}>Skills</Text>
                {grouped ? (
                  skillGroups.map((g, i) => (
                    <View key={i}>
                      <Text style={s.sideGroupLabel}>{g.label}</Text>
                      <Text style={s.sideText}>{g.items.join(", ")}</Text>
                    </View>
                  ))
                ) : (
                  skillGroups[0].items.map((sk, i) => (
                    <Text key={i} style={s.sideText}>
                      • {sk}
                    </Text>
                  ))
                )}
              </>
            ) : null}

            {data.education.length > 0 ? (
              <>
                <Text style={s.sideSectionTitle}>Education</Text>
                {data.education.map((edu) => (
                  <View key={edu.id} style={{ marginBottom: 8 }}>
                    <Text style={s.sideStrong}>{edu.degree || "Degree"}</Text>
                    <Text style={s.sideText}>{edu.school || "School"}</Text>
                    <Text style={s.sideText}>{formatRange(edu.startDate, edu.endDate)}</Text>
                    {edu.details ? <Text style={s.sideText}>{edu.details}</Text> : null}
                  </View>
                ))}
              </>
            ) : null}
          </View>

          {/* Main column */}
          <View style={s.main}>
            {data.summary ? (
              <View style={s.mainSection}>
                <Text style={s.mainSectionTitle}>Summary</Text>
                <Text style={s.summary}>{data.summary}</Text>
              </View>
            ) : null}

            {data.experience.length > 0 ? (
              <View style={s.mainSection}>
                <Text style={s.mainSectionTitle}>Experience</Text>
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
              <View style={s.mainSection}>
                <Text style={s.mainSectionTitle}>Projects</Text>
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
          </View>
        </View>
      </Page>
    </Document>
  );
}
