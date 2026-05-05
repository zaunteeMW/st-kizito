// Generic document conversion via ConvertAPI.
// Body: { fileName, fileBase64, from, to } where from/to are e.g. "pdf","docx","pptx".
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ALLOWED = new Set(["pdf", "doc", "docx", "ppt", "pptx"]);

interface Body {
  fileName: string;
  fileBase64: string;
  from: string;
  to: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const secret = Deno.env.get("CONVERTAPI_SECRET");
    if (!secret) throw new Error("CONVERTAPI_SECRET not configured");

    const { fileName, fileBase64, from, to } = (await req.json()) as Body;
    if (!fileBase64) throw new Error("Missing fileBase64");
    if (!ALLOWED.has(from) || !ALLOWED.has(to)) throw new Error("Unsupported from/to format");

    const safeName = (fileName || `document.${from}`).replace(/[^\w.\-]/g, "_");

    const res = await fetch(
      `https://v2.convertapi.com/convert/${from}/to/${to}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${secret}`,
        },
        body: JSON.stringify({
          Parameters: [
            { Name: "File", FileValue: { Name: safeName, Data: fileBase64 } },
            { Name: "StoreFile", Value: true },
          ],
        }),
      }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error("ConvertAPI error", res.status, data);
      const isAuth = res.status === 401 || res.status === 402 || res.status === 403;
      return new Response(
        JSON.stringify({
          error: data?.Message || `ConvertAPI ${res.status}`,
          status: res.status,
          retryable: !isAuth,
          authError: isAuth,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const file = data?.Files?.[0];
    if (!file?.FileData) throw new Error("No file returned from ConvertAPI");

    return new Response(
      JSON.stringify({
        fileName: file.FileName,
        fileSize: file.FileSize,
        fileBase64: file.FileData,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("convert-document error:", msg);
    return new Response(JSON.stringify({ error: msg, retryable: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
