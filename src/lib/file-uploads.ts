/**
 * Shared file-upload utilities: validation, type detection, and reading.
 * Supports PDF, Word (.doc/.docx), PowerPoint (.ppt/.pptx).
 */

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB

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

export function getDocKind(nameOrMimeOrUrl: string): DocKind | null {
  if (!nameOrMimeOrUrl) return null;
  // data URL — extract embedded MIME
  if (nameOrMimeOrUrl.startsWith("data:")) {
    const mime = /^data:([^;,]+)/.exec(nameOrMimeOrUrl)?.[1]?.toLowerCase();
    if (mime && MIME_TO_KIND[mime]) return MIME_TO_KIND[mime];
    return null;
  }
  const lower = nameOrMimeOrUrl.toLowerCase();
  if (MIME_TO_KIND[lower]) return MIME_TO_KIND[lower];
  // strip query/hash
  const clean = lower.split(/[?#]/)[0];
  const ext = clean.includes(".") ? clean.slice(clean.lastIndexOf(".") + 1) : "";
  if (EXT_TO_KIND[ext]) return EXT_TO_KIND[ext];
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
    const gb = maxBytes / (1024 * 1024 * 1024);
    const label = gb >= 1 ? `${gb} GB` : `${Math.round(maxBytes / (1024 * 1024))} MB`;
    return { ok: false, error: `File exceeds ${label} limit` };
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
