import { useState, useRef, useCallback } from "react";
import { DocumentReader } from "@/components/DocumentReader";
import { queueReadModeConversion, convertToPdf } from "@/lib/pdf-conversion";
import { extractPdfMetadata, parseFilenameHints } from "@/lib/pdf-metadata";
import { ACCEPT_DOC_UPLOADS, validateUpload, readFileAsDataUrl, getDocKind } from "@/lib/file-uploads";
import { getBooks, saveBooks } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { Book } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, BookOpen, Download, Plus, Pencil, Trash2, Upload, FileText, Heart } from "lucide-react";
import { toast } from "sonner";
import { getLoves, loveBook } from "@/lib/book-loves";


type BookForm = { title: string; author: string; category: string; form: string; cover: string; fileUrl: string };
const emptyForm: BookForm = { title: "", author: "", category: "", form: "Form 1", cover: "📘", fileUrl: "" };

export default function Library() {
  const { isStaff } = useAuth();
  const [books, setBooksState] = useState<Book[]>(getBooks);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [bookForm, setBookForm] = useState<BookForm>(emptyForm);
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [reader, setReader] = useState<{ url: string; name: string; title: string } | null>(null);
  const [loves, setLoves] = useState<Record<string, number>>(getLoves);

  const bumpLove = (id: string) => {
    loveBook(id);
    setLoves(getLoves());
  };

  const mostLoved = [...books]
    .map((b) => ({ ...b, _loves: loves[b.id] || 0 }))
    .filter((b) => b._loves > 0)
    .sort((a, b) => b._loves - a._loves)
    .slice(0, 4);


  const persist = (updated: Book[]) => { setBooksState(updated); saveBooks(updated); };

  const forms = [...new Set(books.map(b => b.form))].sort();

  const filtered = books.filter(b =>
    (form === "all" || b.form === form) &&
    (b.title.toLowerCase().includes(search.toLowerCase()) ||
     b.author.toLowerCase().includes(search.toLowerCase()) ||
     b.category.toLowerCase().includes(search.toLowerCase()))
  );

  const groupedByForm = filtered.reduce<Record<string, typeof filtered>>((acc, book) => {
    if (!acc[book.form]) acc[book.form] = [];
    acc[book.form].push(book);
    return acc;
  }, {});

  const sortedForms = Object.keys(groupedByForm).sort();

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
    setBookForm(prev => ({ ...prev, fileUrl: dataUrl }));

    // Background conversion for read mode + downloadable PDF
    queueReadModeConversion(dataUrl, file.name, v.kind);

    // Auto-fill metadata only for PDFs (existing helper supports PDFs)
    if (v.kind === "pdf") {
      const filenameHints = parseFilenameHints(file.name);
      const pdfMeta = await extractPdfMetadata(dataUrl);
      setBookForm(prev => ({
        ...prev,
        fileUrl: dataUrl,
        title: prev.title || pdfMeta.title || filenameHints.title || "",
        author: prev.author || pdfMeta.author || "",
        category: prev.category || pdfMeta.subject || filenameHints.subject || "",
        form: filenameHints.form || prev.form,
      }));
      toast.success("Details auto-filled from PDF");
    } else {
      const filenameHints = parseFilenameHints(file.name);
      setBookForm(prev => ({
        ...prev,
        fileUrl: dataUrl,
        title: prev.title || filenameHints.title || "",
        category: prev.category || filenameHints.subject || "",
        form: filenameHints.form || prev.form,
      }));
      toast.success("File attached");
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookForm.title.trim() || !bookForm.author.trim()) {
      toast.error("Title and author are required"); return;
    }
    if (!bookForm.fileUrl && !editing) {
      toast.error("A document file is required"); return;
    }
    if (editing) {
      persist(books.map(b => b.id === editing.id ? { ...b, ...bookForm, available: true } : b));
      toast.success("Book updated");
    } else {
      const newBook: Book = { ...bookForm, id: Date.now().toString(), available: true };
      persist([...books, newBook]);
      toast.success("Book added");
    }
    resetDialog();
  };

  const resetDialog = () => {
    setDialogOpen(false);
    setEditing(null);
    setBookForm(emptyForm);
    setFileName("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleEdit = (book: Book) => {
    setEditing(book);
    setBookForm({ title: book.title, author: book.author, category: book.category, form: book.form, cover: book.cover, fileUrl: book.fileUrl || "" });
    setFileName(book.fileUrl ? "Current file attached" : "");
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    persist(books.filter(b => b.id !== id));
    toast.success("Book removed");
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">School Library</h1>
          <p className="text-muted-foreground mt-1">Browse, read, and download books for your studies.</p>
        </div>
        {isStaff && (
          <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) resetDialog(); else setDialogOpen(true); }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Add Book</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>{editing ? "Edit Book" : "Add New Book"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* PDF Upload */}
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
                        <p className="text-sm text-muted-foreground">PDF, Word or PowerPoint (max 2 GB)</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input value={bookForm.title} onChange={e => setBookForm({ ...bookForm, title: e.target.value })} placeholder="Book title" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Author *</Label>
                    <Input value={bookForm.author} onChange={e => setBookForm({ ...bookForm, author: e.target.value })} placeholder="Author name" required />
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Input value={bookForm.category} onChange={e => setBookForm({ ...bookForm, category: e.target.value })} placeholder="e.g. Mathematics" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Form</Label>
                    <Select value={bookForm.form} onValueChange={v => setBookForm({ ...bookForm, form: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["Form 1", "Form 2", "Form 3", "Form 4"].map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Cover Emoji</Label>
                    <Input value={bookForm.cover} onChange={e => setBookForm({ ...bookForm, cover: e.target.value })} placeholder="📘" />
                  </div>
                </div>
                <Button type="submit" className="w-full">{editing ? "Update Book" : "Add Book"}</Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search books..." className="pl-10 h-11" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={form} onValueChange={setForm}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Form" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Forms</SelectItem>
            {forms.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {mostLoved.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-primary">
            <Heart className="w-5 h-5 fill-current text-rose-500" /> Most Loved Books
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mostLoved.map((book) => (
              <Card key={`loved-${book.id}`} className="border-2 border-rose-200/60 bg-rose-50/30 dark:bg-rose-950/10">
                <CardContent className="p-4 space-y-2">
                  <div className="text-4xl text-center py-2">{book.cover}</div>
                  <p className="font-semibold text-sm leading-tight line-clamp-2">{book.title}</p>
                  <div className="flex items-center justify-between text-xs">
                    <Badge variant="outline" className="text-[10px]">{book.form}</Badge>
                    <span className="flex items-center gap-1 text-rose-600 font-medium">
                      <Heart className="w-3 h-3 fill-current" /> {book._loves}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {sortedForms.map(formName => (
        <div key={formName} className="space-y-3">
          <h2 className="text-lg font-semibold text-primary">{formName}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {groupedByForm[formName].map(book => (
              <Card key={book.id} className="border-2 hover:shadow-md transition-shadow">
                <CardContent className="p-4 space-y-3">
                  <div className="text-5xl text-center py-3 bg-muted/50 rounded-lg">{book.cover}</div>
                  <div>
                    <p className="font-semibold text-sm leading-tight">{book.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{book.author}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">{book.category}</Badge>
                    {(loves[book.id] || 0) > 0 && (
                      <span className="flex items-center gap-1 text-[11px] text-rose-600 font-medium">
                        <Heart className="w-3 h-3 fill-current" /> {loves[book.id]}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 text-xs h-7 gap-1" onClick={() => {
                      if (book.fileUrl) {
                        const ext = getDocKind(book.fileUrl) || "pdf";
                        setReader({ url: book.fileUrl, name: `${book.title}.${ext}`, title: book.title });
                        bumpLove(book.id);
                      } else toast.info("File not yet available.");
                    }}>
                      <BookOpen className="w-3 h-3" /> Read
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 text-xs h-7 gap-1" onClick={async () => {
                      if (!book.fileUrl) { toast.info("File not yet available."); return; }
                      const kind = getDocKind(book.fileUrl) || "pdf";
                      let url = book.fileUrl;
                      if (kind !== "pdf") {
                        toast.info("Preparing PDF…");
                        const pdf = await convertToPdf(book.fileUrl, `${book.title}.${kind}`, kind);
                        if (pdf) url = pdf;
                        else toast.error("PDF conversion failed; downloading original.");
                      }
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `${book.title}.pdf`;
                      a.click();
                      bumpLove(book.id);
                    }}>
                      <Download className="w-3 h-3" /> Download
                    </Button>
                  </div>

                  {isStaff && (
                    <div className="flex gap-1 pt-1 border-t">
                      <Button variant="ghost" size="sm" className="flex-1 text-xs h-7 gap-1" onClick={() => handleEdit(book)}>
                        <Pencil className="w-3 h-3" /> Edit
                      </Button>
                      <Button variant="ghost" size="sm" className="flex-1 text-xs h-7 gap-1 text-destructive" onClick={() => handleDelete(book.id)}>
                        <Trash2 className="w-3 h-3" /> Delete
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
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
