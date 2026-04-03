import { useState } from "react";
import { getPapers, savePapers } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { PastPaper } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Download, BookOpen, Plus, Pencil, Trash2 } from "lucide-react";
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

  const persist = (updated: PastPaper[]) => { setPapersState(updated); savePapers(updated); };

  const subjects = [...new Set(papers.map(p => p.subject))].sort();
  const forms = [...new Set(papers.map(p => p.form))].sort();

  const filtered = papers.filter(p =>
    (subject === "all" || p.subject === subject) &&
    (form === "all" || p.form === form)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paperForm.subject.trim()) { toast.error("Subject is required"); return; }
    if (editing) {
      persist(papers.map(p => p.id === editing.id ? { ...p, subject: paperForm.subject, year: parseInt(paperForm.year), term: paperForm.term, form: paperForm.form, fileUrl: paperForm.fileUrl || undefined } : p));
      toast.success("Paper updated");
    } else {
      const newPaper: PastPaper = { id: Date.now().toString(), subject: paperForm.subject, year: parseInt(paperForm.year), term: paperForm.term, form: paperForm.form, fileUrl: paperForm.fileUrl || undefined };
      persist([...papers, newPaper]);
      toast.success("Paper added");
    }
    setDialogOpen(false); setEditing(null); setPaperForm(emptyForm);
  };

  const handleEdit = (paper: PastPaper) => {
    setEditing(paper);
    setPaperForm({ subject: paper.subject, year: paper.year.toString(), term: paper.term, form: paper.form, fileUrl: paper.fileUrl || "" });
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
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) { setEditing(null); setPaperForm(emptyForm); } }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Add Paper</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>{editing ? "Edit Paper" : "Add New Paper"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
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
                <div className="space-y-2">
                  <Label>PDF URL (optional)</Label>
                  <Input value={paperForm.fileUrl} onChange={e => setPaperForm({ ...paperForm, fileUrl: e.target.value })} placeholder="/papers/filename.pdf" />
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
                  if (paper.fileUrl) window.open(paper.fileUrl, "_blank");
                  else toast.info("Paper will be available soon!");
                }}>
                  <BookOpen className="w-4 h-4" /> Read
                </Button>
                <Button variant="outline" className="flex-1 gap-2" size="sm" onClick={() => {
                  if (paper.fileUrl) {
                    const link = document.createElement("a");
                    link.href = paper.fileUrl;
                    link.download = `${paper.subject}_${paper.year}_${paper.term}.pdf`;
                    link.click();
                  } else toast.info("Download will be available soon!");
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
    </div>
  );
}
