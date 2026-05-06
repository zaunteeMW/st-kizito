import { supabase } from "@/integrations/supabase/client";
import type { DocKind } from "@/lib/file-uploads";

export interface ProcessDocumentResult {
  status: "success" | "warning" | "error";
  fileType?: DocKind;
  originalUrl?: string;
  processedUrl?: string | null;
  documentId?: string;
  message?: string;
  error?: string;
  authError?: boolean;
  retryable?: boolean;
}

/**
 * Upload + process a document through the unified `process-document` edge function.
 * Routes:
 *  - PDF  -> DOCX
 *  - PPT/PPTX -> PDF
 *  - DOC/DOCX -> stored as-is
 *
 * Requires the user to be signed in (function validates session).
 */
export async function processDocument(
  file: File,
  fileBase64: string
): Promise<ProcessDocumentResult> {
  const cleanBase64 = fileBase64.startsWith("data:")
    ? fileBase64.slice(fileBase64.indexOf(",") + 1)
    : fileBase64;

  const { data, error } = await supabase.functions.invoke("process-document", {
    body: { fileName: file.name, mimeType: file.type, fileBase64: cleanBase64 },
  });
  if (error) return { status: "error", error: error.message };
  return data as ProcessDocumentResult;
}
