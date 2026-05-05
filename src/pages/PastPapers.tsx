import { useState, useRef, useCallback } from "react";
import { DocumentReader } from "@/components/DocumentReader";
import { queueReadModeConversion, convertToPdf } from "@/lib/pdf-conversion";
import { extractPdfMetadata, parseFilenameHints } from "@/lib/pdf-metadata";
import { ACCEPT_DOC_UPLOADS, validateUpload, readFileAsDataUrl, getDocKind } from "@/lib/file-uploads";
import { getPapers, savePapers } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { PastPaper } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Download, BookOpen, Plus, Pencil, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

type PaperForm = { subject: string; year: string; term: string; form: string; fileUrl: string };
const emptyForm: PaperForm = { subject: "", year: new Date().getFullYear().toString(), term: "MSCE", form: "Form 4", fileUrl: "" };

export default function PastPapers() {
  const { isStaff } = useAuth();
  const [papers, setPapersState] = useState<PastPaper[]>(getPapers);
  const [subject, setSubject] = useState("all");
  const [form, setForm] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PastPaper | null>(null);
  const [paperForm, setPaperForm] = useState<PaperForm>(emptyForm);
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [reader, setReader] = useState<{ url: string; name: string; title: string } | null>(null);

  const persist = (updated: PastPaper[]) => { setPapersState(updated); savePapers(updated); };

  const subjects = [...new Set(papers.map(p => p.subject))].sort();
  const forms = [...new Set(papers.map(p => p.form))].sort();

  const filtered = papers.filter(p =>
    (subject === "all" || p.subject === subject) &&
    (form === "all" || p.form === form)
  );

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const v = validateUpload(file);
    if (!v.ok || !v.kind) {
      toast.error(v.error || "Invalid file");
      e.target.value = "";
      return;
    }
    setFileName(file.name);
    const dataUrl = await readFileAsDataUrl(file);
    setPaperForm(prev => ({ ...prev, fileUrl: dataUrl }));

    queueReadModeConversion(dataUrl, file.name, v.kind);

    const filenameHints = parseFilenameHints(file.name);
    if (v.kind === "pdf") {
      const pdfMeta = await extractPdfMetadata(dataUrl);
      setPaperForm(prev => ({
        ...prev,
        fileUrl: dataUrl,
        subject: prev.subject || pdfMeta.subject || pdfMeta.title || filenameHints.subject || "",
        year: filenameHints.year || prev.year,
        form: filenameHints.form || prev.form,
        term: filenameHints.term || prev.term,
      }));
      toast.success("Details auto-filled from PDF");
    } else {
      setPaperForm(prev => ({
        ...prev,
        fileUrl: dataUrl,
        subject: prev.subject || filenameHints.subject || "",
        year: filenameHints.year || prev.year,
        form: filenameHints.form || prev.form,
        term: filenameHints.term || prev.term,
      }));
      toast.success("File attached");
    }
  }, []);

  const resetDialog = () => {
    setDialogOpen(false);
    setEditing(null);
    setPaperForm(emptyForm);
    setFileName("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paperForm.subject.trim()) { toast.error("Subject is required"); return; }
    if (!paperForm.fileUrl && !editing) { toast.error("A document file is required"); return; }
    if (editing) {
      persist(papers.map(p => p.id === editing.id ? { ...p, subject: paperForm.subject, year: parseInt(paperForm.year), term: paperForm.term, form: paperForm.form, fileUrl: paperForm.fileUrl || undefined } : p));
      toast.success("Paper updated");
    } else {
      const newPaper: PastPaper = { id: Date.now().toString(), subject: paperForm.subject, year: parseInt(paperForm.year), term: paperForm.term, form: paperForm.form, fileUrl: paperForm.fileUrl || undefined };
      persist([...papers, newPaper]);
      toast.success("Paper added");
    }
    resetDialog();
  };

  const handleEdit = (paper: PastPaper) => {
    setEditing(paper);
    setPaperForm({ subject: paper.subject, year: paper.year.toString(), term: paper.term, form: paper.form, fileUrl: paper.fileUrl || "" });
    setFileName(paper.fileUrl ? "Current file attached" : "");
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => { persist(papers.filter(p => p.id !== id)); toast.success("Paper removed"); };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Past Papers</h1>
          <p className="text-muted-foreground mt-1">Access previous examination papers for revision.</p>
        </div>
        {isStaff && (
          <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) resetDialog(); else setDialogOpen(true); }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Add Paper</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>{editing ? "Edit Paper" : "Add New Paper"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Document Upload */}
                <div className="space-y-2">
                  <Label>Document File {!editing && "*"}</Label>
                  <div
                    className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
                    onClick={() => fileRef.current?.click()}
                  >
                    <input
                      ref={fileRef}
                      type="file"
                      accept={ACCEPT_DOC_UPLOADS}
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    {fileName ? (
                      <div className="flex items-center justify-center gap-2 text-sm text-foreground">
                        <FileText className="w-4 h-4 text-primary" />
                        <span className="truncate max-w-[200px]">{fileName}</span>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Upload className="w-6 h-6 mx-auto text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">PDF, Word or PowerPoint (max 200 MB)</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Subject *</Label>
                  <Input value={paperForm.subject} onChange={e => setPaperForm({ ...paperForm, subject: e.target.value })} placeholder="e.g. Mathematics" required />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label>Year</Label>
                    <Input type="number" value={paperForm.year} onChange={e => setPaperForm({ ...paperForm, year: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Term/Type</Label>
                    <Select value={paperForm.term} onValueChange={v => setPaperForm({ ...paperForm, term: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["MSCE", "JCE", "Mock", "Mid-Term"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Form</Label>
                    <Select value={paperForm.form} onValueChange={v => setPaperForm({ ...paperForm, form: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["Form 1", "Form 2", "Form 3", "Form 4"].map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="submit" className="w-full">{editing ? "Update Paper" : "Add Paper"}</Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Subject" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={form} onValueChange={setForm}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Form" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Forms</SelectItem>
            {forms.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(paper => (
          <Card key={paper.id} className="border-2 hover:shadow-md transition-shadow">
            <CardContent className="p-4 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-accent text-accent-foreground flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold">{paper.subject}</p>
                <p className="text-sm text-muted-foreground">{paper.form} · {paper.term} · {paper.year}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 gap-2" size="sm" onClick={() => {
                  if (!paper.fileUrl) { toast.info("Paper will be available soon!"); return; }
                  const ext = getDocKind(paper.fileUrl) || "pdf";
                  setReader({
                    url: paper.fileUrl,
                    name: `${paper.subject}_${paper.year}_${paper.term}.${ext}`,
                    title: `${paper.subject} ${paper.term} ${paper.year}`,
                  });
                }}>
                  <BookOpen className="w-4 h-4" /> Read
                </Button>
                <Button variant="outline" className="flex-1 gap-2" size="sm" onClick={async () => {
                  if (!paper.fileUrl) { toast.info("Download will be available soon!"); return; }
                  const kind = getDocKind(paper.fileUrl) || "pdf";
                  const baseName = `${paper.subject}_${paper.year}_${paper.term}`;
                  let url = paper.fileUrl;
                  if (kind !== "pdf") {
                    toast.info("Preparing PDF…");
                    const pdf = await convertToPdf(paper.fileUrl, `${baseName}.${kind}`, kind);
                    if (pdf) url = pdf;
                    else toast.error("PDF conversion failed; downloading original.");
                  }
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = `${baseName}.pdf`;
                  link.click();
                }}>
                  <Download className="w-4 h-4" /> Download
                </Button>
              </div>
              {isStaff && (
                <div className="flex gap-1 pt-1 border-t">
                  <Button variant="ghost" size="sm" className="flex-1 text-xs h-7 gap-1" onClick={() => handleEdit(paper)}>
                    <Pencil className="w-3 h-3" /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="flex-1 text-xs h-7 gap-1 text-destructive" onClick={() => handleDelete(paper.id)}>
                    <Trash2 className="w-3 h-3" /> Delete
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      {reader && (
        <DocumentReader
          open={!!reader}
          onOpenChange={(o) => !o && setReader(null)}
          fileUrl={reader.url}
          fileName={reader.name}
          title={reader.title}
        />
      )}
    </div>
  );
}
