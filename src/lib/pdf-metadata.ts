import * as pdfjsLib from "pdfjs-dist";

// Use the bundled worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`;

export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  year?: string;
  keywords?: string;
}

export async function extractPdfMetadata(dataUrl: string): Promise<PdfMetadata> {
  try {
    const binary = atob(dataUrl.split(",")[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

    const doc = await pdfjsLib.getDocument({ data: bytes }).promise;
    const meta = await doc.getMetadata();
    const info = meta.info as Record<string, unknown> | null;

    const result: PdfMetadata = {};
    if (info) {
      if (typeof info.Title === "string" && info.Title.trim()) result.title = info.Title.trim();
      if (typeof info.Author === "string" && info.Author.trim()) result.author = info.Author.trim();
      if (typeof info.Subject === "string" && info.Subject.trim()) result.subject = info.Subject.trim();
      if (typeof info.Keywords === "string" && info.Keywords.trim()) result.keywords = info.Keywords.trim();
    }
    doc.destroy();
    return result;
  } catch {
    return {};
  }
}

export function parseFilenameHints(filename: string): { subject?: string; year?: string; form?: string; term?: string; title?: string } {
  const name = filename.replace(/\.pdf$/i, "").replace(/[_\-]+/g, " ");
  const result: { subject?: string; year?: string; form?: string; term?: string; title?: string } = {};

  // Extract year (4 digits between 1990-2030)
  const yearMatch = name.match(/\b(19\d{2}|20[0-3]\d)\b/);
  if (yearMatch) result.year = yearMatch[1];

  // Extract form
  const formMatch = name.match(/form\s*([1-4])/i);
  if (formMatch) result.form = `Form ${formMatch[1]}`;

  // Extract term/type
  if (/\bmsce\b/i.test(name)) result.term = "MSCE";
  else if (/\bjce\b/i.test(name)) result.term = "JCE";
  else if (/\bmock\b/i.test(name)) result.term = "Mock";
  else if (/\bmid.?term\b/i.test(name)) result.term = "Mid-Term";

  // Use cleaned name as title hint
  result.title = name.replace(/\b(form\s*[1-4]|msce|jce|mock|mid.?term|19\d{2}|20[0-3]\d|paper\s*\d*|p[12]|pre)\b/gi, "").replace(/\s{2,}/g, " ").trim();
  if (result.title) result.subject = result.title;

  return result;
}
