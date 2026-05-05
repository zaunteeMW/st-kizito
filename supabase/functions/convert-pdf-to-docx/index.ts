// Converts a PDF (base64) to a .docx (base64) using ConvertAPI.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Body {
  fileName: string;
  fileBase64: string; // raw base64, no data: prefix
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const secret = Deno.env.get("CONVERTAPI_SECRET");
    if (!secret) throw new Error("CONVERTAPI_SECRET not configured");

    const { fileName, fileBase64 } = (await req.json()) as Body;
    if (!fileBase64) throw new Error("Missing fileBase64");

    const safeName = (fileName || "document.pdf").replace(/[^\w.\-]/g, "_");

    const res = await fetch(
      `https://v2.convertapi.com/convert/pdf/to/docx`,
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

    const data = await res.json();
    if (!res.ok) {
      console.error("ConvertAPI error", res.status, data);
      return new Response(
        JSON.stringify({ error: data?.Message || `ConvertAPI ${res.status}` }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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
    console.error("convert-pdf-to-docx error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
