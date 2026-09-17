"use client";

import { PDFViewer } from "@react-pdf/renderer";
import { getTemplate } from "@/lib/resume-builder/templates";
import type { ResumeData } from "@/lib/resume-builder/types";

export default function LivePreview({ templateId, data }: { templateId: string; data: ResumeData }) {
  const template = getTemplate(templateId);
  if (!template) return <p className="text-sm text-del">Unknown template.</p>;

  const Component = template.component;

  return (
    <PDFViewer key={templateId} width="100%" height="100%" showToolbar={false} style={{ border: "none" }}>
      <Component data={data} />
    </PDFViewer>
  );
}
