/**
 * Extracts plain text from an uploaded resume file.
 *
 * Supports PDF (.pdf), Word (.docx), and plain text (.txt). Legacy binary
 * .doc files are not supported by any pure-JS library reliably — ask users
 * to save as .docx or .pdf instead (most word processors can do this from
 * "Save As").
 */

export function isPdf(mime: string, filename: string) {
  return mime === "application/pdf" || filename.toLowerCase().endsWith(".pdf");
}

export function isDocx(mime: string, filename: string) {
  return (
    mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    filename.toLowerCase().endsWith(".docx")
  );
}

function isLegacyDoc(filename: string) {
  return filename.toLowerCase().endsWith(".doc");
}

export async function extractTextFromFile(
  buffer: Buffer,
  mime: string,
  filename: string
): Promise<string> {
  if (isLegacyDoc(filename) && !isDocx(mime, filename)) {
    throw new Error(
      "Legacy .doc files aren't supported — please re-save as .docx or .pdf and upload again."
    );
  }

  if (isPdf(mime, filename)) {
    // Import the inner lib file directly (not the package's index.js), which
    // avoids a well-known bundling issue where pdf-parse's entry point tries
    // to read a bundled test PDF when it detects it's not being run as a
    // required dependency in some build setups.
    const mod = await import("pdf-parse/lib/pdf-parse.js");
    const pdfParse = (mod as unknown as { default?: typeof mod }).default ?? mod;
    const result = await (pdfParse as unknown as (b: Buffer) => Promise<{ text: string }>)(buffer);
    return result.text.trim();
  }

  if (isDocx(mime, filename)) {
    const mod = await import("mammoth");
    const mammoth = (mod as unknown as { default?: typeof mod }).default ?? mod;
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  // Fallback: treat as plain text
  return buffer.toString("utf-8").trim();
}

export function guessMimeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".docx"))
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (lower.endsWith(".doc")) return "application/msword";
  return "text/plain";
}

/**
 * Converts a DOCX buffer into sanitized HTML for direct display in the
 * browser. Browsers can't preview .docx natively (unlike PDFs), so this is
 * how the resume page shows something that actually looks like the original
 * document instead of a plain-text dump.
 *
 * The output is sanitized before it's ever stored or rendered, since this
 * HTML gets shown to *other* users viewing a public resume — never trust
 * user-uploaded content to be safe HTML on its own.
 */
export async function docxToSafeHtml(buffer: Buffer): Promise<string> {
  const mod = await import("mammoth");
  const mammoth = (mod as unknown as { default?: typeof mod }).default ?? mod;
  const { value: rawHtml } = await mammoth.convertToHtml({ buffer });

  const sanitizeMod = await import("sanitize-html");
  // ESM/CJS interop: depending on the bundler this resolves to the namespace
  // object (callable on `.default`) or straight to the CJS export (callable
  // itself). Narrowing back to the module's own type keeps the call site typed
  // instead of falling through to the non-callable union of both shapes.
  type SanitizeFn = (typeof sanitizeMod)["default"];
  const sanitizeHtml: SanitizeFn = sanitizeMod.default ?? (sanitizeMod as unknown as SanitizeFn);

  return sanitizeHtml(rawHtml, {
    allowedTags: [
      "p", "br", "strong", "em", "u", "s", "ul", "ol", "li",
      "h1", "h2", "h3", "h4", "h5", "h6", "a", "span", "table",
      "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: { a: ["href", "target", "rel"] },
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" },
      }),
    },
  });
}
