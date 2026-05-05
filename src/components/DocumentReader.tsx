import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Loader2, FileText, ZoomIn, ZoomOut, Search, X, Sparkles } from "lucide-react";
import mammoth from "mammoth";
import { toast } from "sonner";
import { convertPdfToDocx, getCachedDocx, hashString } from "@/lib/pdf-conversion";

export interface DocumentReaderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** base64 data URL or remote URL — original (PDF preferred for download) */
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

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * In-app document viewer.
 * For PDFs, prefers an auto-converted DOCX (Word "Read Mode") with text selection,
 * zoom, and in-document search. Falls back to the original PDF if conversion fails.
 */
export function DocumentReader({ open, onOpenChange, fileUrl, fileName, title }: DocumentReaderProps) {
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [docxHtml, setDocxHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [converting, setConverting] = useState(false);
  const [usingConverted, setUsingConverted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const originalKind = useMemo(() => getKind(fileName), [fileName]);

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
        // ===== PDF: try converted DOCX first (Word-based Read Mode) =====
        if (originalKind === "pdf") {
          const hash = await hashString(fileUrl);
          let docxUrl = getCachedDocx(hash);
          if (!docxUrl) {
            setConverting(true);
            docxUrl = await convertPdfToDocx(fileUrl, fileName);
            if (!cancelled) setConverting(false);
          }
          if (docxUrl) {
            const blob = dataUrlToBlob(docxUrl);
            const buf = await blob.arrayBuffer();
            const result = await mammoth.convertToHtml({ arrayBuffer: buf });
            if (!cancelled) {
              setDocxHtml(result.value || "<p><em>Empty document.</em></p>");
              setUsingConverted(true);
            }
            return;
          }
          // Fallback: render original PDF
          const pdfBlob = fileUrl.startsWith("data:") ? dataUrlToBlob(fileUrl) : await (await fetch(fileUrl)).blob();
          createdUrl = URL.createObjectURL(new Blob([pdfBlob], { type: "application/pdf" }));
          if (!cancelled) setPdfBlobUrl(createdUrl);
          return;
        }

        // ===== Native DOCX =====
        const blob = fileUrl.startsWith("data:") ? dataUrlToBlob(fileUrl) : await (await fetch(fileUrl)).blob();
        if (originalKind === "docx") {
          const buf = await blob.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer: buf });
          if (!cancelled) setDocxHtml(result.value || "<p><em>Empty document.</em></p>");
        } else if (originalKind === "doc") {
          createdUrl = URL.createObjectURL(blob);
          if (!cancelled) setPdfBlobUrl(createdUrl);
        } else {
          createdUrl = URL.createObjectURL(blob);
          if (!cancelled) setPdfBlobUrl(createdUrl);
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
  }, [open, fileUrl, fileName, originalKind]);

  // ===== In-document search highlighting (DOCX view) =====
  useEffect(() => {
    const el = articleRef.current;
    if (!el || docxHtml === null) return;
    // Reset highlights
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

  const handleDownload = () => {
    if (!fileUrl) return;
    // Always download the ORIGINAL uploaded file (the canonical PDF when uploaded as PDF).
    // Never serve the converted DOCX — PDF is the official download format.
    const a = document.createElement("a");
    a.href = fileUrl;
    a.download = fileName || "document";
    a.click();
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
              {converting && <p className="text-xs">Converting PDF for the best reading experience.</p>}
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
          ) : pdfBlobUrl && originalKind === "pdf" ? (
            <iframe src={pdfBlobUrl} title={fileName} className="w-full h-full border-0" />
          ) : originalKind === "doc" ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
              <FileText className="w-10 h-10 text-muted-foreground/40" />
              <p className="text-sm font-medium">Legacy .doc files can't be previewed in-app.</p>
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
