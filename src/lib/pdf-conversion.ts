import { supabase } from "@/integrations/supabase/client";
import type { DocKind } from "@/lib/file-uploads";

/**
 * Client-side document conversion cache & background queue.
 * - Cache stored in localStorage keyed by SHA-256 of input + target format.
 * - Conversion happens via the `convert-document` edge function (ConvertAPI).
 * - Failures recorded; original file used as fallback.
 */

const CACHE_KEY = "doc_conv_cache_v2";
const ERRORS_KEY = "pdf_docx_errors_v1";

type Cache = Record<string, string>; // hash -> data URL
type ErrorEntry = { hash: string; fileName: string; error: string; at: number };

function readCache(): Cache {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}"); } catch { return {}; }
}
function writeCache(c: Cache) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(c)); } catch (e) { console.warn("doc cache full", e); }
}

export function getConversionErrors(): ErrorEntry[] {
  try { return JSON.parse(localStorage.getItem(ERRORS_KEY) || "[]"); } catch { return []; }
}
function recordError(entry: ErrorEntry) {
  const list = getConversionErrors().filter(e => e.hash !== entry.hash);
  list.unshift(entry);
  localStorage.setItem(ERRORS_KEY, JSON.stringify(list.slice(0, 50)));
}
export function clearConversionError(hash: string) {
  const list = getConversionErrors().filter(e => e.hash !== hash);
  localStorage.setItem(ERRORS_KEY, JSON.stringify(list));
}

export async function hashString(s: string): Promise<string> {
  const buf = new TextEncoder().encode(s);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function cacheKey(input: string, to: string): Promise<string> {
  return `${await hashString(input)}::${to}`;
}

export function getCachedDocx(hash: string): string | null {
  // Back-compat: callers pass raw input hash and expect docx.
  const c = readCache();
  return c[`${hash}::docx`] || null;
}

export function getCached(hash: string, to: DocKind): string | null {
  return readCache()[`${hash}::${to}`] || null;
}

const MIME: Record<DocKind, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ppt: "application/vnd.ms-powerpoint",
};

function stripDataPrefix(dataUrl: string): string {
  const i = dataUrl.indexOf(",");
  return i >= 0 ? dataUrl.slice(i + 1) : dataUrl;
}

const inFlight = new Map<string, Promise<string | null>>();

async function toBase64(url: string): Promise<string> {
  if (url.startsWith("data:")) return stripDataPrefix(url);
  const blob = await (await fetch(url)).blob();
  return new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(stripDataPrefix(r.result as string));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}

/** Generic converter: from -> to (e.g. pdf -> docx, pptx -> pdf). */
export async function convertDocument(
  sourceUrl: string,
  fileName: string,
  from: DocKind,
  to: DocKind,
  opts: { maxRetries?: number } = {}
): Promise<string | null> {
  if (!sourceUrl) return null;
  if (from === to) return sourceUrl;
  if (isAuthHalted()) return null;

  const key = await cacheKey(sourceUrl, to);
  const cached = readCache()[key];
  if (cached) return cached;
  if (inFlight.has(key)) return inFlight.get(key)!;

  const maxRetries = opts.maxRetries ?? 3;

  const task = (async () => {
    try {
      const base64 = await toBase64(sourceUrl);
      let lastErr = "Unknown error";

      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        if (isAuthHalted()) { lastErr = "Auth halted"; break; }
        try {
          const { data, error } = await supabase.functions.invoke("convert-document", {
            body: { fileName, fileBase64: base64, from, to },
          });
          if (error) throw new Error(error.message);

          if (data?.authError) {
            setAuthHalted(data.error || "Invalid ConvertAPI credentials");
            recordError({ hash: key, fileName, error: `AUTH: ${data.error}`, at: Date.now() });
            return null;
          }
          if (data?.error || !data?.fileBase64) {
            lastErr = data?.error || "Empty response";
            if (data?.retryable === false) break;
            if (attempt < maxRetries) await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
            continue;
          }

          const dataUrl = `data:${MIME[to]};base64,${data.fileBase64}`;
          const cache = readCache();
          cache[key] = dataUrl;
          writeCache(cache);
          clearConversionError(key);
          return dataUrl;
        } catch (err) {
          lastErr = err instanceof Error ? err.message : String(err);
          if (attempt < maxRetries) await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
        }
      }

      console.warn(`Doc conversion failed (${from}->${to}) for`, fileName, lastErr);
      recordError({ hash: key, fileName, error: lastErr, at: Date.now() });
      return null;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, task);
  return task;
}

/** Back-compat: PDF -> DOCX (used by Read Mode for PDFs). */
export async function convertPdfToDocx(
  pdfUrl: string,
  fileName = "document.pdf",
  opts: { maxRetries?: number } = {}
): Promise<string | null> {
  return convertDocument(pdfUrl, fileName, "pdf", "docx", opts);
}

/** Convert any supported doc to PDF (used for download). */
export async function convertToPdf(
  sourceUrl: string,
  fileName: string,
  from: DocKind
): Promise<string | null> {
  return convertDocument(sourceUrl, fileName, from, "pdf");
}

/** Fire-and-forget conversion — does not block UI. Defaults to PDF->DOCX for read mode. */
export function queueConversion(sourceUrl: string, fileName: string, from: DocKind = "pdf", to: DocKind = "docx") {
  if (!sourceUrl || isAuthHalted()) return;
  if (from === to) return;
  setTimeout(() => { convertDocument(sourceUrl, fileName, from, to).catch(() => {}); }, 0);
}

/**
 * Queue Read-Mode conversions appropriate for the file kind.
 * - PDF -> DOCX (for word-style read mode)
 * - PPT/PPTX -> PDF (so we have a viewable, downloadable PDF)
 * - DOC/DOCX -> nothing (read directly via mammoth) but pre-warm a PDF for downloads
 */
export function queueReadModeConversion(sourceUrl: string, fileName: string, kind: DocKind) {
  if (!sourceUrl || isAuthHalted()) return;
  // PDFs are no longer converted — they open directly in the built-in PDF viewer.
  if (kind === "pptx" || kind === "ppt") queueConversion(sourceUrl, fileName, kind, "pdf");
  else if (kind === "doc" || kind === "docx") queueConversion(sourceUrl, fileName, kind, "pdf");
}

/** Batch-convert any items not yet cached. Sequential, halts on auth failure. */
export async function batchConvertAll(items: Array<{ url: string; name: string; kind?: DocKind }>): Promise<void> {
  for (const item of items) {
    if (isAuthHalted()) break;
    if (!item.url) continue;
    const kind: DocKind = item.kind ?? "pdf";
    if (kind === "pdf") {
      const key = await cacheKey(item.url, "docx");
      if (readCache()[key]) continue;
      await convertDocument(item.url, item.name, "pdf", "docx");
    } else if (kind === "pptx" || kind === "ppt") {
      const key = await cacheKey(item.url, "pdf");
      if (readCache()[key]) continue;
      await convertDocument(item.url, item.name, kind, "pdf");
    }
    await new Promise(r => setTimeout(r, 300));
  }
}

// ===== Auth-halt: when credentials are bad, stop spamming the API =====
const AUTH_HALT_KEY = "pdf_docx_auth_halted_v1";
export function isAuthHalted(): boolean {
  return !!sessionStorage.getItem(AUTH_HALT_KEY);
}
export function getAuthHaltMessage(): string | null {
  return sessionStorage.getItem(AUTH_HALT_KEY);
}
function setAuthHalted(msg: string) {
  try { sessionStorage.setItem(AUTH_HALT_KEY, msg); } catch { /* noop */ }
  console.error("[doc-conversion] AUTH halted:", msg);
}
export function clearAuthHalt() {
  sessionStorage.removeItem(AUTH_HALT_KEY);
}
