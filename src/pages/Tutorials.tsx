import { useState, useMemo } from "react";
import { tutorialVideos, videoSubjects } from "@/lib/videos";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Play } from "lucide-react";

export default function Tutorials() {
  const [subject, setSubject] = useState("All Subjects");
  const [form, setForm] = useState("All Forms");
  const [search, setSearch] = useState("");
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return tutorialVideos.filter((v) => {
      if (subject !== "All Subjects" && v.subject !== subject) return false;
      if (form !== "All Forms" && v.form !== form) return false;
      if (search && !v.title.toLowerCase().includes(search.toLowerCase()) && !v.subject.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [subject, form, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold">Tutorial Videos</h1>
        <p className="text-muted-foreground text-sm mt-1">Watch educational videos for all subjects</p>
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
              <h3 className="font-medium text-sm line-clamp-1">{video.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{video.subject}</span>
                <span className="text-xs text-muted-foreground">{video.form}</span>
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
