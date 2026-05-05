import { supabase } from "@/integrations/supabase/client";

/**
 * Client-side PDF -> DOCX conversion cache & background queue.
 * - Cache stored in localStorage keyed by SHA-256 of the PDF data URL.
 * - Conversion happens via the `convert-pdf-to-docx` edge function (ConvertAPI).
 * - Failures are recorded so staff can see issues; PDF is used as fallback.
 */

const CACHE_KEY = "pdf_docx_cache_v1";
const ERRORS_KEY = "pdf_docx_errors_v1";

type Cache = Record<string, string>; // hash -> docx data URL
type ErrorEntry = { hash: string; fileName: string; error: string; at: number };

function readCache(): Cache {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}"); } catch { return {}; }
}
function writeCache(c: Cache) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(c)); } catch (e) { console.warn("docx cache full", e); }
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

export function getCachedDocx(hash: string): string | null {
  return readCache()[hash] || null;
}

function stripDataPrefix(dataUrl: string): string {
  const i = dataUrl.indexOf(",");
  return i >= 0 ? dataUrl.slice(i + 1) : dataUrl;
}

const inFlight = new Map<string, Promise<string | null>>();

/**
 * Convert a PDF data URL (or fetchable URL) into a DOCX data URL.
 * Returns cached result instantly on repeat calls. Returns null on failure.
 */
export async function convertPdfToDocx(
  pdfUrl: string,
  fileName = "document.pdf",
  opts: { maxRetries?: number } = {}
): Promise<string | null> {
  if (!pdfUrl) return null;
  if (isAuthHalted()) return null; // global stop on credential failure
  const hash = await hashString(pdfUrl);
  const cached = getCachedDocx(hash);
  if (cached) return cached;
  if (inFlight.has(hash)) return inFlight.get(hash)!;

  const maxRetries = opts.maxRetries ?? 3;

  const task = (async () => {
    try {
      let base64: string;
      if (pdfUrl.startsWith("data:")) {
        base64 = stripDataPrefix(pdfUrl);
      } else {
        const blob = await (await fetch(pdfUrl)).blob();
        base64 = await new Promise<string>((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(stripDataPrefix(r.result as string));
          r.onerror = () => rej(r.error);
          r.readAsDataURL(blob);
        });
      }

      let lastErr = "Unknown error";
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        if (isAuthHalted()) { lastErr = "Auth halted"; break; }
        try {
          const { data, error } = await supabase.functions.invoke("convert-pdf-to-docx", {
            body: { fileName, fileBase64: base64 },
          });
          if (error) throw new Error(error.message);

          // Edge function now returns 200 even on upstream failure, with retryable/authError flags
          if (data?.authError) {
            setAuthHalted(data.error || "Invalid ConvertAPI credentials");
            recordError({ hash, fileName, error: `AUTH: ${data.error}`, at: Date.now() });
            return null;
          }
          if (data?.error || !data?.fileBase64) {
            lastErr = data?.error || "Empty response";
            if (data?.retryable === false) break;
            // backoff: 1s, 2s, 4s
            if (attempt < maxRetries) await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
            continue;
          }

          const dataUrl = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${data.fileBase64}`;
          const cache = readCache();
          cache[hash] = dataUrl;
          writeCache(cache);
          clearConversionError(hash);
          return dataUrl;
        } catch (err) {
          lastErr = err instanceof Error ? err.message : String(err);
          if (attempt < maxRetries) await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
        }
      }

      console.warn("PDF->DOCX failed for", fileName, lastErr);
      recordError({ hash, fileName, error: lastErr, at: Date.now() });
      return null;
    } finally {
      inFlight.delete(hash);
    }
  })();

  inFlight.set(hash, task);
  return task;
}

/** Fire-and-forget conversion — does not block UI. */
export function queueConversion(pdfUrl: string, fileName: string) {
  if (!pdfUrl || isAuthHalted()) return;
  setTimeout(() => { convertPdfToDocx(pdfUrl, fileName).catch(() => {}); }, 0);
}

/** Batch-convert any PDFs not yet cached. Sequential, halts on auth failure. */
export async function batchConvertAll(items: Array<{ url: string; name: string }>): Promise<void> {
  for (const item of items) {
    if (isAuthHalted()) break;
    if (!item.url || !item.url.startsWith("data:application/pdf")) continue;
    const hash = await hashString(item.url);
    if (getCachedDocx(hash)) continue;
    await convertPdfToDocx(item.url, item.name);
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
  console.error("[pdf-conversion] AUTH halted:", msg);
}
export function clearAuthHalt() {
  sessionStorage.removeItem(AUTH_HALT_KEY);
}
