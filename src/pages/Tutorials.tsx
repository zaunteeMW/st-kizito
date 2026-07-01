import { useState, useMemo, useEffect } from "react";
import { tutorialVideos, videoSubjects } from "@/lib/videos";
import {
  getCustomTutorials,
  addCustomTutorial,
  deleteCustomTutorial,
  extractYouTubeId,
  type CustomTutorial,
} from "@/lib/custom-tutorials";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Search, Play, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Tutorials() {
  const { isStaff, staff } = useAuth();
  const [subject, setSubject] = useState("All Subjects");
  const [form, setForm] = useState("All Forms");
  const [search, setSearch] = useState("");
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [custom, setCustom] = useState<CustomTutorial[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [subjectInput, setSubjectInput] = useState("Mathematics");
  const [formInput, setFormInput] = useState("Form 1");

  useEffect(() => { setCustom(getCustomTutorials()); }, []);

  const allVideos = useMemo(() => [...custom, ...tutorialVideos], [custom]);

  const filtered = useMemo(() => {
    return allVideos.filter((v) => {
      if (subject !== "All Subjects" && v.subject !== subject) return false;
      if (form !== "All Forms" && v.form !== form) return false;
      if (search && !v.title.toLowerCase().includes(search.toLowerCase()) && !v.subject.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [allVideos, subject, form, search]);

  const customIds = useMemo(() => new Set(custom.map((c) => c.id)), [custom]);

  function handleAdd() {
    if (!title.trim()) return toast.error("Enter a title");
    const yt = extractYouTubeId(url);
    if (!yt) return toast.error("Invalid YouTube URL or video ID");
    addCustomTutorial({
      title: title.trim(),
      youtubeId: yt,
      subject: subjectInput,
      form: formInput,
      addedBy: staff?.fullName || staff?.username || "Staff",
    });
    setCustom(getCustomTutorials());
    setTitle(""); setUrl("");
    setOpen(false);
    toast.success("Tutorial added");
  }

  function handleDelete(id: string) {
    deleteCustomTutorial(id);
    setCustom(getCustomTutorials());
    toast.success("Tutorial removed");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-serif font-bold">Tutorial Videos</h1>
          <p className="text-muted-foreground text-sm mt-1">Watch educational videos for all subjects</p>
        </div>
        {isStaff && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4" /> Add Tutorial</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Tutorial Video</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Title</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Newton's Laws" />
                </div>
                <div>
                  <Label>YouTube URL or Video ID</Label>
                  <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Subject</Label>
                    <Select value={subjectInput} onValueChange={setSubjectInput}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {videoSubjects.filter((s) => s !== "All Subjects").map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Form</Label>
                    <Select value={formInput} onValueChange={setFormInput}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["Form 1", "Form 2", "Form 3", "Form 4"].map((f) => (
                          <SelectItem key={f} value={f}>{f}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleAdd}>Publish</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search videos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {videoSubjects.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={form} onValueChange={setForm}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All Forms">All Forms</SelectItem>
            <SelectItem value="Form 1">Form 1</SelectItem>
            <SelectItem value="Form 2">Form 2</SelectItem>
            <SelectItem value="Form 3">Form 3</SelectItem>
            <SelectItem value="Form 4">Form 4</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground">{filtered.length} video{filtered.length !== 1 ? "s" : ""} found</p>

      {/* Video Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((video) => (
          <Card key={video.id} className="overflow-hidden group">
            <div className="relative aspect-video bg-muted cursor-pointer" onClick={() => setActiveVideo(activeVideo === video.id ? null : video.id)}>
              {activeVideo === video.id ? (
                <iframe
                  src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              ) : (
                <>
                  <img
                    src={`https://img.youtube.com/vi/${video.youtubeId}/mqdefault.jpg`}
                    alt={video.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-foreground/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                      <Play className="w-5 h-5 text-primary-foreground ml-0.5" />
                    </div>
                  </div>
                </>
              )}
            </div>
            <CardContent className="p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium text-sm line-clamp-1">{video.title}</h3>
                {isStaff && customIds.has(video.id) && (
                  <Button size="icon" variant="ghost" className="h-6 w-6 -mr-1 -mt-1" onClick={() => handleDelete(video.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{video.subject}</span>
                <span className="text-xs text-muted-foreground">{video.form}</span>
                {customIds.has(video.id) && (
                  <span className="text-xs bg-amber-500/15 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full">Staff Added</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Play className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No videos found matching your filters.</p>
        </div>
      )}
    </div>
  );
}
