// Unified document processing pipeline.
// - Validates auth
// - Detects file type (PDF / Word / PowerPoint)
// - Routes through ConvertAPI: PDF→DOCX, PPT/PPTX→PDF, DOC/DOCX passthrough
// - Uploads original to /originals, processed to /processed
// - Persists metadata in public.documents
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Kind = "pdf" | "docx" | "doc" | "pptx" | "ppt";

const MIME_TO_KIND: Record<string, Kind> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
};
const EXT_TO_KIND: Record<string, Kind> = { pdf: "pdf", doc: "doc", docx: "docx", ppt: "ppt", pptx: "pptx" };
const KIND_MIME: Record<Kind, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

function detectKind(name: string, mime?: string): Kind | null {
  if (mime && MIME_TO_KIND[mime]) return MIME_TO_KIND[mime];
  const ext = name.toLowerCase().split(/[?#]/)[0].split(".").pop() ?? "";
  return EXT_TO_KIND[ext] ?? null;
}

// Decide processed target. PDF and DOC/DOCX = passthrough (null). Only PPT/PPTX is converted to PDF.
function targetFor(kind: Kind): Kind | null {
  if (kind === "ppt" || kind === "pptx") return "pdf";
  return null;
}

async function convertViaApi(secret: string, fromKind: Kind, toKind: Kind, fileName: string, base64: string) {
  const res = await fetch(`https://v2.convertapi.com/convert/${fromKind}/to/${toKind}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
    body: JSON.stringify({
      Parameters: [
        { Name: "File", FileValue: { Name: fileName, Data: base64 } },
        { Name: "StoreFile", Value: true },
      ],
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const isAuth = res.status === 401 || res.status === 402 || res.status === 403;
    return { ok: false as const, error: data?.Message || `ConvertAPI ${res.status}`, retryable: !isAuth, authError: isAuth };
  }
  const file = data?.Files?.[0];
  if (!file?.FileData) return { ok: false as const, error: "Empty ConvertAPI response", retryable: true, authError: false };
  return { ok: true as const, base64: file.FileData as string };
}

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const CONVERT_SECRET = Deno.env.get("CONVERTAPI_SECRET");

    // --- Auth ---
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ status: "error", error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
    const { data: claims, error: claimsErr } = await userClient.auth.getClaims(authHeader.replace("Bearer ", ""));
    if (claimsErr || !claims?.claims?.sub) {
      return new Response(JSON.stringify({ status: "error", error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claims.claims.sub as string;

    // --- Input ---
    const { fileName, fileBase64, mimeType } = await req.json() as {
      fileName: string; fileBase64: string; mimeType?: string;
    };
    if (!fileName || !fileBase64) {
      return new Response(JSON.stringify({ status: "error", error: "Missing fileName/fileBase64" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const kind = detectKind(fileName, mimeType);
    if (!kind) {
      return new Response(JSON.stringify({ status: "error", error: "Unsupported file type" }), {
        status: 415, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const safeName = fileName.replace(/[^\w.\-]/g, "_");
    const stamp = Date.now();
    const baseStem = safeName.replace(/\.[^.]+$/, "");

    // --- Upload original ---
    const originalPath = `${userId}/${stamp}-${safeName}`;
    const originalBytes = b64ToBytes(fileBase64);
    const upOrig = await admin.storage.from("originals").upload(originalPath, originalBytes, {
      contentType: KIND_MIME[kind], upsert: false,
    });
    if (upOrig.error) throw new Error(`Upload original failed: ${upOrig.error.message}`);
    const originalUrl = admin.storage.from("originals").getPublicUrl(originalPath).data.publicUrl;

    const target = targetFor(kind);

    // --- Insert pending row ---
    const insert = await admin.from("documents").insert({
      owner_id: userId,
      original_name: fileName,
      file_type: kind,
      original_file_url: originalUrl,
      conversion_status: target ? "processing" : "success",
      processed_file_url: target ? null : originalUrl,
    }).select().single();
    if (insert.error) throw new Error(`DB insert failed: ${insert.error.message}`);
    const docId = insert.data.id as string;

    // --- No conversion needed (DOC/DOCX) ---
    if (!target) {
      return new Response(JSON.stringify({
        status: "success",
        fileType: kind,
        originalUrl,
        processedUrl: originalUrl,
        documentId: docId,
        message: "Stored as-is (no conversion required)",
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // --- Convert ---
    if (!CONVERT_SECRET) {
      await admin.from("documents").update({
        conversion_status: "failed",
        error_message: "CONVERTAPI_SECRET not configured",
      }).eq("id", docId);
      return new Response(JSON.stringify({
        status: "warning",
        fileType: kind,
        originalUrl,
        processedUrl: null,
        documentId: docId,
        message: "Conversion service not configured; original retained.",
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const conv = await convertViaApi(CONVERT_SECRET, kind, target, safeName, fileBase64);
    if (!conv.ok) {
      await admin.from("documents").update({
        conversion_status: "failed",
        error_message: conv.error,
      }).eq("id", docId);
      return new Response(JSON.stringify({
        status: "warning",
        fileType: kind,
        originalUrl,
        processedUrl: null,
        documentId: docId,
        authError: conv.authError,
        retryable: conv.retryable,
        message: `Conversion failed (${conv.error}); original retained.`,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // --- Upload processed ---
    const processedPath = `${userId}/${stamp}-${baseStem}.${target}`;
    const processedBytes = b64ToBytes(conv.base64);
    const upProc = await admin.storage.from("processed").upload(processedPath, processedBytes, {
      contentType: KIND_MIME[target], upsert: true,
    });
    if (upProc.error) {
      await admin.from("documents").update({
        conversion_status: "failed",
        error_message: upProc.error.message,
      }).eq("id", docId);
      throw new Error(`Upload processed failed: ${upProc.error.message}`);
    }
    const processedUrl = admin.storage.from("processed").getPublicUrl(processedPath).data.publicUrl;

    await admin.from("documents").update({
      conversion_status: "success",
      processed_file_url: processedUrl,
      updated_at: new Date().toISOString(),
    }).eq("id", docId);

    return new Response(JSON.stringify({
      status: "success",
      fileType: kind,
      originalUrl,
      processedUrl,
      documentId: docId,
      message: "Processed successfully",
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("process-document error:", msg);
    return new Response(JSON.stringify({ status: "error", error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
