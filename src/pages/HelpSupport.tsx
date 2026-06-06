import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Search, LifeBuoy, BookOpen, Send, Paperclip, Inbox,
  Ticket, MessageCircle, ChevronRight, Loader2, ShieldCheck, X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { addTeacherNotification } from "@/lib/notifications";
import {
  TICKET_CATEGORIES, STATUS_LABEL,
  type SupportTicket, type TicketStatus, type TicketPriority,
  createTicket, listTickets, updateTicketStatus, listResponses, addResponse,
  uploadTicketAttachment, markUserTicketsSeen,
} from "@/lib/support-tickets";

const FAQS: { q: string; a: string; cat: string }[] = [
  { cat: "Account Issues", q: "How do I log in as a student?", a: "Use your full name and date of birth on the Student Login page. If they don't work, contact your school administrator." },
  { cat: "Login Problems", q: "I forgot my password — what should I do?", a: "Only the school administrator can reset staff passwords. Submit a support request below." },
  { cat: "Document Access", q: "How do I download a book?", a: "Open the Library, find your book, then click Download. Large files (up to 2 GB) may take a moment." },
  { cat: "Document Access", q: "What file types can I upload?", a: "PDF (.pdf), Word (.doc, .docx). Max 2 GB per file." },
  { cat: "Document Access", q: "How are past papers organised?", a: "By Form (1-4) and Subject. Use the filters at the top of the Past Papers page." },
  { cat: "Tutorials", q: "Can teachers upload tutorial videos?", a: "Only Admins can publish new tutorials. Teachers can watch and share with students." },
  { cat: "Discussion Groups", q: "Why can't I post in a group?", a: "Make sure you're signed in as a student. Teachers have read-only access to discussion groups." },
  { cat: "Announcements", q: "Why don't I see new announcements?", a: "Unread items show a red badge on the sidebar. Open the Announcements page to mark them as read." },
];

const STATUS_BADGE: Record<TicketStatus, string> = {
  open: "bg-blue-600/15 text-blue-700 dark:text-blue-300",
  in_progress: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  resolved: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
  closed: "bg-muted text-muted-foreground",
};

const PRIORITY_BADGE: Record<TicketPriority, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  high: "bg-destructive/15 text-destructive",
};

export default function HelpSupport() {
  const { staff, student, isStaff, isAdmin, isTeacher } = useAuth();

  const currentUser = useMemo(() => {
    if (isStaff && staff) {
      return {
        id: `staff:${staff.username}`,
        name: staff.fullName || staff.username,
        role: (isTeacher ? "teacher" : "admin") as "teacher" | "admin",
        klass: null as string | null,
      };
    }
    if (student) {
      return {
        id: `student:${student.name}`,
        name: student.name,
        role: "student" as const,
        klass: student.form || null,
      };
    }
    return null;
  }, [staff, student, isStaff, isTeacher]);

  const canSubmit = currentUser?.role === "student" || currentUser?.role === "teacher";

  const [tab, setTab] = useState<"faqs" | "submit" | "tickets">("faqs");
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<string>("All");

  // submit form
  const [form, setForm] = useState({
    subject: "",
    category: "Account Issues" as string,
    description: "",
    priority: "medium" as TicketPriority,
  });
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // tickets list
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [selected, setSelected] = useState<SupportTicket | null>(null);

  // admin filters
  const [aStatus, setAStatus] = useState<"all" | TicketStatus>("all");
  const [aRole, setARole] = useState<"all" | "student" | "teacher">("all");
  const [aPriority, setAPriority] = useState<"all" | TicketPriority>("all");
  const [aCat, setACat] = useState<string>("All");
  const [aSearch, setASearch] = useState("");

  const loadTickets = async () => {
    if (!currentUser) return;
    setLoadingTickets(true);
    try {
      const list = await listTickets(
        isAdmin ? {} : { submitterId: currentUser.id }
      );
      setTickets(list);
      if (!isAdmin) markUserTicketsSeen(currentUser.id);
    } catch (e: any) {
      toast.error("Couldn't load tickets: " + (e?.message || e));
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    if (tab === "tickets") loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, isAdmin]);

  const faqs = useMemo(() => {
    const q = search.toLowerCase().trim();
    return FAQS.filter(f =>
      (cat === "All" || f.cat === cat) &&
      (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
    );
  }, [search, cat]);

  const suggestedFaqs = useMemo(() => {
    const q = (form.subject + " " + form.description).toLowerCase().trim();
    if (q.length < 3) return [];
    return FAQS.filter(f =>
      f.cat === form.category ||
      f.q.toLowerCase().includes(q.slice(0, 20)) ||
      q.includes(f.cat.toLowerCase())
    ).slice(0, 3);
  }, [form.subject, form.description, form.category]);

  const adminTickets = useMemo(() => {
    const q = aSearch.toLowerCase().trim();
    return tickets.filter(t =>
      (aStatus === "all" || t.status === aStatus) &&
      (aRole === "all" || t.submitter_role === aRole) &&
      (aPriority === "all" || t.priority === aPriority) &&
      (aCat === "All" || t.category === aCat) &&
      (!q || t.ticket_number.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.submitter_name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q))
    );
  }, [tickets, aStatus, aRole, aPriority, aCat, aSearch]);

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !canSubmit) {
      toast.error("Only students and teachers can submit support requests.");
      return;
    }
    if (!form.subject.trim() || !form.description.trim()) {
      toast.error("Subject and description are required.");
      return;
    }
    setSubmitting(true);
    try {
      let attachment_url: string | null = null;
      let attachment_name: string | null = null;
      if (file) {
        if (file.size > 2 * 1024 * 1024 * 1024) {
          toast.error("Attachment exceeds 2 GB limit.");
          setSubmitting(false);
          return;
        }
        const up = await uploadTicketAttachment(file);
        attachment_url = up.url;
        attachment_name = up.name;
      }
      const t = await createTicket({
        submitter_id: currentUser.id,
        submitter_name: currentUser.name,
        submitter_role: currentUser.role as "student" | "teacher",
        submitter_class: currentUser.klass,
        subject: form.subject.trim(),
        category: form.category,
        description: form.description.trim(),
        priority: form.priority,
        attachment_url,
        attachment_name,
      });
      // notify admins (re-uses the existing staff notification channel)
      addTeacherNotification({
        type: "report",
        title: `[${form.priority.toUpperCase()}] ${t.ticket_number} · ${form.subject}`,
        body: form.description,
        author: `${currentUser.name} (${currentUser.role})`,
      });
      toast.success(`Submitted. Your ticket number is ${t.ticket_number}`);
      setForm({ subject: "", category: "Account Issues", description: "", priority: "medium" });
      setFile(null);
      setTab("tickets");
    } catch (e: any) {
      toast.error("Failed to submit: " + (e?.message || e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
          <LifeBuoy className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-serif font-bold">Help & Support Center</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAdmin
              ? "Manage support requests submitted by students and teachers."
              : "Browse FAQs, submit a request to the administrator, or track your tickets."}
          </p>
        </div>
        {isAdmin && (
          <Badge className="bg-blue-600 text-white gap-1.5">
            <ShieldCheck className="w-3 h-3" /> Admin Access
          </Badge>
        )}
      </div>

      <Tabs value={tab} onValueChange={(v: any) => setTab(v)}>
        <TabsList className="grid w-full grid-cols-3 sm:w-auto sm:inline-grid">
          <TabsTrigger value="faqs" className="gap-1.5"><BookOpen className="w-4 h-4" /> FAQs</TabsTrigger>
          {canSubmit && (
            <TabsTrigger value="submit" className="gap-1.5"><Send className="w-4 h-4" /> Submit Request</TabsTrigger>
          )}
          <TabsTrigger value="tickets" className="gap-1.5">
            <Ticket className="w-4 h-4" /> {isAdmin ? "All Tickets" : "My Tickets"}
          </TabsTrigger>
        </TabsList>

        {/* FAQs tab */}
        <TabsContent value="faqs" className="space-y-4 mt-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search FAQs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={cat} onValueChange={setCat}>
              <SelectTrigger className="w-full sm:w-56"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Categories</SelectItem>
                {TICKET_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <Card className="border-2">
            <CardContent className="p-5">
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

          {canSubmit && (
            <div className="text-center">
              <Button onClick={() => setTab("submit")} variant="outline" className="gap-1.5">
                Can't find an answer? Submit a request <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Submit tab */}
        {canSubmit && (
          <TabsContent value="submit" className="mt-4">
            <Card className="border-2">
              <CardContent className="p-5">
                <form onSubmit={submitTicket} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-muted/50 px-3 py-2">
                      <span className="text-muted-foreground">Name:</span> <span className="font-medium">{currentUser?.name}</span>
                    </div>
                    <div className="rounded-lg bg-muted/50 px-3 py-2">
                      <span className="text-muted-foreground">Role:</span>{" "}
                      <span className="font-medium capitalize">{currentUser?.role}</span>
                      {currentUser?.klass && <> · <span className="font-medium">{currentUser.klass}</span></>}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-[1fr,200px] gap-3">
                    <div className="space-y-1.5">
                      <Label>Subject *</Label>
                      <Input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="Short summary" maxLength={200} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Priority</Label>
                      <Select value={form.priority} onValueChange={(v: TicketPriority) => setForm({ ...form, priority: v })}>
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
                    <Label>Category *</Label>
                    <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {TICKET_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Description *</Label>
                    <Textarea rows={5} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the issue, what you expected, and any steps to reproduce." maxLength={3000} />
                  </div>

                  {suggestedFaqs.length > 0 && (
                    <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
                      <p className="text-xs font-semibold text-primary mb-2">These FAQs may help right away:</p>
                      <ul className="space-y-1">
                        {suggestedFaqs.map((f, i) => (
                          <li key={i} className="text-xs"><span className="font-medium">Q:</span> {f.q}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label>Attachment (optional)</Label>
                    <div className="flex items-center gap-2">
                      <label className="flex-1">
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,image/*"
                          onChange={(e) => setFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                        <span className="flex items-center gap-2 text-sm border rounded-md px-3 py-2 cursor-pointer hover:bg-muted transition-colors">
                          <Paperclip className="w-4 h-4" />
                          {file ? file.name : "Choose a PDF, DOC, or image"}
                        </span>
                      </label>
                      {file && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => setFile(null)}>
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <Button type="submit" disabled={submitting} className="gap-2">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    {submitting ? "Submitting..." : "Submit Request"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Tickets tab */}
        <TabsContent value="tickets" className="mt-4 space-y-4">
          {isAdmin && (
            <Card className="border-2">
              <CardContent className="p-4 grid gap-2 sm:grid-cols-5">
                <div className="relative sm:col-span-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Search by ticket #, name, subject..." value={aSearch} onChange={(e) => setASearch(e.target.value)} className="pl-9" />
                </div>
                <Select value={aStatus} onValueChange={(v: any) => setAStatus(v)}>
                  <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={aRole} onValueChange={(v: any) => setARole(v)}>
                  <SelectTrigger><SelectValue placeholder="Role" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All roles</SelectItem>
                    <SelectItem value="student">Students</SelectItem>
                    <SelectItem value="teacher">Teachers</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={aPriority} onValueChange={(v: any) => setAPriority(v)}>
                  <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All priorities</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={aCat} onValueChange={setACat}>
                  <SelectTrigger className="sm:col-span-5"><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All categories</SelectItem>
                    {TICKET_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          )}

          {loadingTickets ? (
            <div className="text-center py-10 text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin inline mr-2" /> Loading...</div>
          ) : (isAdmin ? adminTickets : tickets).length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="p-10 text-center text-muted-foreground">
                <Inbox className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">{isAdmin ? "No tickets match your filters." : "You haven't submitted any tickets yet."}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {(isAdmin ? adminTickets : tickets).map(t => (
                <button
                  key={t.id}
                  onClick={() => setSelected(t)}
                  className="w-full text-left rounded-lg border-2 bg-card p-4 hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-start gap-3 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-primary">{t.ticket_number}</span>
                        <Badge className={STATUS_BADGE[t.status]}>{STATUS_LABEL[t.status]}</Badge>
                        <Badge className={PRIORITY_BADGE[t.priority]}>{t.priority}</Badge>
                        <span className="text-[10px] uppercase tracking-wide text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{t.category}</span>
                      </div>
                      <h3 className="font-semibold mt-1 truncate">{t.subject}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {isAdmin ? `${t.submitter_name} · ${t.submitter_role}${t.submitter_class ? ` · ${t.submitter_class}` : ""} · ` : ""}
                        {new Date(t.created_at).toLocaleString()}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground mt-1" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {selected && (
        <TicketDialog
          ticket={selected}
          isAdmin={!!isAdmin}
          currentUser={currentUser}
          onClose={() => setSelected(null)}
          onChanged={loadTickets}
        />
      )}
    </div>
  );
}

function TicketDialog({
  ticket, isAdmin, currentUser, onClose, onChanged,
}: {
  ticket: SupportTicket;
  isAdmin: boolean;
  currentUser: { id: string; name: string; role: string } | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [responses, setResponses] = useState<Awaited<ReturnType<typeof listResponses>>>([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState("");
  const [posting, setPosting] = useState(false);
  const [status, setStatus] = useState<TicketStatus>(ticket.status);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try { setResponses(await listResponses(ticket.id)); }
      catch (e: any) { toast.error(e?.message || "Failed to load responses"); }
      finally { setLoading(false); }
    })();
  }, [ticket.id]);

  const sendReply = async () => {
    if (!reply.trim() || !currentUser) return;
    setPosting(true);
    try {
      await addResponse({
        ticket_id: ticket.id,
        author: currentUser.name,
        author_role: currentUser.role,
        message: reply.trim(),
      });
      setReply("");
      setResponses(await listResponses(ticket.id));
      // bump updated_at so user sees a notification
      if (isAdmin && status === "open") {
        await updateTicketStatus(ticket.id, "in_progress");
        setStatus("in_progress");
      } else {
        await updateTicketStatus(ticket.id, status);
      }
      onChanged();
      toast.success("Reply posted");
    } catch (e: any) {
      toast.error(e?.message || "Failed to post reply");
    } finally {
      setPosting(false);
    }
  };

  const changeStatus = async (s: TicketStatus) => {
    setStatus(s);
    try {
      await updateTicketStatus(ticket.id, s);
      toast.success(`Status: ${STATUS_LABEL[s]}`);
      onChanged();
    } catch (e: any) {
      toast.error(e?.message || "Failed to update status");
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm text-primary">{ticket.ticket_number}</span>
            <Badge className={STATUS_BADGE[status]}>{STATUS_LABEL[status]}</Badge>
            <Badge className={PRIORITY_BADGE[ticket.priority]}>{ticket.priority}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h3 className="font-serif text-lg font-semibold">{ticket.subject}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {ticket.submitter_name} ({ticket.submitter_role}){ticket.submitter_class ? ` · ${ticket.submitter_class}` : ""} ·{" "}
              {new Date(ticket.created_at).toLocaleString()} · {ticket.category}
            </p>
          </div>

          <div className="rounded-lg bg-muted/50 p-3 text-sm whitespace-pre-wrap">{ticket.description}</div>

          {ticket.attachment_url && (
            <a href={ticket.attachment_url} target="_blank" rel="noreferrer"
               className="inline-flex items-center gap-2 text-sm text-primary hover:underline">
              <Paperclip className="w-4 h-4" /> {ticket.attachment_name || "Attachment"}
            </a>
          )}

          {isAdmin && (
            <div className="flex items-center gap-2">
              <Label className="text-xs">Set status:</Label>
              <Select value={status} onValueChange={(v: TicketStatus) => changeStatus(v)}>
                <SelectTrigger className="w-44 h-8"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="border-t pt-3 space-y-3">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <MessageCircle className="w-4 h-4" /> Conversation ({responses.length})
            </h4>
            {loading ? (
              <p className="text-xs text-muted-foreground"><Loader2 className="w-3 h-3 animate-spin inline mr-1" /> Loading...</p>
            ) : responses.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No responses yet.</p>
            ) : (
              <div className="space-y-2">
                {responses.map(r => (
                  <div key={r.id} className={`rounded-lg p-3 text-sm ${r.author_role === "admin" ? "bg-blue-600/10 border border-blue-600/20" : "bg-muted/50"}`}>
                    <div className="text-xs text-muted-foreground mb-1">
                      <span className="font-semibold text-foreground">{r.author}</span> · {r.author_role} · {new Date(r.created_at).toLocaleString()}
                    </div>
                    <div className="whitespace-pre-wrap">{r.message}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <Textarea
                rows={3}
                placeholder={isAdmin ? "Reply to user..." : "Add an update or follow-up..."}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <Button onClick={sendReply} disabled={posting || !reply.trim()} className="gap-2">
                {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {posting ? "Sending..." : "Send Reply"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
