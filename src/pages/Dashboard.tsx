import { useMemo } from "react";
import { useAuth } from "@/lib/auth";
import { books, discussions, announcements, pastPapers } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, MessageSquare, FileText, Megaphone, Heart, Video, Calendar, Clock, Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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

function getScheduledClasses(): ScheduledClass[] {
  const saved = localStorage.getItem("scheduled_classes");
  return saved ? JSON.parse(saved) : [];
}

const stats = [
  { label: "Library Books", value: books.length, icon: BookOpen, color: "bg-primary", path: "/library" },
  { label: "Discussion Groups", value: discussions.length, icon: MessageSquare, color: "bg-secondary", path: "/groups" },
  { label: "Past Papers", value: pastPapers.length, icon: FileText, color: "bg-accent", path: "/past-papers" },
  { label: "Announcements", value: announcements.length, icon: Megaphone, color: "bg-info", path: "/announcements" },
  { label: "Online Class", value: "Live", icon: Video, color: "bg-destructive", path: "/online-class" },
];

export default function Dashboard() {
  const { student } = useAuth();

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold">
          Welcome back, {student?.name.split(" ")[0]}! 👋
        </h1>
        <p className="text-muted-foreground mt-1">Here's what's happening at school today.</p>
        <p className="text-sm font-semibold text-primary mt-2 italic tracking-wide">REMEMBER EDUCATION IS A KEY</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, path }) => (
          <Link key={label} to={path}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-primary/30">
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-xl ${color} text-primary-foreground flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-sm text-muted-foreground">{label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="border-2">
        <CardContent className="p-5">
          <h3 className="font-serif text-lg font-semibold mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-destructive fill-destructive" /> Most Loved Books
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {books.slice(0, 8).map(b => (
              <div key={b.id} className="group p-3 rounded-xl bg-muted/40 hover:bg-muted/80 transition-colors text-center space-y-2">
                <span className="text-3xl block">{b.cover}</span>
                <p className="font-medium text-xs leading-tight line-clamp-2">{b.title}</p>
                <p className="text-[10px] text-muted-foreground">{b.category}</p>
                <div className="flex items-center justify-center gap-1 text-destructive">
                  <Heart className="w-3 h-3 fill-destructive" />
                  <span className="text-[10px] font-semibold">{Math.floor(Math.random() * 50 + 10)}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-2">
          <CardContent className="p-5">
            <h3 className="font-serif text-lg font-semibold mb-4 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-primary" /> Latest Announcements
            </h3>
            <div className="space-y-3">
              {announcements.slice(0, 3).map(a => (
                <div key={a.id} className="p-3 rounded-lg bg-muted/50">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-sm">{a.title}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      a.priority === "high" ? "bg-destructive/10 text-destructive" :
                      a.priority === "medium" ? "bg-warning/10 text-warning" :
                      "bg-muted text-muted-foreground"
                    }`}>{a.priority}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{a.author} · {a.date}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardContent className="p-5">
            <h3 className="font-serif text-lg font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" /> Available Books
            </h3>
            <div className="space-y-3">
              {books.filter(b => b.available).slice(0, 4).map(b => (
                <div key={b.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                  <span className="text-2xl">{b.cover}</span>
                  <div>
                    <p className="font-medium text-sm">{b.title}</p>
                    <p className="text-xs text-muted-foreground">{b.author}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
