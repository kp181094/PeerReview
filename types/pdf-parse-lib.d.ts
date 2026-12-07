/**
 * `@types/pdf-parse` only declares the package root. `lib/parse-resume.ts`
 * imports the inner module deliberately — the package entry point runs a debug
 * branch that tries to read a bundled test PDF off disk when it decides it is
 * not being loaded as a dependency, which throws under a bundled Next build.
 * Importing `lib/pdf-parse.js` skips that branch, so this declaration just
 * gives the inner path the same shape the root export has.
 */
declare module "pdf-parse/lib/pdf-parse.js" {
  interface PdfParseResult {
    text: string;
    numpages: number;
    numrender: number;
    info: unknown;
    metadata: unknown;
    version: string;
  }

  function pdfParse(dataBuffer: Buffer): Promise<PdfParseResult>;

  export default pdfParse;
}
