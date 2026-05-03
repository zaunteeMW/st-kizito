import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Loader2, FileText } from "lucide-react";
import mammoth from "mammoth";
import { toast } from "sonner";

export interface DocumentReaderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** base64 data URL or remote URL */
  fileUrl: string;
  fileName: string;
  title?: string;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, b64] = dataUrl.split(",");
  const mime = /data:(.*?);base64/.exec(meta)?.[1] || "application/octet-stream";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function getKind(name: string): "pdf" | "docx" | "doc" | "other" {
  const n = name.toLowerCase();
  if (n.endsWith(".pdf")) return "pdf";
  if (n.endsWith(".docx")) return "docx";
  if (n.endsWith(".doc")) return "doc";
  return "other";
}

/**
 * In-app document viewer. Renders PDFs in an iframe and DOCX files via mammoth.
 * No download required — files open right inside the app.
 */
export function DocumentReader({ open, onOpenChange, fileUrl, fileName, title }: DocumentReaderProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [docxHtml, setDocxHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const kind = getKind(fileName);

  useEffect(() => {
    if (!open || !fileUrl) return;
    let cancelled = false;
    let createdUrl: string | null = null;

    (async () => {
      setLoading(true);
      setDocxHtml(null);
      setBlobUrl(null);
      try {
        const blob = fileUrl.startsWith("data:") ? dataUrlToBlob(fileUrl) : await (await fetch(fileUrl)).blob();
        if (kind === "pdf") {
          createdUrl = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
          if (!cancelled) setBlobUrl(createdUrl);
        } else if (kind === "docx") {
          const buf = await blob.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer: buf });
          if (!cancelled) setDocxHtml(result.value || "<p><em>Empty document.</em></p>");
        } else if (kind === "doc") {
          // Legacy .doc — mammoth doesn't support it. Provide download fallback.
          createdUrl = URL.createObjectURL(blob);
          if (!cancelled) setBlobUrl(createdUrl);
        } else {
          createdUrl = URL.createObjectURL(blob);
          if (!cancelled) setBlobUrl(createdUrl);
        }
      } catch (err) {
        console.error(err);
        toast.error("Could not open document");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [open, fileUrl, kind]);

  const handleDownload = () => {
    if (!fileUrl) return;
    const url = blobUrl || fileUrl;
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || "document";
    a.click();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[95vw] h-[90vh] flex flex-col p-0 gap-0">
        <DialogHeader className="p-4 border-b flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-base flex items-center gap-2 truncate">
            <FileText className="w-4 h-4 text-primary flex-shrink-0" />
            <span className="truncate">{title || fileName}</span>
          </DialogTitle>
          <Button size="sm" variant="outline" className="gap-1.5 mr-6" onClick={handleDownload}>
            <Download className="w-3.5 h-3.5" /> Download
          </Button>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-hidden bg-muted/20">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin" />
              <p className="text-sm">Opening document…</p>
            </div>
          ) : kind === "pdf" && blobUrl ? (
            <iframe src={blobUrl} title={fileName} className="w-full h-full border-0" />
          ) : kind === "docx" && docxHtml !== null ? (
            <div className="h-full overflow-auto bg-background">
              <article
                className="prose prose-sm sm:prose-base dark:prose-invert max-w-3xl mx-auto p-4 sm:p-8"
                dangerouslySetInnerHTML={{ __html: docxHtml }}
              />
            </div>
          ) : kind === "doc" ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
              <FileText className="w-10 h-10 text-muted-foreground/40" />
              <p className="text-sm font-medium">Legacy .doc files can't be previewed in-app.</p>
              <p className="text-xs text-muted-foreground">Please download the file or ask the teacher to upload a .docx version.</p>
              <Button size="sm" onClick={handleDownload} className="gap-1.5">
                <Download className="w-3.5 h-3.5" /> Download file
              </Button>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              Unable to preview this file.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
