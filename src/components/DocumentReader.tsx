import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Loader2, FileText, ZoomIn, ZoomOut, Search, X, Sparkles, ExternalLink, Calendar, HardDrive } from "lucide-react";
import mammoth from "mammoth";
import { toast } from "sonner";
import { convertPdfToDocx, convertToPdf, getCached, hashString } from "@/lib/pdf-conversion";
import { getDocKind, type DocKind } from "@/lib/file-uploads";

export interface DocumentReaderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** base64 data URL or remote URL — original file */
  fileUrl: string;
  fileName: string;
  title?: string;
  /** Optional file size in bytes (shown on PDF info card) */
  fileSize?: number;
  /** Optional upload date (ISO string, Date, or timestamp) */
  uploadDate?: string | number | Date;
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatUploadDate(d?: string | number | Date): string {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, b64] = dataUrl.split(",");
  const mime = /data:(.*?);base64/.exec(meta)?.[1] || "application/octet-stream";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * In-app document viewer.
 * - PDF: prefers auto-converted DOCX (Read Mode); falls back to PDF iframe.
 * - DOCX: rendered via mammoth.
 * - PPT/PPTX: converted to PDF for in-app viewing.
 * - Download is always served as PDF.
 */
export function DocumentReader({ open, onOpenChange, fileUrl, fileName, title, fileSize, uploadDate }: DocumentReaderProps) {
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [docxHtml, setDocxHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [converting, setConverting] = useState(false);
  const [usingConverted, setUsingConverted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const originalKind: DocKind | null = useMemo(() => getDocKind(fileName), [fileName]);

  useEffect(() => {
    if (!open || !fileUrl) return;
    let cancelled = false;
    let createdUrl: string | null = null;

    (async () => {
      setLoading(true);
      setDocxHtml(null);
      setPdfBlobUrl(null);
      setUsingConverted(false);
      setZoom(1);
      setQuery("");
      setSearchOpen(false);

      try {
        // ===== PDF: do NOT render inline (Chrome blocks iframes for some PDFs).
        // Show metadata card with "Open in new tab" and "Download" actions instead.
        if (originalKind === "pdf") {
          return;
        }


        // ===== DOCX =====
        if (originalKind === "docx") {
          const blob = fileUrl.startsWith("data:") ? dataUrlToBlob(fileUrl) : await (await fetch(fileUrl)).blob();
          const buf = await blob.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer: buf });
          if (!cancelled) setDocxHtml(result.value || "<p><em>Empty document.</em></p>");
          return;
        }

        // ===== PPT / PPTX: convert to PDF and view =====
        if (originalKind === "ppt" || originalKind === "pptx") {
          const hash = await hashString(fileUrl);
          let pdfData = getCached(hash, "pdf");
          if (!pdfData) {
            setConverting(true);
            pdfData = await convertToPdf(fileUrl, fileName, originalKind);
            if (!cancelled) setConverting(false);
          }
          if (pdfData) {
            const blob = dataUrlToBlob(pdfData);
            createdUrl = URL.createObjectURL(blob);
            if (!cancelled) {
              setPdfBlobUrl(createdUrl);
              setUsingConverted(true);
            }
            return;
          }
          // No fallback preview for PPT; show message
          return;
        }

        // ===== .doc legacy =====
        if (originalKind === "doc") {
          // Cannot preview natively; user can download as PDF
          return;
        }

        // ===== Unknown =====
        const blob = fileUrl.startsWith("data:") ? dataUrlToBlob(fileUrl) : await (await fetch(fileUrl)).blob();
        createdUrl = URL.createObjectURL(blob);
        if (!cancelled) setPdfBlobUrl(createdUrl);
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
  }, [open, fileUrl, fileName, originalKind]);

  // ===== In-document search highlighting (DOCX view) =====
  useEffect(() => {
    const el = articleRef.current;
    if (!el || docxHtml === null) return;
    el.querySelectorAll("mark[data-search]").forEach((m) => {
      const parent = m.parentNode!;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      parent.removeChild(m);
      parent.normalize();
    });
    if (!query.trim()) return;
    const re = new RegExp(escapeRegExp(query.trim()), "gi");
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    let n: Node | null;
    while ((n = walker.nextNode())) nodes.push(n as Text);
    let firstHit: HTMLElement | null = null;
    nodes.forEach((node) => {
      const text = node.nodeValue || "";
      if (!re.test(text)) return;
      re.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const mark = document.createElement("mark");
        mark.dataset.search = "1";
        mark.style.background = "hsl(var(--primary) / 0.35)";
        mark.style.borderRadius = "2px";
        mark.textContent = m[0];
        if (!firstHit) firstHit = mark;
        frag.appendChild(mark);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode?.replaceChild(frag, node);
    });
    if (firstHit) (firstHit as HTMLElement).scrollIntoView({ behavior: "smooth", block: "center" });
  }, [query, docxHtml]);

  const baseName = (fileName || "document").replace(/\.(pdf|docx?|pptx?)$/i, "");

  const handleDownload = async () => {
    if (!fileUrl) return;
    // Always download as PDF.
    let pdfUrl = fileUrl;
    if (originalKind && originalKind !== "pdf") {
      toast.info("Preparing PDF download…");
      const converted = await convertToPdf(fileUrl, fileName, originalKind);
      if (converted) {
        pdfUrl = converted;
      } else {
        toast.error("PDF conversion failed — downloading original.");
      }
    }
    const a = document.createElement("a");
    a.href = pdfUrl;
    a.download = `${baseName}.pdf`;
    a.click();
  };

  const openUrlInNewTab = (url: string) => {
    // Use an anchor click — survives popup blockers better than window.open for blob: URLs.
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleOpenPdfInNewTab = () => {
    if (!fileUrl) {
      toast.error("No file URL available");
      return;
    }
    console.log("[PDF] Opening:", fileUrl.startsWith("data:") ? "[data URL]" : fileUrl);
    try {
      // Any non-data URL (http, https, relative path, blob) — open directly.
      if (!fileUrl.startsWith("data:")) {
        openUrlInNewTab(fileUrl);
        return;
      }
      // data: URL → convert to blob URL so the browser serves it as application/pdf.
      const blob = dataUrlToBlob(fileUrl);
      const pdfBlob = blob.type === "application/pdf" ? blob : new Blob([blob], { type: "application/pdf" });
      const url = URL.createObjectURL(pdfBlob);
      openUrlInNewTab(url);
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      console.error("[PDF] Open failed:", err);
      toast.error("Could not open PDF. Try downloading instead.");
    }
  };



  const showZoom = docxHtml !== null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[95vw] h-[90vh] flex flex-col p-0 gap-0">
        <DialogHeader className="p-3 sm:p-4 border-b space-y-2">
          <div className="flex items-center justify-between gap-2">
            <DialogTitle className="text-sm sm:text-base flex items-center gap-2 truncate min-w-0">
              <FileText className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="truncate">{title || fileName}</span>
              {usingConverted && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded ml-1">
                  <Sparkles className="w-3 h-3" /> Read Mode
                </span>
              )}
            </DialogTitle>
            <div className="flex items-center gap-1 flex-shrink-0 mr-6">
              {showZoom && (
                <>
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setZoom(z => Math.max(0.6, +(z - 0.1).toFixed(2)))} title="Zoom out">
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <span className="text-xs tabular-nums w-10 text-center text-muted-foreground">{Math.round(zoom * 100)}%</span>
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setZoom(z => Math.min(2, +(z + 0.1).toFixed(2)))} title="Zoom in">
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setSearchOpen(s => !s)} title="Search">
                    <Search className="w-4 h-4" />
                  </Button>
                </>
              )}
              <Button size="sm" variant="outline" className="gap-1.5 hidden sm:inline-flex" onClick={handleDownload}>
                <Download className="w-3.5 h-3.5" /> PDF
              </Button>
              <Button size="icon" variant="outline" className="h-8 w-8 sm:hidden" onClick={handleDownload} title="Download PDF">
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>
          {searchOpen && showZoom && (
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-muted-foreground" />
              <Input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search in document…"
                className="h-8 text-sm"
              />
              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setQuery(""); setSearchOpen(false); }}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-hidden bg-muted/20">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-muted-foreground p-4 text-center">
              <Loader2 className="w-6 h-6 animate-spin" />
              <p className="text-sm">{converting ? "Preparing Read Mode…" : "Opening document…"}</p>
              {converting && <p className="text-xs">Converting document for the best reading experience.</p>}
            </div>
          ) : originalKind === "pdf" ? (
            <div className="h-full flex items-center justify-center p-4 sm:p-8">
              <div className="w-full max-w-md bg-background border rounded-xl shadow-sm p-6 sm:p-8 flex flex-col items-center text-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <div className="space-y-1 w-full">
                  <p className="font-medium text-base break-words">{title || fileName}</p>
                  <p className="text-xs text-muted-foreground break-all">{fileName}</p>
                </div>
                <div className="w-full grid grid-cols-2 gap-3 text-xs">
                  <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-muted/40">
                    <HardDrive className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Size</span>
                    <span className="font-medium tabular-nums">{formatBytes(fileSize)}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-muted/40">
                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Uploaded</span>
                    <span className="font-medium">{formatUploadDate(uploadDate)}</span>
                  </div>
                </div>
                <div className="w-full flex flex-col sm:flex-row gap-2 pt-1">
                  <Button onClick={handleOpenPdfInNewTab} className="gap-1.5 flex-1">
                    <ExternalLink className="w-4 h-4" /> Open PDF
                  </Button>
                  <Button onClick={handleDownload} variant="outline" className="gap-1.5 flex-1">
                    <Download className="w-4 h-4" /> Download
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  PDFs open in a new browser tab for the best viewing experience.
                </p>
              </div>
            </div>
          ) : docxHtml !== null ? (
            <div className="h-full overflow-auto bg-background">
              <article
                ref={(el) => { articleRef.current = el; }}
                className="prose prose-sm sm:prose-base dark:prose-invert max-w-3xl mx-auto p-4 sm:p-8 select-text"
                style={{ fontSize: `${zoom}em`, transition: "font-size 120ms ease" }}
                dangerouslySetInnerHTML={{ __html: docxHtml }}
              />
            </div>
          ) : pdfBlobUrl ? (
            <div className="h-full flex items-center justify-center p-4 sm:p-8">
              <div className="w-full max-w-md bg-background border rounded-xl shadow-sm p-6 sm:p-8 flex flex-col items-center text-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <div className="space-y-1 w-full">
                  <p className="font-medium text-base break-words">{title || fileName}</p>
                  <p className="text-xs text-muted-foreground break-all">{fileName}</p>
                </div>
                <div className="w-full flex flex-col sm:flex-row gap-2 pt-1">
                  <Button
                    onClick={() => window.open(pdfBlobUrl, "_blank", "noopener,noreferrer")}
                    className="gap-1.5 flex-1"
                  >
                    <ExternalLink className="w-4 h-4" /> Open PDF
                  </Button>
                  <Button onClick={handleDownload} variant="outline" className="gap-1.5 flex-1">
                    <Download className="w-4 h-4" /> Download
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Converted PDFs open in a new browser tab for the best viewing experience.
                </p>
              </div>
            </div>

          ) : originalKind === "doc" || originalKind === "ppt" || originalKind === "pptx" ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
              <FileText className="w-10 h-10 text-muted-foreground/40" />
              <p className="text-sm font-medium">Preview unavailable for this file.</p>
              <Button size="sm" onClick={handleDownload} className="gap-1.5">
                <Download className="w-3.5 h-3.5" /> Download PDF
              </Button>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground p-4 text-center">
              Unable to preview this file.
            </div>
          )}
        </div>

      </DialogContent>
    </Dialog>
  );
}
