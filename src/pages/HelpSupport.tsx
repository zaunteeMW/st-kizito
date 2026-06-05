import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search, LifeBuoy, BookOpen, AlertCircle, Send, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { addTeacherNotification } from "@/lib/notifications";
import { tutorialVideos } from "@/lib/videos";

const FAQS: { q: string; a: string; cat: string }[] = [
  { cat: "Account", q: "How do I log in as a student?", a: "Use your full name and date of birth on the Student Login page. If they don't work, contact your school administrator." },
  { cat: "Account", q: "I forgot my password — what should I do?", a: "Only the school administrator can reset staff passwords. Visit the User Management page or contact admin." },
  { cat: "Library", q: "How do I download a book?", a: "Open the Library, find your book, then click Download. Large files (up to 2 GB) may take a moment." },
  { cat: "Library", q: "What file types can I upload?", a: "PDF (.pdf), Word (.doc, .docx). Max 2 GB per file." },
  { cat: "Past Papers", q: "How are past papers organised?", a: "By Form (1-4) and Subject. Use the filters at the top of the Past Papers page." },
  { cat: "Online Class", q: "How do I join an online class?", a: "Open Online Class and click Join on the scheduled session — it opens a Jitsi video room in a new tab." },
  { cat: "Announcements", q: "Why don't I see new announcements?", a: "Make sure you've opened the Announcements page recently. Unread items show a red badge on the sidebar." },
  { cat: "Tutorials", q: "Can teachers upload tutorial videos?", a: "Only Admins can publish new tutorials. Teachers can watch and share with students." },
];

const CATEGORIES = ["All", ...Array.from(new Set(FAQS.map(f => f.cat)))];

export default function HelpSupport() {
  const { staff, student, isStaff } = useAuth();
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");

  const [report, setReport] = useState({ subject: "", details: "", severity: "medium" as "low" | "medium" | "high" });

  const faqs = useMemo(() => {
    const q = search.toLowerCase().trim();
    return FAQS.filter(f =>
      (cat === "All" || f.cat === cat) &&
      (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
    );
  }, [search, cat]);

  const featuredTutorials = useMemo(() => {
    const q = search.toLowerCase().trim();
    const list = q
      ? tutorialVideos.filter(v => v.title.toLowerCase().includes(q) || v.subject.toLowerCase().includes(q))
      : tutorialVideos;
    return list.slice(0, 6);
  }, [search]);

  const submitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!report.subject.trim() || !report.details.trim()) {
      toast.error("Please fill out the subject and details.");
      return;
    }
    const author = isStaff ? staff?.fullName || staff?.username : student?.name;
    addTeacherNotification({
      type: "report",
      title: `[${report.severity.toUpperCase()}] ${report.subject}`,
      body: report.details,
      author: author || "Anonymous",
    });
    toast.success("Problem reported. Staff have been notified.");
    setReport({ subject: "", details: "", severity: "medium" });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
          <LifeBuoy className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-serif font-bold">Help & Support Center</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Search tutorials and FAQs, or report a problem to school staff.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search FAQs and tutorials..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={cat} onValueChange={setCat}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* FAQs */}
      <Card className="border-2">
        <CardContent className="p-5">
          <h2 className="font-serif text-lg font-semibold mb-3 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" /> Frequently Asked Questions
          </h2>
          {faqs.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No FAQs match your search.</p>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((f, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left">
                    <span className="flex-1">{f.q}</span>
                    <span className="text-[10px] uppercase tracking-wide bg-muted px-2 py-0.5 rounded-full mr-2">{f.cat}</span>
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>

      {/* Tutorials */}
      <Card className="border-2">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
              <Play className="w-5 h-5 text-primary" /> Featured Tutorials
            </h2>
            <Link to="/tutorials" className="text-xs text-primary font-medium hover:underline">View all →</Link>
          </div>
          {featuredTutorials.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No tutorials match your search.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {featuredTutorials.map(v => (
                <a key={v.id} href={`https://www.youtube.com/watch?v=${v.youtubeId}`} target="_blank" rel="noreferrer"
                   className="group block rounded-lg overflow-hidden border hover:border-primary/40 transition-colors">
                  <div className="relative aspect-video bg-muted">
                    <img src={`https://img.youtube.com/vi/${v.youtubeId}/mqdefault.jpg`} alt={v.title} className="w-full h-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 flex items-center justify-center bg-foreground/20 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="text-xs font-medium line-clamp-2">{v.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{v.subject} · {v.form}</p>
                  </div>
                </a>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Report a problem */}
      <Card className="border-2">
        <CardContent className="p-5">
          <h2 className="font-serif text-lg font-semibold mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-destructive" /> Report a Problem
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Send a report to school staff. Teachers will be notified immediately.
          </p>
          <form onSubmit={submitReport} className="space-y-3">
            <div className="grid sm:grid-cols-[1fr,180px] gap-3">
              <div className="space-y-1.5">
                <Label>Subject</Label>
                <Input value={report.subject} onChange={e => setReport({ ...report, subject: e.target.value })} placeholder="Short summary" />
              </div>
              <div className="space-y-1.5">
                <Label>Severity</Label>
                <Select value={report.severity} onValueChange={(v: any) => setReport({ ...report, severity: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Details</Label>
              <Textarea rows={4} value={report.details} onChange={e => setReport({ ...report, details: e.target.value })} placeholder="Describe what happened, what you expected, and any steps to reproduce." />
            </div>
            <Button type="submit" className="gap-2"><Send className="w-4 h-4" /> Submit Report</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
