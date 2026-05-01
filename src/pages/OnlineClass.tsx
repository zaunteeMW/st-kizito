import { useState, useEffect, useRef, useMemo } from "react";
import { useAuth } from "@/lib/auth";
import { markOnlineClassSeen } from "@/lib/online-class-notifications";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import {
  Video, Calendar, MessageSquare, Plus, ExternalLink, Send, Users, Clock,
  Trash2, Bell, BellRing, FileText, BookOpen, CalendarDays, List, Inbox,
  Upload, Download, X as XIcon,
} from "lucide-react";

interface ResourceLink {
  id: string;
  title: string;
  fileName: string;
  fileUrl: string; // base64 data URL
  size: number;
}

interface ScheduledClass {
  id: string;
  title: string;
  subject: string;
  form: string;
  date: string;
  time: string;
  link: string;
  teacher: string;
  createdAt: string;
  resources?: ResourceLink[];
}

interface ChatMessage {
  id: string;
  subject: string;
  sender: string;
  role: "student" | "staff";
  message: string;
  timestamp: string;
}

interface ActiveRoomMeta {
  slug: string;
  subject: string;
  teacher: string;
  startedAt: string;
}

const SUBJECTS = [
  "Mathematics", "Biology", "Chemistry", "Physics", "English",
  "Agriculture", "Geography", "Computer Studies", "Business Studies",
  "Chichewa", "Bible Knowledge", "Social Studies", "Life Skills",
];

const FORMS = ["All Forms", "Form 1", "Form 2", "Form 3", "Form 4"];

const ACTIVE_ROOMS_KEY = "active_live_rooms";
const REMINDERS_KEY = "class_reminders";
const ROOM_HEARTBEAT_MS = 30_000; // mark a room stale after 30s without ping

// ─── helpers ───
function getScheduledClasses(): ScheduledClass[] {
  const saved = localStorage.getItem("scheduled_classes");
  return saved ? JSON.parse(saved) : [];
}
function saveScheduledClasses(classes: ScheduledClass[]) {
  localStorage.setItem("scheduled_classes", JSON.stringify(classes));
}
function getChatMessages(): ChatMessage[] {
  const saved = localStorage.getItem("class_chat_messages");
  return saved ? JSON.parse(saved) : [];
}
function saveChatMessages(messages: ChatMessage[]) {
  localStorage.setItem("class_chat_messages", JSON.stringify(messages));
}
function getActiveRooms(): Record<string, ActiveRoomMeta & { lastPing: number }> {
  const saved = localStorage.getItem(ACTIVE_ROOMS_KEY);
  const all = saved ? JSON.parse(saved) : {};
  const now = Date.now();
  // prune stale
  const fresh: typeof all = {};
  for (const k in all) {
    if (now - all[k].lastPing < ROOM_HEARTBEAT_MS) fresh[k] = all[k];
  }
  return fresh;
}
function saveActiveRoom(meta: ActiveRoomMeta) {
  const all = getActiveRooms();
  all[meta.slug] = { ...meta, lastPing: Date.now() };
  localStorage.setItem(ACTIVE_ROOMS_KEY, JSON.stringify(all));
}
function pingRoom(slug: string) {
  const all = getActiveRooms();
  if (all[slug]) {
    all[slug].lastPing = Date.now();
    localStorage.setItem(ACTIVE_ROOMS_KEY, JSON.stringify(all));
  }
}
function leaveRoom(slug: string) {
  const all = getActiveRooms();
  delete all[slug];
  localStorage.setItem(ACTIVE_ROOMS_KEY, JSON.stringify(all));
}
function getReminders(): string[] {
  const saved = localStorage.getItem(REMINDERS_KEY);
  return saved ? JSON.parse(saved) : [];
}
function saveReminders(ids: string[]) {
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(ids));
}

function initials(name: string) {
  return name.split(/\s+/).map(n => n[0]).slice(0, 2).join("").toUpperCase();
}

// ─── Live Rooms Tab ───
function LiveRooms() {
  const { isStaff, staff } = useAuth();
  const [roomName, setRoomName] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [activeRooms, setActiveRooms] = useState(getActiveRooms);

  // Refresh active rooms list every 5s
  useEffect(() => {
    const id = setInterval(() => setActiveRooms(getActiveRooms()), 5000);
    return () => clearInterval(id);
  }, []);

  // Heartbeat the room you're in
  useEffect(() => {
    if (!activeRoom) return;
    pingRoom(activeRoom);
    const id = setInterval(() => pingRoom(activeRoom), 10_000);
    return () => clearInterval(id);
  }, [activeRoom]);

  const createRoom = () => {
    const name = roomName.trim() || `${selectedSubject}-class`;
    const slug = name.replace(/\s+/g, "-").toLowerCase();
    saveActiveRoom({
      slug,
      subject: selectedSubject,
      teacher: staff?.username || "Teacher",
      startedAt: new Date().toISOString(),
    });
    setActiveRoom(slug);
    setRoomName("");
    toast.success(`Live room "${name}" started!`);
  };

  const joinRoom = (slug: string) => setActiveRoom(slug);

  const leaveActive = () => {
    if (activeRoom && isStaff) leaveRoom(activeRoom);
    setActiveRoom(null);
    setActiveRooms(getActiveRooms());
  };

  if (activeRoom) {
    const meta = activeRooms[activeRoom];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
            </span>
            <h3 className="font-semibold text-lg">Live: {activeRoom}</h3>
            {meta && <Badge variant="secondary">{meta.subject}</Badge>}
          </div>
          <Button variant="outline" size="sm" onClick={leaveActive}>
            {isStaff ? "End Room" : "Leave Room"}
          </Button>
        </div>
        <div className="aspect-video bg-muted rounded-lg overflow-hidden border">
          <iframe
            src={`https://meet.jit.si/${activeRoom}?lang=en`}
            allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
            className="w-full h-full"
            title="Jitsi Video Call"
          />
        </div>
      </div>
    );
  }

  const liveSlugs = Object.values(activeRooms);
  const liveBySubject = new Map(liveSlugs.map(r => [r.subject, r]));

  return (
    <div className="space-y-6">
      {/* Live now banner */}
      <Card className="border-primary/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
            </span>
            Live Now ({liveSlugs.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {liveSlugs.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No live rooms right now. {isStaff ? "Start one below." : "Check back soon!"}
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {liveSlugs.map((r) => (
                <button
                  key={r.slug}
                  onClick={() => joinRoom(r.slug)}
                  className="flex items-center gap-3 p-3 rounded-lg border hover:border-primary hover:bg-accent/50 transition text-left"
                >
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {initials(r.teacher)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">{r.subject}</span>
                      <span className="relative flex h-2 w-2 flex-shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {r.teacher} • started {new Date(r.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">JOIN</Badge>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Staff: create */}
      {isStaff && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Video className="w-4 h-4" /> Create a Live Room
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input
                placeholder="Room name (optional)"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="flex-1"
              />
              <Button onClick={createRoom} className="gap-2">
                <Plus className="w-4 h-4" /> Go Live
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick join by subject */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick Join by Subject</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {SUBJECTS.map((s) => {
              const live = liveBySubject.get(s);
              const slug = live?.slug || `stkizito-${s.toLowerCase().replace(/\s+/g, "-")}`;
              return (
                <button
                  key={s}
                  onClick={() => joinRoom(slug)}
                  className={`group relative flex flex-col items-start gap-1 p-3 rounded-lg border text-left transition ${
                    live ? "border-primary/40 bg-primary/5 hover:bg-primary/10" : "hover:bg-accent/50"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    {live && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-red-600">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                        </span>
                        LIVE
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-medium">{s}</span>
                  <span className="text-[10px] text-muted-foreground truncate w-full">
                    {live ? `${live.teacher} hosting` : "Tap to enter"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">Or join by room name:</p>
            <div className="flex gap-2">
              <Input
                placeholder="Enter room name..."
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="flex-1"
              />
              <Button
                variant="secondary"
                onClick={() => joinRoom(roomName.trim().replace(/\s+/g, "-").toLowerCase())}
                disabled={!roomName.trim()}
              >
                Join
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Schedule Tab ───
function ScheduleTab() {
  const { isStaff, staff, student } = useAuth();
  const [classes, setClasses] = useState<ScheduledClass[]>(getScheduledClasses);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"list" | "calendar">("list");
  const [reminders, setRemindersState] = useState<string[]>(getReminders);

  const studentForm = student?.form || "";
  const [formFilter, setFormFilter] = useState<string>(
    isStaff ? "All Forms" : (studentForm || "All Forms")
  );

  const [form, setForm] = useState({
    title: "", subject: "Mathematics", form: "All Forms",
    date: "", time: "", link: "",
    resources: [] as ResourceLink[],
  });

  // Visibility: students restricted to their form; staff filtered by selector
  const visibleClasses = useMemo(() => {
    let list = classes;
    if (!isStaff) {
      list = list.filter(c => c.form === "All Forms" || c.form === studentForm);
    }
    if (formFilter !== "All Forms") {
      list = list.filter(c => c.form === "All Forms" || c.form === formFilter);
    }
    return list;
  }, [classes, isStaff, studentForm, formFilter]);

  const upcoming = useMemo(() =>
    visibleClasses
      .filter(c => new Date(`${c.date}T${c.time}`) >= new Date())
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime()),
    [visibleClasses]
  );

  const past = useMemo(() =>
    visibleClasses
      .filter(c => new Date(`${c.date}T${c.time}`) < new Date())
      .sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()),
    [visibleClasses]
  );

  // Reminder watcher: fires browser notification 10 min before start
  useEffect(() => {
    const fired = new Set<string>();
    const id = setInterval(() => {
      const now = Date.now();
      classes.forEach(c => {
        if (!reminders.includes(c.id)) return;
        if (fired.has(c.id)) return;
        const start = new Date(`${c.date}T${c.time}`).getTime();
        const diff = start - now;
        if (diff > 0 && diff <= 10 * 60 * 1000) {
          fired.add(c.id);
          const msg = `${c.title} (${c.subject}) starts in ${Math.round(diff / 60000)} min`;
          toast(msg, { icon: <BellRing className="w-4 h-4" /> });
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Class starting soon", { body: msg });
          }
        }
      });
    }, 30_000);
    return () => clearInterval(id);
  }, [classes, reminders]);

  const toggleReminder = async (id: string) => {
    let next: string[];
    if (reminders.includes(id)) {
      next = reminders.filter(x => x !== id);
      toast("Reminder removed");
    } else {
      next = [...reminders, id];
      if ("Notification" in window && Notification.permission === "default") {
        try { await Notification.requestPermission(); } catch {}
      }
      toast.success("You'll be reminded 10 minutes before");
    }
    setRemindersState(next);
    saveReminders(next);
  };

  const addSchedule = () => {
    if (!form.title || !form.date || !form.time) {
      toast.error("Please fill in all required fields");
      return;
    }
    const newClass: ScheduledClass = {
      id: Date.now().toString(),
      ...form,
      link: form.link || `https://meet.jit.si/stkizito-${form.subject.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      teacher: staff?.username || "Teacher",
      createdAt: new Date().toISOString(),
    };
    const updated = [...classes, newClass];
    setClasses(updated);
    saveScheduledClasses(updated);
    setForm({ title: "", subject: "Mathematics", form: "All Forms", date: "", time: "", link: "", resources: [] });
    setOpen(false);
    toast.success("Class scheduled!");
  };

  const deleteClass = (id: string) => {
    const updated = classes.filter(c => c.id !== id);
    setClasses(updated);
    saveScheduledClasses(updated);
    toast.success("Class removed");
  };

  // Upload PDF resources directly
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleResourceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newResources: ResourceLink[] = [];
    for (const file of files) {
      if (file.type !== "application/pdf") {
        toast.error(`${file.name}: only PDF files allowed`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name}: must be under 10 MB`);
        continue;
      }
      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      newResources.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: file.name.replace(/\.pdf$/i, ""),
        fileName: file.name,
        fileUrl: dataUrl,
        size: file.size,
      });
    }
    if (newResources.length > 0) {
      setForm({ ...form, resources: [...form.resources, ...newResources] });
      toast.success(`${newResources.length} file(s) attached`);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeResource = (id: string) => {
    setForm({ ...form, resources: form.resources.filter(r => r.id !== id) });
  };

  const ClassCard = ({ cls, showDelete }: { cls: ScheduledClass; showDelete: boolean }) => {
    const reminded = reminders.includes(cls.id);
    return (
      <Card key={cls.id}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm">{cls.title}</h4>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <Badge variant="secondary" className="text-xs">{cls.subject}</Badge>
                <Badge variant="outline" className="text-xs">{cls.form}</Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(cls.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {cls.time}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">by {cls.teacher}</p>
              {cls.resources && cls.resources.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {cls.resources.map(r => (
                    <div key={r.id} className="inline-flex items-center gap-1 rounded-md border bg-muted/40 pl-2 pr-1 py-0.5 text-[10px]">
                      <FileText className="w-2.5 h-2.5 text-primary" />
                      <span className="truncate max-w-[140px]">{r.title}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (r.fileUrl) window.open(r.fileUrl, "_blank");
                          else toast.error("File unavailable");
                        }}
                        className="ml-0.5 p-0.5 rounded hover:bg-background"
                        title="Open"
                      >
                        <BookOpen className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!r.fileUrl) return toast.error("File unavailable");
                          const a = document.createElement("a");
                          a.href = r.fileUrl;
                          a.download = r.fileName || `${r.title}.pdf`;
                          a.click();
                        }}
                        className="p-0.5 rounded hover:bg-background"
                        title="Download"
                      >
                        <Download className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              {!isStaff && (
                <Button
                  size="sm"
                  variant={reminded ? "default" : "outline"}
                  className="gap-1 text-xs"
                  onClick={() => toggleReminder(cls.id)}
                  title={reminded ? "Reminder set" : "Remind me 10 min before"}
                >
                  {reminded ? <BellRing className="w-3 h-3" /> : <Bell className="w-3 h-3" />}
                </Button>
              )}
              <Button size="sm" variant="outline" className="gap-1 text-xs" asChild>
                <a href={cls.link} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-3 h-3" /> Join
                </a>
              </Button>
              {showDelete && (
                <Button size="sm" variant="ghost" onClick={() => deleteClass(cls.id)}>
                  <Trash2 className="w-3 h-3 text-destructive" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Build a 7-day calendar starting today
  const weekDays = useMemo(() => {
    const days: Date[] = [];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 7; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i);
      days.push(d);
    }
    return days;
  }, []);

  const classesByDay = useMemo(() => {
    const map = new Map<string, ScheduledClass[]>();
    upcoming.forEach(c => {
      const arr = map.get(c.date) || [];
      arr.push(c);
      map.set(c.date, arr);
    });
    return map;
  }, [upcoming]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Select value={formFilter} onValueChange={setFormFilter}>
            <SelectTrigger className="w-[140px] h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FORMS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex rounded-md border overflow-hidden">
            <button
              onClick={() => setView("list")}
              className={`px-2.5 py-1.5 text-xs flex items-center gap-1 ${view === "list" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            ><List className="w-3 h-3" /> List</button>
            <button
              onClick={() => setView("calendar")}
              className={`px-2.5 py-1.5 text-xs flex items-center gap-1 ${view === "calendar" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            ><CalendarDays className="w-3 h-3" /> Week</button>
          </div>
        </div>

        {isStaff && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Schedule Class</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Schedule a Class</DialogTitle></DialogHeader>
              <div className="space-y-3 pt-2">
                <Input placeholder="Class title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <Select value={form.subject} onValueChange={(v) => setForm({ ...form, subject: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={form.form} onValueChange={(v) => setForm({ ...form, form: v })}>
                  <SelectTrigger><SelectValue placeholder="Select form/level" /></SelectTrigger>
                  <SelectContent>
                    {FORMS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                  </SelectContent>
                </Select>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                  <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </div>
                <Input placeholder="Meeting link (auto-generated if empty)" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />

                {/* Upload Resources directly */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Upload Past Papers / Resources (PDF, optional)
                  </Label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed rounded-lg p-3 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,application/pdf"
                      multiple
                      className="hidden"
                      onChange={handleResourceUpload}
                    />
                    <Upload className="w-5 h-5 mx-auto text-muted-foreground" />
                    <p className="text-xs text-muted-foreground mt-1">
                      Click to upload PDF(s) — max 10 MB each
                    </p>
                  </div>
                  {form.resources.length > 0 && (
                    <ScrollArea className="max-h-32 border rounded-md p-2">
                      <div className="space-y-1">
                        {form.resources.map(r => (
                          <div key={r.id} className="flex items-center gap-2 text-xs p-1.5 bg-muted/40 rounded">
                            <FileText className="w-3 h-3 text-primary flex-shrink-0" />
                            <span className="truncate flex-1">{r.fileName}</span>
                            <span className="text-[10px] text-muted-foreground flex-shrink-0">
                              {(r.size / 1024).toFixed(0)} KB
                            </span>
                            <button
                              type="button"
                              onClick={() => removeResource(r.id)}
                              className="p-0.5 rounded hover:bg-background flex-shrink-0"
                            >
                              <XIcon className="w-3 h-3 text-destructive" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </div>

                <Button onClick={addSchedule} className="w-full">Schedule</Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {view === "calendar" ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {weekDays.map(day => {
            const key = day.toISOString().slice(0, 10);
            const dayClasses = classesByDay.get(key) || [];
            const isToday = day.toDateString() === new Date().toDateString();
            return (
              <div key={key} className={`border rounded-lg p-2 min-h-[140px] ${isToday ? "border-primary bg-primary/5" : ""}`}>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-[10px] font-medium uppercase text-muted-foreground">
                    {day.toLocaleDateString("en-GB", { weekday: "short" })}
                  </span>
                  <span className={`text-sm font-semibold ${isToday ? "text-primary" : ""}`}>
                    {day.getDate()}
                  </span>
                </div>
                {dayClasses.length === 0 ? (
                  <p className="text-[10px] text-muted-foreground italic">—</p>
                ) : (
                  <div className="space-y-1.5">
                    {dayClasses.map(c => (
                      <a
                        key={c.id}
                        href={c.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[10px] p-1.5 rounded bg-primary/10 hover:bg-primary/20 border border-primary/20"
                      >
                        <div className="font-semibold truncate">{c.time}</div>
                        <div className="truncate">{c.subject}</div>
                        <div className="truncate text-muted-foreground">{c.form}</div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div>
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" /> Upcoming Classes ({upcoming.length})
            </h3>
            {upcoming.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Inbox className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
                  <p className="text-sm font-medium">No classes scheduled</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {isStaff ? "Use \"Schedule Class\" to add one." : "Check back later — your teachers will post sessions here!"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {upcoming.map(cls => <ClassCard key={cls.id} cls={cls} showDelete={isStaff} />)}
              </div>
            )}
          </div>

          {past.length > 0 && (
            <div>
              <h3 className="font-semibold text-sm mb-3 text-muted-foreground">Past Classes ({past.length})</h3>
              <div className="space-y-2 opacity-60">
                {past.slice(0, 5).map(cls => <ClassCard key={cls.id} cls={cls} showDelete={isStaff} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Chat Tab ───
function ChatTab() {
  const { student, staff, isStaff } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");
  const [messages, setMessages] = useState<ChatMessage[]>(getChatMessages);
  const [newMessage, setNewMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const subjectMessages = messages.filter(m => m.subject === selectedSubject);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [subjectMessages.length]);

  useEffect(() => {
    const interval = setInterval(() => setMessages(getChatMessages()), 3000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const msg: ChatMessage = {
      id: Date.now().toString(),
      subject: selectedSubject,
      sender: isStaff ? (staff?.username || "Teacher") : (student?.name || "Student"),
      role: isStaff ? "staff" : "student",
      message: newMessage.trim(),
      timestamp: new Date().toISOString(),
    };
    const updated = [...messages, msg];
    setMessages(updated);
    saveChatMessages(updated);
    setNewMessage("");
  };

  const currentUser = isStaff ? staff?.username : student?.name;

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-320px)] min-h-[400px]">
      <div className="lg:w-56 flex-shrink-0">
        <p className="text-xs font-medium text-muted-foreground mb-2">CHAT ROOMS</p>
        <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          {SUBJECTS.map(s => {
            const count = messages.filter(m => m.subject === s).length;
            return (
              <button
                key={s}
                onClick={() => setSelectedSubject(s)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
                  selectedSubject === s ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"
                }`}
              >
                <span className="truncate">{s}</span>
                {count > 0 && (
                  <span className={`text-[10px] rounded-full px-1.5 py-0.5 ${
                    selectedSubject === s ? "bg-primary-foreground/20" : "bg-muted-foreground/20"
                  }`}>{count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <Card className="flex-1 flex flex-col min-h-0">
        <CardHeader className="py-3 px-4 border-b">
          <CardTitle className="text-sm flex items-center gap-2">
            <MessageSquare className="w-4 h-4" /> {selectedSubject} Chat Room
          </CardTitle>
        </CardHeader>
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          {subjectMessages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {subjectMessages.map(msg => {
                const isOwn = msg.sender === currentUser;
                return (
                  <div key={msg.id} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-xl px-3 py-2 ${
                      isOwn ? "bg-primary text-primary-foreground"
                      : msg.role === "staff" ? "bg-accent border" : "bg-muted"
                    }`}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[10px] font-semibold opacity-80">
                          {msg.sender}{msg.role === "staff" && " 🎓"}
                        </span>
                        <span className="text-[10px] opacity-50">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <p className="text-sm">{msg.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
        <div className="p-3 border-t flex gap-2">
          <Input
            placeholder={`Message ${selectedSubject} room...`}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            className="flex-1"
          />
          <Button size="icon" onClick={sendMessage} disabled={!newMessage.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}

// ─── Main Page ───
export default function OnlineClass() {
  const { student, staff, isStaff } = useAuth();

  useEffect(() => {
    const name = isStaff ? staff?.username : student?.name;
    if (name) markOnlineClassSeen(name);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold">Online Class</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Live video rooms, scheduled classes, and subject chat rooms
        </p>
      </div>

      <Tabs defaultValue="live" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="live" className="gap-1.5">
            <Video className="w-3.5 h-3.5" /> Live Rooms
          </TabsTrigger>
          <TabsTrigger value="schedule" className="gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> Schedule
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" /> Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="live"><LiveRooms /></TabsContent>
        <TabsContent value="schedule"><ScheduleTab /></TabsContent>
        <TabsContent value="chat"><ChatTab /></TabsContent>
      </Tabs>
    </div>
  );
}
