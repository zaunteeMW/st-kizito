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
export async function convertPdfToDocx(pdfUrl: string, fileName = "document.pdf"): Promise<string | null> {
  if (!pdfUrl) return null;
  const hash = await hashString(pdfUrl);
  const cached = getCachedDocx(hash);
  if (cached) return cached;
  if (inFlight.has(hash)) return inFlight.get(hash)!;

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

      const { data, error } = await supabase.functions.invoke("convert-pdf-to-docx", {
        body: { fileName, fileBase64: base64 },
      });
      if (error) throw new Error(error.message);
      if (!data?.fileBase64) throw new Error("Empty response");

      const dataUrl = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${data.fileBase64}`;
      const cache = readCache();
      cache[hash] = dataUrl;
      writeCache(cache);
      clearConversionError(hash);
      return dataUrl;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("PDF->DOCX failed for", fileName, msg);
      recordError({ hash, fileName, error: msg, at: Date.now() });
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
  if (!pdfUrl) return;
  // Defer so it never blocks an upload's UI thread
  setTimeout(() => { convertPdfToDocx(pdfUrl, fileName).catch(() => {}); }, 0);
}

/** Batch-convert any PDFs not yet cached. Runs sequentially to be polite to API quotas. */
export async function batchConvertAll(items: Array<{ url: string; name: string }>): Promise<void> {
  for (const item of items) {
    if (!item.url || !item.url.startsWith("data:application/pdf")) continue;
    const hash = await hashString(item.url);
    if (getCachedDocx(hash)) continue;
    await convertPdfToDocx(item.url, item.name);
    // small delay between conversions
    await new Promise(r => setTimeout(r, 300));
  }
}
