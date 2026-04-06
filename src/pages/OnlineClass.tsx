import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { markOnlineClassSeen } from "@/lib/online-class-notifications";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Video, Calendar, MessageSquare, Plus, ExternalLink, Send, Users, Clock, Trash2 } from "lucide-react";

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
}

interface ChatMessage {
  id: string;
  subject: string;
  sender: string;
  role: "student" | "staff";
  message: string;
  timestamp: string;
}

const SUBJECTS = [
  "Mathematics", "Biology", "Chemistry", "Physics", "English",
  "Agriculture", "Geography", "Computer Studies", "Business Studies",
  "Chichewa", "Bible Knowledge", "Social Studies", "Life Skills",
];

const FORMS = ["All Forms", "Form 1", "Form 2", "Form 3", "Form 4"];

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

// ─── Live Rooms Tab ───
function LiveRooms() {
  const { isStaff } = useAuth();
  const [roomName, setRoomName] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");
  const [activeRoom, setActiveRoom] = useState<string | null>(null);

  const createRoom = () => {
    const name = roomName.trim() || `${selectedSubject}-class`;
    const slug = name.replace(/\s+/g, "-").toLowerCase();
    setActiveRoom(slug);
    setRoomName("");
    toast.success(`Room "${name}" created!`);
  };

  const joinRoom = (slug: string) => {
    setActiveRoom(slug);
  };

  if (activeRoom) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">Live Room: {activeRoom}</h3>
          <Button variant="outline" size="sm" onClick={() => setActiveRoom(null)}>
            Leave Room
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
        <p className="text-sm text-muted-foreground">
          Share this room name with others to join: <strong>{activeRoom}</strong>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Video className="w-4 h-4" />
            {isStaff ? "Create a Live Room" : "Join a Live Room"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isStaff && (
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUBJECTS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Room name (optional)"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="flex-1"
              />
              <Button onClick={createRoom} className="gap-2">
                <Plus className="w-4 h-4" /> Create Room
              </Button>
            </div>
          )}

          <div>
            <p className="text-sm text-muted-foreground mb-3">Enter a room name to join an existing room:</p>
            <div className="flex gap-3">
              <Input
                placeholder="Enter room name..."
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="flex-1"
              />
              <Button variant="secondary" onClick={() => joinRoom(roomName.trim().replace(/\s+/g, "-").toLowerCase())} disabled={!roomName.trim()}>
                Join Room
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 pt-4 border-t">
            <p className="col-span-full text-sm font-medium text-muted-foreground mb-1">Quick Join by Subject</p>
            {SUBJECTS.map((s) => (
              <Button
                key={s}
                variant="outline"
                size="sm"
                className="text-xs justify-start gap-2"
                onClick={() => joinRoom(`stkizito-${s.toLowerCase().replace(/\s+/g, "-")}`)}
              >
                <Users className="w-3 h-3" />
                {s}
              </Button>
            ))}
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
  const [form, setForm] = useState({ title: "", subject: "Mathematics", form: "All Forms", date: "", time: "", link: "" });

  const studentForm = student?.form || "";

  const visibleClasses = isStaff
    ? classes
    : classes.filter((c) => c.form === "All Forms" || c.form === studentForm);

  const upcoming = visibleClasses
    .filter((c) => new Date(`${c.date}T${c.time}`) >= new Date())
    .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());

  const past = visibleClasses
    .filter((c) => new Date(`${c.date}T${c.time}`) < new Date())
    .sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime());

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
    setForm({ title: "", subject: "Mathematics", form: "All Forms", date: "", time: "", link: "" });
    setOpen(false);
    toast.success("Class scheduled!");
  };

  const deleteClass = (id: string) => {
    const updated = classes.filter((c) => c.id !== id);
    setClasses(updated);
    saveScheduledClasses(updated);
    toast.success("Class removed");
  };

  const ClassCard = ({ cls, showDelete }: { cls: ScheduledClass; showDelete: boolean }) => (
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
                {new Date(cls.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {cls.time}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">by {cls.teacher}</p>
          </div>
          <div className="flex items-center gap-1">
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

  return (
    <div className="space-y-6">
      {isStaff && (
        <div className="flex justify-end">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Schedule Class</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Schedule a Class</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 pt-2">
                <Input placeholder="Class title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <Select value={form.subject} onValueChange={(v) => setForm({ ...form, subject: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={form.form} onValueChange={(v) => setForm({ ...form, form: v })}>
                  <SelectTrigger><SelectValue placeholder="Select form/level" /></SelectTrigger>
                  <SelectContent>
                    {FORMS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                  </SelectContent>
                </Select>
                <div className="grid grid-cols-2 gap-3">
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                  <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </div>
                <Input placeholder="Meeting link (auto-generated if empty)" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
                <Button onClick={addSchedule} className="w-full">Schedule</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}

      <div>
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" /> Upcoming Classes ({upcoming.length})
        </h3>
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No upcoming classes scheduled.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.map((cls) => <ClassCard key={cls.id} cls={cls} showDelete={isStaff} />)}
          </div>
        )}
      </div>

      {past.length > 0 && (
        <div>
          <h3 className="font-semibold text-sm mb-3 text-muted-foreground">Past Classes ({past.length})</h3>
          <div className="space-y-2 opacity-60">
            {past.slice(0, 5).map((cls) => <ClassCard key={cls.id} cls={cls} showDelete={isStaff} />)}
          </div>
        </div>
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

  const subjectMessages = messages.filter((m) => m.subject === selectedSubject);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [subjectMessages.length]);

  // Poll for new messages every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setMessages(getChatMessages());
    }, 3000);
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
      {/* Subject list */}
      <div className="lg:w-56 flex-shrink-0">
        <p className="text-xs font-medium text-muted-foreground mb-2">CHAT ROOMS</p>
        <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          {SUBJECTS.map((s) => {
            const count = messages.filter((m) => m.subject === s).length;
            return (
              <button
                key={s}
                onClick={() => setSelectedSubject(s)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
                  selectedSubject === s
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground"
                }`}
              >
                <span className="truncate">{s}</span>
                {count > 0 && (
                  <span className={`text-[10px] rounded-full px-1.5 py-0.5 ${
                    selectedSubject === s ? "bg-primary-foreground/20" : "bg-muted-foreground/20"
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat area */}
      <Card className="flex-1 flex flex-col min-h-0">
        <CardHeader className="py-3 px-4 border-b">
          <CardTitle className="text-sm flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            {selectedSubject} Chat Room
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
              {subjectMessages.map((msg) => {
                const isOwn = msg.sender === currentUser;
                return (
                  <div key={msg.id} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-xl px-3 py-2 ${
                      isOwn
                        ? "bg-primary text-primary-foreground"
                        : msg.role === "staff"
                        ? "bg-accent border"
                        : "bg-muted"
                    }`}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[10px] font-semibold opacity-80">
                          {msg.sender}
                          {msg.role === "staff" && " 🎓"}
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

        <TabsContent value="live">
          <LiveRooms />
        </TabsContent>
        <TabsContent value="schedule">
          <ScheduleTab />
        </TabsContent>
        <TabsContent value="chat">
          <ChatTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
