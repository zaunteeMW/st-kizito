/**
 * Shared file-upload utilities: validation, type detection, and reading.
 * Supports PDF, Word (.doc/.docx), PowerPoint (.ppt/.pptx).
 */

export const MAX_UPLOAD_BYTES = 200 * 1024 * 1024; // 200 MB

export type DocKind = "pdf" | "docx" | "doc" | "pptx" | "ppt";

const EXT_TO_KIND: Record<string, DocKind> = {
  pdf: "pdf",
  docx: "docx",
  doc: "doc",
  pptx: "pptx",
  ppt: "ppt",
};

const MIME_TO_KIND: Record<string, DocKind> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
};

export const ACCEPT_DOC_UPLOADS =
  ".pdf,.doc,.docx,.ppt,.pptx," +
  "application/pdf,application/msword," +
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document," +
  "application/vnd.ms-powerpoint," +
  "application/vnd.openxmlformats-officedocument.presentationml.presentation";

export function getDocKind(nameOrMime: string): DocKind | null {
  const lower = nameOrMime.toLowerCase();
  const ext = lower.split(".").pop() || "";
  if (EXT_TO_KIND[ext]) return EXT_TO_KIND[ext];
  if (MIME_TO_KIND[lower]) return MIME_TO_KIND[lower];
  return null;
}

export function detectFileKind(file: File): DocKind | null {
  return getDocKind(file.type) || getDocKind(file.name);
}

export interface FileValidation {
  ok: boolean;
  error?: string;
  kind?: DocKind;
}

export function validateUpload(file: File, maxBytes = MAX_UPLOAD_BYTES): FileValidation {
  const kind = detectFileKind(file);
  if (!kind) {
    return { ok: false, error: "Unsupported file type. Use PDF, Word (.doc/.docx) or PowerPoint (.ppt/.pptx)." };
  }
  if (file.size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    return { ok: false, error: `File exceeds ${mb} MB limit` };
  }
  return { ok: true, kind };
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}
