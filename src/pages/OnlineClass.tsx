import { useState, useEffect, useRef, useMemo } from "react";
import { useAuth } from "@/lib/auth";
import { DocumentReader } from "@/components/DocumentReader";
import { queueConversion } from "@/lib/pdf-conversion";
import { markOnlineClassSeen } from "@/lib/online-class-notifications";
import {
  joinRoom as attendanceJoin,
  pingAttendance,
  leaveRoomAttendance,
  getRoomAttendance,
} from "@/lib/attendance";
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
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  Video, Calendar, MessageSquare, Plus, ExternalLink, Send, Users, Clock,
  Trash2, Bell, BellRing, FileText, BookOpen, CalendarDays, List, Inbox,
  Upload, Download, X as XIcon, Lock, ShieldCheck, UserCheck,
} from "lucide-react";

type Platform = "google_meet" | "zoom";

interface ResourceLink {
  id: string;
  title: string;
  fileName: string;
  fileUrl: string; // base64 data URL (kept for persistence)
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
  platform?: Platform;
  teacher: string;
  createdAt: string;
  resources?: ResourceLink[];
  /** student names allowed to attend; empty = open to whole form */
  enrolledStudents?: string[];
  /** when true, students must wait for teacher approval to enter */
  waitingRoom?: boolean;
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
  platform: Platform;
  link: string;
  /** invite token required for students to join */
  inviteToken: string;
  /** allowed student names; empty = open to all */
  invitedStudents?: string[];
}

const SUBJECTS = [
  "Mathematics", "Biology", "Chemistry", "Physics", "English",
  "Agriculture", "Geography", "Computer Studies", "Business Studies",
  "Chichewa", "Bible Knowledge", "Social Studies", "Life Skills",
];

const FORMS = ["All Forms", "Form 1", "Form 2", "Form 3", "Form 4"];

const PLATFORM_LABEL: Record<Platform, string> = {
  google_meet: "Google Meet",
  zoom: "Zoom",
};

const ACTIVE_ROOMS_KEY = "active_live_rooms";
const REMINDERS_KEY = "class_reminders";
const FIRED_REMINDERS_KEY = "class_reminders_fired";
const WAITING_KEY = "class_waiting_requests"; // { [classId]: [studentName] }
const APPROVED_KEY = "class_approved_attendees"; // { [classId]: [studentName] }
const ROOM_HEARTBEAT_MS = 30_000;
const REMINDER_WINDOW_MS = 5 * 60 * 1000; // 5 minutes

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
function getJsonMap(key: string): Record<string, string[]> {
  try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; }
}
function setJsonMap(key: string, m: Record<string, string[]>) {
  localStorage.setItem(key, JSON.stringify(m));
}

function getStaffStudents(): { name: string; form: string; status: string }[] {
  const saved = localStorage.getItem("staff_students");
  if (!saved) return [];
  try { return JSON.parse(saved); } catch { return []; }
}

function initials(name: string) {
  return name.split(/\s+/).map(n => n[0]).slice(0, 2).join("").toUpperCase();
}

function detectPlatform(link: string): Platform {
  if (/zoom\.us|zoom\.com/i.test(link)) return "zoom";
  return "google_meet";
}

/** Convert a base64 data URL to a same-origin blob URL so Chrome doesn't block it. */
function dataUrlToBlobUrl(dataUrl: string): string {
  try {
    const [meta, b64] = dataUrl.split(",");
    const mime = /data:(.*?);base64/.exec(meta)?.[1] || "application/pdf";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: mime });
    return URL.createObjectURL(blob);
  } catch {
    return dataUrl;
  }
}

function openResource(r: ResourceLink) {
  if (!r.fileUrl) return toast.error("File unavailable");
  const url = r.fileUrl.startsWith("data:") ? dataUrlToBlobUrl(r.fileUrl) : r.fileUrl;
  const w = window.open(url, "_blank", "noopener,noreferrer");
  if (!w) {
    // fallback: trigger a navigation that browsers won't block
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.click();
  }
}

function downloadResource(r: ResourceLink) {
  if (!r.fileUrl) return toast.error("File unavailable");
  const url = r.fileUrl.startsWith("data:") ? dataUrlToBlobUrl(r.fileUrl) : r.fileUrl;
  const a = document.createElement("a");
  a.href = url;
  a.download = r.fileName || `${r.title}.pdf`;
  a.click();
}

// ─── Live Rooms Tab ───
function LiveRooms() {
  const { isStaff, staff, student } = useAuth();
  const [roomName, setRoomName] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");
  const [platform, setPlatform] = useState<Platform>("google_meet");
  const [meetingLink, setMeetingLink] = useState("");
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [activeRooms, setActiveRooms] = useState(getActiveRooms);
  const [attendance, setAttendance] = useState<ReturnType<typeof getRoomAttendance>>([]);
  const [tokenInput, setTokenInput] = useState("");

  const myName = isStaff ? (staff?.username || "Teacher") : (student?.name || "Student");
  const myRole: "student" | "staff" = isStaff ? "staff" : "student";

  // Refresh active rooms list every 5s
  useEffect(() => {
    const id = setInterval(() => setActiveRooms(getActiveRooms()), 5000);
    return () => clearInterval(id);
  }, []);

  // Heartbeat + attendance for the room you're in
  useEffect(() => {
    if (!activeRoom) return;
    pingRoom(activeRoom);
    attendanceJoin(activeRoom, myName, myRole);
    setAttendance(getRoomAttendance(activeRoom));
    const id = setInterval(() => {
      pingRoom(activeRoom);
      pingAttendance(activeRoom, myName);
      setAttendance(getRoomAttendance(activeRoom));
    }, 5000);
    return () => {
      clearInterval(id);
      leaveRoomAttendance(activeRoom, myName);
    };
  }, [activeRoom, myName, myRole]);

  const validatePlatformLink = (p: Platform, link: string) =>
    p === "zoom" ? /zoom\.us|zoom\.com/i.test(link) : /meet\.google\.com/i.test(link);

  const createRoom = () => {
    if (!meetingLink.trim()) {
      toast.error(`Paste a ${PLATFORM_LABEL[platform]} link to start the room`);
      return;
    }
    if (!validatePlatformLink(platform, meetingLink.trim())) {
      toast.error(`Link doesn't look like a valid ${PLATFORM_LABEL[platform]} URL`);
      return;
    }
    const name = roomName.trim() || `${selectedSubject}-class`;
    const slug = `${name.replace(/\s+/g, "-").toLowerCase()}-${Date.now().toString(36).slice(-4)}`;
    const inviteToken = Math.random().toString(36).slice(2, 10).toUpperCase();
    saveActiveRoom({
      slug,
      subject: selectedSubject,
      teacher: staff?.username || "Teacher",
      startedAt: new Date().toISOString(),
      platform,
      link: meetingLink.trim(),
      inviteToken,
    });
    setActiveRoom(slug);
    setRoomName("");
    setMeetingLink("");
    setActiveRooms(getActiveRooms());
    toast.success(`Live room "${name}" started — invite code: ${inviteToken}`);
  };

  const joinRoom = (slug: string) => {
    const all = getActiveRooms();
    const meta = all[slug];
    if (!meta) {
      toast.error("Room is no longer active");
      return;
    }
    // Staff can always enter their rooms
    if (!isStaff) {
      // If invitedStudents list exists, name must be on it
      if (meta.invitedStudents?.length && !meta.invitedStudents.includes(myName)) {
        toast.error("You are not invited to this class");
        return;
      }
      // Require invite token
      const stored = sessionStorage.getItem(`room_token_${slug}`);
      if (stored !== meta.inviteToken) {
        if (tokenInput.trim().toUpperCase() !== meta.inviteToken) {
          toast.error("Enter the invite code from your teacher to join");
          return;
        }
        sessionStorage.setItem(`room_token_${slug}`, meta.inviteToken);
      }
    }
    setTokenInput("");
    setActiveRoom(slug);
  };

  const leaveActive = () => {
    if (activeRoom) {
      leaveRoomAttendance(activeRoom, myName);
      if (isStaff) leaveRoom(activeRoom);
    }
    setActiveRoom(null);
    setActiveRooms(getActiveRooms());
  };

  if (activeRoom) {
    const meta = activeRooms[activeRoom];
    const studentsActive = attendance.filter(a => a.role === "student");
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="relative flex h-3 w-3 flex-shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
            </span>
            <h3 className="font-semibold text-base sm:text-lg truncate">Live: {meta?.subject || activeRoom}</h3>
            {meta && <Badge variant="secondary" className="hidden sm:inline-flex">{PLATFORM_LABEL[meta.platform]}</Badge>}
          </div>
          <Button variant="outline" size="sm" onClick={leaveActive}>
            {isStaff ? "End Room" : "Leave Room"}
          </Button>
        </div>

        <div className="grid lg:grid-cols-[1fr_240px] gap-3">
          <Card className="flex flex-col items-center justify-center p-6 sm:p-10 text-center min-h-[280px]">
            <Video className="w-10 h-10 text-primary mb-3" />
            <h4 className="text-lg font-semibold">Join the {meta ? PLATFORM_LABEL[meta.platform] : "meeting"}</h4>
            <p className="text-sm text-muted-foreground mt-1 max-w-md">
              For best video and audio quality, this class opens in {meta ? PLATFORM_LABEL[meta.platform] : "your meeting app"}.
              Your attendance is being tracked here.
            </p>
            {meta && (
              <>
                <Button
                  size="lg"
                  className="mt-5 gap-2"
                  onClick={() => window.open(meta.link, "_blank", "noopener,noreferrer")}
                >
                  <ExternalLink className="w-4 h-4" />
                  Open {PLATFORM_LABEL[meta.platform]}
                </Button>
                {isStaff && (
                  <div className="mt-4 text-xs text-muted-foreground">
                    Share invite code with students:{" "}
                    <span className="font-mono font-semibold text-foreground">{meta.inviteToken}</span>
                  </div>
                )}
              </>
            )}
          </Card>

          {/* Attendance panel */}
          <Card className="flex flex-col max-h-[60vh]">
            <CardHeader className="py-3 px-3 border-b">
              <CardTitle className="text-sm flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-primary" />
                Active Students ({studentsActive.length})
              </CardTitle>
            </CardHeader>
            <ScrollArea className="flex-1 p-2">
              {attendance.length === 0 ? (
                <p className="text-xs text-muted-foreground p-2">No participants yet…</p>
              ) : (
                <ul className="space-y-1">
                  {attendance.map(a => (
                    <li key={a.name} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted/50">
                      <span className="relative flex h-2 w-2 flex-shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success/60" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                      </span>
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                          {initials(a.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs flex-1 truncate">{a.name}</span>
                      {a.role === "staff" && (
                        <Badge variant="outline" className="text-[9px] py-0 px-1">TEACHER</Badge>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </ScrollArea>
          </Card>
        </div>
      </div>
    );
  }

  const liveSlugs = Object.values(activeRooms);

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
              {liveSlugs.map((r) => {
                const invited = !r.invitedStudents?.length || (!!student && r.invitedStudents.includes(student.name));
                return (
                  <div key={r.slug} className="flex flex-col gap-2 p-3 rounded-lg border hover:border-primary transition">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                          {initials(r.teacher)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium truncate">{r.subject}</span>
                          <span className="relative flex h-2 w-2 flex-shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                          </span>
                          <Badge variant="outline" className="text-[10px]">{PLATFORM_LABEL[r.platform]}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {r.teacher} • {new Date(r.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                    {!isStaff && invited && (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Invite code"
                          value={tokenInput}
                          onChange={(e) => setTokenInput(e.target.value)}
                          className="h-8 text-xs flex-1"
                        />
                        <Button size="sm" onClick={() => joinRoom(r.slug)} className="h-8 text-xs gap-1">
                          <Lock className="w-3 h-3" /> Join
                        </Button>
                      </div>
                    )}
                    {(isStaff || !invited) && (
                      <Button
                        size="sm"
                        variant={invited ? "default" : "outline"}
                        onClick={() => invited ? joinRoom(r.slug) : toast.error("You are not invited to this class")}
                        className="h-8 text-xs"
                        disabled={!invited && !isStaff}
                      >
                        {isStaff ? "Enter Room" : "Not Invited"}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Staff: create */}
      {isStaff && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Video className="w-4 h-4" /> Start a Live Class
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Subject</Label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Platform</Label>
                <Select value={platform} onValueChange={(v: Platform) => setPlatform(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="google_meet">Google Meet</SelectItem>
                    <SelectItem value="zoom">Zoom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Input
              placeholder="Room name (optional)"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
            />
            <Input
              placeholder={
                platform === "zoom"
                  ? "Paste your Zoom meeting link (https://zoom.us/...)"
                  : "Paste your Google Meet link (https://meet.google.com/...)"
              }
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
            />
            <p className="text-[11px] text-muted-foreground">
              Tip: open {PLATFORM_LABEL[platform]} in another tab, start a meeting, then paste the link here. A unique invite code will be generated for your students.
            </p>
            <Button onClick={createRoom} className="gap-2 w-full sm:w-auto">
              <Plus className="w-4 h-4" /> Go Live
            </Button>
          </CardContent>
        </Card>
      )}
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
  const [reader, setReader] = useState<ResourceLink | null>(null);

  const studentForm = student?.form || "";
  const studentName = student?.name || "";
  const [formFilter, setFormFilter] = useState<string>(
    isStaff ? "All Forms" : (studentForm || "All Forms")
  );

  const allStudents = useMemo(() => getStaffStudents().filter(s => s.status === "active"), [open]);

  const [form, setForm] = useState({
    title: "", subject: "Mathematics", form: "All Forms",
    date: "", time: "", link: "",
    platform: "google_meet" as Platform,
    resources: [] as ResourceLink[],
    enrolledStudents: [] as string[],
    waitingRoom: false,
  });

  // Visibility:
  // - Staff sees everything (filterable)
  // - Students see classes for their form AND either open OR they're enrolled
  const visibleClasses = useMemo(() => {
    let list = classes;
    if (!isStaff) {
      list = list.filter(c => {
        const formOk = c.form === "All Forms" || c.form === studentForm;
        const enrolledOk = !c.enrolledStudents?.length || c.enrolledStudents.includes(studentName);
        return formOk && enrolledOk;
      });
    }
    if (formFilter !== "All Forms") {
      list = list.filter(c => c.form === "All Forms" || c.form === formFilter);
    }
    return list;
  }, [classes, isStaff, studentForm, studentName, formFilter]);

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

  // ── 5-minute reminder watcher with popup ──
  useEffect(() => {
    let firedSet: Set<string>;
    try {
      firedSet = new Set(JSON.parse(localStorage.getItem(FIRED_REMINDERS_KEY) || "[]"));
    } catch { firedSet = new Set(); }

    const fire = (c: ScheduledClass, minsLeft: number) => {
      const msg = `${c.subject} is about to start in ${minsLeft} minute${minsLeft === 1 ? "" : "s"}.`;
      // Toast
      toast(msg, {
        icon: <BellRing className="w-4 h-4" />,
        duration: 10000,
        description: c.title,
      });
      // OS notification
      if ("Notification" in window && Notification.permission === "granted") {
        try { new Notification("Class starting soon", { body: msg }); } catch {}
      }
      // Modal-style alert as a popup
      setTimeout(() => {
        try { window.alert(`⏰ ${msg}\n\n${c.title}${c.link ? `\n\nLink: ${c.link}` : ""}`); } catch {}
      }, 50);
    };

    const check = () => {
      const now = Date.now();
      const all = getScheduledClasses();
      const remList = getReminders();
      all.forEach(c => {
        if (!remList.includes(c.id) && !isStaff) return;
        // Students only get popups for their relevant classes; staff for any they reminded
        if (!isStaff) {
          const formOk = c.form === "All Forms" || c.form === studentForm;
          const enrolledOk = !c.enrolledStudents?.length || c.enrolledStudents.includes(studentName);
          if (!formOk || !enrolledOk) return;
        }
        const start = new Date(`${c.date}T${c.time}`).getTime();
        const diff = start - now;
        const fireKey = `${c.id}:5m`;
        if (diff > 0 && diff <= REMINDER_WINDOW_MS && !firedSet.has(fireKey)) {
          firedSet.add(fireKey);
          localStorage.setItem(FIRED_REMINDERS_KEY, JSON.stringify(Array.from(firedSet)));
          fire(c, Math.max(1, Math.round(diff / 60000)));
        }
      });
    };
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [isStaff, studentForm, studentName]);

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
      toast.success("You'll be reminded 5 minutes before");
    }
    setRemindersState(next);
    saveReminders(next);
  };

  const buildAutoLink = (platform: Platform, _subject: string) => {
    if (platform === "google_meet") {
      // Google Meet "lookup" links: meet.google.com/lookup/<random> creates a stable
      // shareable room — every invited student joins the same meeting.
      const code = Math.random().toString(36).slice(2, 12);
      return `https://meet.google.com/lookup/${code}`;
    }
    return `https://zoom.us/start/videomeeting`;
  };

  const validatePlatformLink = (platform: Platform, link: string): boolean => {
    if (!link) return true;
    if (platform === "zoom") return /zoom\.us|zoom\.com/i.test(link);
    if (platform === "google_meet") return /meet\.google\.com/i.test(link);
    return true;
  };

  const addSchedule = () => {
    if (!form.title || !form.date || !form.time) {
      toast.error("Please fill in title, date and time");
      return;
    }
    if (!validatePlatformLink(form.platform, form.link)) {
      toast.error(`Link doesn't match ${PLATFORM_LABEL[form.platform]}`);
      return;
    }
    const link = form.link || buildAutoLink(form.platform, form.subject);
    const newClass: ScheduledClass = {
      id: Date.now().toString(),
      title: form.title,
      subject: form.subject,
      form: form.form,
      date: form.date,
      time: form.time,
      link,
      platform: form.platform,
      teacher: staff?.username || "Teacher",
      createdAt: new Date().toISOString(),
      resources: form.resources,
      enrolledStudents: form.enrolledStudents,
      waitingRoom: form.waitingRoom,
    };
    const updated = [...classes, newClass];
    setClasses(updated);
    saveScheduledClasses(updated);
    setForm({
      title: "", subject: "Mathematics", form: "All Forms",
      date: "", time: "", link: "", platform: "google_meet",
      resources: [], enrolledStudents: [], waitingRoom: false,
    });
    setOpen(false);
    toast.success("Class scheduled!");
  };

  const deleteClass = (id: string) => {
    const updated = classes.filter(c => c.id !== id);
    setClasses(updated);
    saveScheduledClasses(updated);
    toast.success("Class removed");
  };

  // ── Access gating: handle Join click ──
  const handleJoin = (cls: ScheduledClass) => {
    // Staff always allowed
    if (isStaff) {
      window.open(cls.link, "_blank", "noopener,noreferrer");
      return;
    }
    // Form gate
    if (cls.form !== "All Forms" && cls.form !== studentForm) {
      toast.error("This class is for a different form. Access denied.");
      return;
    }
    // Enrollment gate
    if (cls.enrolledStudents?.length && !cls.enrolledStudents.includes(studentName)) {
      toast.error("You are not on the invitee list for this class.");
      return;
    }
    // Waiting-room gate
    if (cls.waitingRoom) {
      const approved = getJsonMap(APPROVED_KEY);
      if (!(approved[cls.id] || []).includes(studentName)) {
        const waiting = getJsonMap(WAITING_KEY);
        const list = waiting[cls.id] || [];
        if (!list.includes(studentName)) {
          waiting[cls.id] = [...list, studentName];
          setJsonMap(WAITING_KEY, waiting);
        }
        toast("Waiting for teacher approval…", { icon: <Clock className="w-4 h-4" /> });
        return;
      }
    }
    window.open(cls.link, "_blank", "noopener,noreferrer");
  };

  // ── Waiting-room approvals (staff side) ──
  const [waitingMap, setWaitingMap] = useState(() => getJsonMap(WAITING_KEY));
  useEffect(() => {
    if (!isStaff) return;
    const id = setInterval(() => setWaitingMap(getJsonMap(WAITING_KEY)), 4000);
    return () => clearInterval(id);
  }, [isStaff]);

  const approveAttendee = (classId: string, name: string) => {
    const approved = getJsonMap(APPROVED_KEY);
    approved[classId] = Array.from(new Set([...(approved[classId] || []), name]));
    setJsonMap(APPROVED_KEY, approved);
    const waiting = getJsonMap(WAITING_KEY);
    waiting[classId] = (waiting[classId] || []).filter(n => n !== name);
    setJsonMap(WAITING_KEY, waiting);
    setWaitingMap(waiting);
    toast.success(`${name} approved`);
  };
  const denyAttendee = (classId: string, name: string) => {
    const waiting = getJsonMap(WAITING_KEY);
    waiting[classId] = (waiting[classId] || []).filter(n => n !== name);
    setJsonMap(WAITING_KEY, waiting);
    setWaitingMap(waiting);
    toast(`${name} denied`);
  };

  // Upload PDF resources directly
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleResourceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newResources: ResourceLink[] = [];
    for (const file of files) {
      const okType =
        file.type === "application/pdf" ||
        file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        /\.(pdf|docx?|)$/i.test(file.name);
      if (!okType) {
        toast.error(`${file.name}: only PDF or Word (.doc/.docx) files allowed`);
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
        title: file.name.replace(/\.(pdf|docx?)$/i, ""),
        fileName: file.name,
        fileUrl: dataUrl,
        size: file.size,
      });
      // Background PDF -> DOCX conversion (Read Mode cache)
      if (file.type === "application/pdf") queueConversion(dataUrl, file.name);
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

  const toggleEnrollment = (name: string) => {
    setForm(f => ({
      ...f,
      enrolledStudents: f.enrolledStudents.includes(name)
        ? f.enrolledStudents.filter(n => n !== name)
        : [...f.enrolledStudents, name],
    }));
  };

  const enrollableStudents = useMemo(() => {
    if (form.form === "All Forms") return allStudents;
    return allStudents.filter(s => s.form === form.form);
  }, [allStudents, form.form]);

  const ClassCard = ({ cls, showDelete }: { cls: ScheduledClass; showDelete: boolean }) => {
    const reminded = reminders.includes(cls.id);
    const platform = cls.platform || detectPlatform(cls.link);
    const restricted = !!cls.enrolledStudents?.length;
    const waiting = isStaff ? (waitingMap[cls.id] || []) : [];

    return (
      <Card key={cls.id}>
        <CardContent className="p-3 sm:p-4">
          <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-medium text-sm">{cls.title}</h4>
                {restricted && (
                  <Badge variant="outline" className="text-[10px] gap-1">
                    <Lock className="w-2.5 h-2.5" /> Invite-only
                  </Badge>
                )}
                {cls.waitingRoom && (
                  <Badge variant="outline" className="text-[10px] gap-1">
                    <ShieldCheck className="w-2.5 h-2.5" /> Waiting room
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <Badge variant="secondary" className="text-xs">{cls.subject}</Badge>
                <Badge variant="outline" className="text-xs">{cls.form}</Badge>
                <Badge variant="outline" className="text-xs">{PLATFORM_LABEL[platform]}</Badge>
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
                        onClick={() => setReader(r)}
                        className="ml-0.5 p-0.5 rounded hover:bg-background"
                        title="Open"
                      >
                        <BookOpen className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadResource(r)}
                        className="p-0.5 rounded hover:bg-background"
                        title="Download"
                      >
                        <Download className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Staff: pending waiting-room approvals */}
              {isStaff && cls.waitingRoom && waiting.length > 0 && (
                <div className="mt-2 p-2 rounded-md border border-warning/40 bg-warning/5">
                  <p className="text-[11px] font-semibold text-warning mb-1">
                    Waiting for approval ({waiting.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {waiting.map(n => (
                      <div key={n} className="inline-flex items-center gap-1 text-[10px] bg-background rounded border px-1.5 py-0.5">
                        <span>{n}</span>
                        <button onClick={() => approveAttendee(cls.id, n)} className="text-success font-bold px-1">✓</button>
                        <button onClick={() => denyAttendee(cls.id, n)} className="text-destructive font-bold px-1">✕</button>
                      </div>
                    ))}
                  </div>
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
                  title={reminded ? "Reminder set (5 min before)" : "Remind me 5 min before"}
                >
                  {reminded ? <BellRing className="w-3 h-3" /> : <Bell className="w-3 h-3" />}
                </Button>
              )}
              <Button
                size="sm"
                className="gap-1 text-xs"
                onClick={() => handleJoin(cls)}
              >
                <Video className="w-3 h-3" /> Join Class
              </Button>
              {showDelete && (
                <Button size="sm" variant="ghost" onClick={() => deleteClass(cls.id)} aria-label="Delete class">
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
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={formFilter} onValueChange={setFormFilter}>
            <SelectTrigger className="w-[130px] h-9 text-xs">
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
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader><DialogTitle>Schedule a Class</DialogTitle></DialogHeader>
              <div className="space-y-3 pt-2">
                <Input placeholder="Class title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select value={form.subject} onValueChange={(v) => setForm({ ...form, subject: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={form.form} onValueChange={(v) => setForm({ ...form, form: v, enrolledStudents: [] })}>
                    <SelectTrigger><SelectValue placeholder="Select form/level" /></SelectTrigger>
                    <SelectContent>
                      {FORMS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                  <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </div>

                {/* Platform */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-muted-foreground">Meeting Platform</Label>
                  <Select value={form.platform} onValueChange={(v: Platform) => setForm({ ...form, platform: v, link: "" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="google_meet">Google Meet</SelectItem>
                      <SelectItem value="zoom">Zoom</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder={
                      form.platform === "zoom"
                        ? "Zoom link (optional — paste your own)"
                        : "Google Meet link (leave empty to auto-generate)"
                    }
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                  />
                  {form.platform === "google_meet" && !form.link && (
                    <p className="text-[11px] text-muted-foreground">
                      A unique Google Meet room will be auto-generated and shared only with invited students.
                    </p>
                  )}
                </div>

                {/* Security */}
                <div className="space-y-2 rounded-lg border p-3 bg-muted/30">
                  <p className="text-xs font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Access & Security
                  </p>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <Checkbox
                      checked={form.waitingRoom}
                      onCheckedChange={(v) => setForm({ ...form, waitingRoom: !!v })}
                    />
                    Require waiting-room approval
                  </label>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5">
                      Invite specific students (leave empty = open to whole {form.form === "All Forms" ? "school" : form.form})
                    </p>
                    {enrollableStudents.length === 0 ? (
                      <p className="text-[11px] italic text-muted-foreground">No students registered for this form yet.</p>
                    ) : (
                      <ScrollArea className="max-h-32 border rounded-md p-2 bg-background">
                        <div className="space-y-1">
                          {enrollableStudents.map(s => (
                            <label key={s.name} className="flex items-center gap-2 text-xs cursor-pointer hover:bg-muted/50 rounded px-1 py-0.5">
                              <Checkbox
                                checked={form.enrolledStudents.includes(s.name)}
                                onCheckedChange={() => toggleEnrollment(s.name)}
                              />
                              <span className="flex-1 truncate">{s.name}</span>
                              <span className="text-[10px] text-muted-foreground">{s.form}</span>
                            </label>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                    {form.enrolledStudents.length > 0 && (
                      <p className="text-[11px] text-primary mt-1">
                        {form.enrolledStudents.length} student(s) invited
                      </p>
                    )}
                  </div>
                </div>

                {/* Upload Resources */}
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
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      multiple
                      className="hidden"
                      onChange={handleResourceUpload}
                    />
                    <Upload className="w-5 h-5 mx-auto text-muted-foreground" />
                    <p className="text-xs text-muted-foreground mt-1">
                      Click to upload PDF or Word (.docx) — max 10 MB each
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
                              aria-label="Remove file"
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
                      <button
                        key={c.id}
                        onClick={() => handleJoin(c)}
                        className="block w-full text-left text-[10px] p-1.5 rounded bg-primary/10 hover:bg-primary/20 border border-primary/20"
                      >
                        <div className="font-semibold truncate">{c.time}</div>
                        <div className="truncate">{c.subject}</div>
                        <div className="truncate text-muted-foreground">{c.form}</div>
                      </button>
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
      {reader && (
        <DocumentReader
          open={!!reader}
          onOpenChange={(o) => !o && setReader(null)}
          fileUrl={reader.fileUrl}
          fileName={reader.fileName}
          title={reader.title}
        />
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
          Secure Google Meet & Zoom classes, scheduled sessions, and subject chat rooms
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
