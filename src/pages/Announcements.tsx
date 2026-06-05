import { useState, useEffect } from "react";
import { getAnnouncements, saveAnnouncements } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { Announcement } from "@/lib/data";
import { setLastSeenAnnouncementId } from "@/lib/activity";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertTriangle, Info, Bell, Plus, Pencil, Trash2 } from "lucide-react";
import { addTeacherNotification } from "@/lib/notifications";
import { toast } from "sonner";

const priorityConfig = {
  high: { color: "bg-destructive/10 text-destructive border-destructive/20", icon: AlertTriangle },
  medium: { color: "bg-warning/10 text-warning border-warning/20", icon: Bell },
  low: { color: "bg-muted text-muted-foreground border-border", icon: Info },
};

type AnnForm = { title: string; content: string; priority: "high" | "medium" | "low"; author: string };
const emptyForm: AnnForm = { title: "", content: "", priority: "medium", author: "" };

export default function Announcements() {
  const { isStaff, isAdmin, staff, student } = useAuth();
  const [items, setItems] = useState<Announcement[]>(getAnnouncements);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [annForm, setAnnForm] = useState<AnnForm>(emptyForm);

  const persist = (updated: Announcement[]) => { setItems(updated); saveAnnouncements(updated); };

  // Mark announcements as read for students
  useEffect(() => {
    if (student && items.length > 0) {
      setLastSeenAnnouncementId(student.name, items[0].id);
    }
  }, [student, items]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.content.trim()) { toast.error("Title and content are required"); return; }
    if (editing) {
      persist(items.map(a => a.id === editing.id ? { ...a, ...annForm } : a));
      toast.success("Announcement updated");
    } else {
      const newAnn: Announcement = { ...annForm, id: Date.now().toString(), date: new Date().toISOString().split("T")[0], author: annForm.author || staff?.username || "Staff" };
      persist([newAnn, ...items]);
      addTeacherNotification({ type: "announcement", title: newAnn.title, body: newAnn.content, author: newAnn.author });
      toast.success("Announcement posted");
    }
    setDialogOpen(false); setEditing(null); setAnnForm(emptyForm);
  };

  const handleEdit = (a: Announcement) => {
    setEditing(a);
    setAnnForm({ title: a.title, content: a.content, priority: a.priority, author: a.author });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => { persist(items.filter(a => a.id !== id)); toast.success("Announcement removed"); };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Announcements</h1>
          <p className="text-muted-foreground mt-1">Stay updated with the latest school news.</p>
        </div>
        {isStaff && (
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) { setEditing(null); setAnnForm(emptyForm); } }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> New Announcement</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>{editing ? "Edit Announcement" : "Post Announcement"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Title *</Label>
                  <Input value={annForm.title} onChange={e => setAnnForm({ ...annForm, title: e.target.value })} placeholder="Announcement title" required />
                </div>
                <div className="space-y-2">
                  <Label>Content *</Label>
                  <Textarea value={annForm.content} onChange={e => setAnnForm({ ...annForm, content: e.target.value })} placeholder="Write the announcement..." rows={4} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select value={annForm.priority} onValueChange={(v: "high" | "medium" | "low") => setAnnForm({ ...annForm, priority: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Author</Label>
                    <Input value={annForm.author} onChange={e => setAnnForm({ ...annForm, author: e.target.value })} placeholder={staff?.username || "Staff"} />
                  </div>
                </div>
                <Button type="submit" className="w-full">{editing ? "Update" : "Post Announcement"}</Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="space-y-4">
        {items.map(a => {
          const config = priorityConfig[a.priority];
          const Icon = config.icon;
          return (
            <Card key={a.id} className="border-2 hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${config.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{a.title}</h3>
                      <Badge variant="outline" className={`text-xs ${config.color}`}>{a.priority}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">{a.content}</p>
                    <div className="flex items-center justify-between mt-3">
                      <p className="text-xs text-muted-foreground">{a.author} · {a.date}</p>
                      {isStaff && (
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(a)}><Pencil className="w-3 h-3" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(a.id)}><Trash2 className="w-3 h-3" /></Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
