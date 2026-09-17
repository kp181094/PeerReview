import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { createElement, type ReactElement } from "react";
import { getTemplate } from "./templates";
import type { ResumeData } from "./types";

/**
 * Renders a resume to a PDF Buffer server-side, using the exact same
 * template component the browser's live preview uses (see
 * components/resume-builder/LivePreview.tsx) — same source, so the
 * download can never drift from what was previewed.
 */
export async function renderResumeToPdf(templateId: string, data: ResumeData): Promise<Buffer> {
  const template = getTemplate(templateId);
  if (!template) throw new Error(`Unknown template: ${templateId}`);

  // The template components each render their own <Document>; the cast just
  // tells renderToBuffer's types that (it only sees ComponentType<{data}>).
  const element = createElement(template.component, { data }) as ReactElement<DocumentProps>;
  return renderToBuffer(element);
}
