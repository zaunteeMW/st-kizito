import { useState } from "react";
import { pastPapers } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, BookOpen } from "lucide-react";
import { toast } from "sonner";

export default function PastPapers() {
  const [subject, setSubject] = useState("all");
  const [form, setForm] = useState("all");

  const subjects = [...new Set(pastPapers.map(p => p.subject))];
  const forms = [...new Set(pastPapers.map(p => p.form))];

  const filtered = pastPapers.filter(p =>
    (subject === "all" || p.subject === subject) &&
    (form === "all" || p.form === form)
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold">Past Papers</h1>
        <p className="text-muted-foreground mt-1">Access previous examination papers for revision.</p>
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
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  size="sm"
                  onClick={() => {
                    if (paper.fileUrl) {
                      window.open(paper.fileUrl, "_blank");
                    } else {
                      toast.info("Paper will be available soon!");
                    }
                  }}
                >
                  <BookOpen className="w-4 h-4" /> Read
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  size="sm"
                  onClick={() => {
                    if (paper.fileUrl) {
                      const link = document.createElement("a");
                      link.href = paper.fileUrl;
                      link.download = `${paper.subject}_${paper.year}_${paper.term}.pdf`;
                      link.click();
                    } else {
                      toast.info("Download will be available soon!");
                    }
                  }}
                >
                  <Download className="w-4 h-4" /> Download
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
