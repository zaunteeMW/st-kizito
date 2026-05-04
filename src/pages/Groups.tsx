import { useState, useEffect, useMemo } from "react";
import { discussions, books, pastPapers, type Book, type PastPaper, type Discussion } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, MessageCircle, Send, Plus, FileText, Download, X, Eye, ChevronLeft, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { getCustomGroups, addCustomGroup, isDuplicateGroup } from "@/lib/groups-store";

const FORM_OPTIONS = ["Form 1", "Form 2", "Form 3", "Form 4", "All Forms"];
const COLOR_CYCLE = ["bg-primary", "bg-secondary", "bg-accent", "bg-info", "bg-success"];

interface SharedResource {
  type: "book" | "paper";
  item: Book | PastPaper;
}

const ACTIVE_WINDOW_MS = 5 * 60 * 1000;
const GROUP_ACTIVITY_KEY = "groups_last_activity";
function getActivity(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(GROUP_ACTIVITY_KEY) || "{}"); } catch { return {}; }
}
function recordActivity(id: string) {
  const a = getActivity();
  a[id] = new Date().toISOString();
  localStorage.setItem(GROUP_ACTIVITY_KEY, JSON.stringify(a));
}

// Each discussion targets a class/form. "All Forms" = visible to all.
const GROUP_FORMS: Record<string, string> = {
  "1": "All Forms",
  "2": "All Forms",
  "3": "Form 2",
  "4": "Form 4",
  "5": "Form 3",
};

export default function Groups() {
  const { student, staff, isStaff } = useAuth();
  const studentForm = student?.form || "";
  const creatorName = isStaff ? (staff?.username || "Staff") : (student?.name || "Student");

  const [customGroups, setCustomGroups] = useState(getCustomGroups);
  const refreshCustom = () => setCustomGroups(getCustomGroups());

  const allGroups = useMemo(() => {
    const builtIns = discussions.map(d => ({
      ...d,
      form: GROUP_FORMS[d.id] || "All Forms",
    }));
    return [...builtIns, ...customGroups];
  }, [customGroups]);

  const visibleGroups = useMemo(() => {
    if (isStaff) return allGroups;
    return allGroups.filter(g => g.form === "All Forms" || g.form === studentForm);
  }, [allGroups, isStaff, studentForm]);

  const [activity, setActivityState] = useState<Record<string, string>>(getActivity);
  useEffect(() => {
    const id = setInterval(() => setActivityState(getActivity()), 5000);
    return () => clearInterval(id);
  }, []);

  const isActive = (groupId: string) => {
    const ts = activity[groupId];
    if (!ts) return false;
    return Date.now() - new Date(ts).getTime() < ACTIVE_WINDOW_MS;
  };

  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Record<string, { text: string; time: string }[]>>({});
  const [groupResources, setGroupResources] = useState<Record<string, SharedResource[]>>({});
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewingResource, setViewingResource] = useState<SharedResource | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newForm, setNewForm] = useState<string>(studentForm || "All Forms");
  const [newDesc, setNewDesc] = useState("");

  const handleCreateGroup = () => {
    const name = newName.trim();
    if (!name) { toast.error("Group name is required."); return; }
    if (!newForm) { toast.error("Select a class."); return; }
    const existing = allGroups.map(g => ({ name: g.name, form: g.form }));
    if (isDuplicateGroup(name, newForm, existing)) {
      toast.error("A group with this name already exists for that class.");
      return;
    }
    addCustomGroup({
      id: `c-${Date.now()}`,
      name,
      description: newDesc.trim() || `Discussion group for ${newForm}`,
      form: newForm,
      createdBy: creatorName,
      color: COLOR_CYCLE[Math.floor(Math.random() * COLOR_CYCLE.length)],
    });
    refreshCustom();
    setCreateOpen(false);
    setNewName(""); setNewDesc("");
    toast.success(`Group "${name}" created.`);
  };

  const active = allGroups.find(d => d.id === activeGroup);

  const sendMessage = () => {
    if (!message.trim() || !activeGroup) return;
    setMessages(prev => ({
      ...prev,
      [activeGroup]: [...(prev[activeGroup] || []), { text: message, time: new Date().toLocaleTimeString() }]
    }));
    recordActivity(activeGroup);
    setActivityState(getActivity());
    setMessage("");
  };

  const addResource = (resource: SharedResource) => {
    if (!activeGroup) return;
    const existing = groupResources[activeGroup] || [];
    const isDuplicate = existing.some(
      r => r.type === resource.type && r.item.id === resource.item.id
    );
    if (isDuplicate) {
      toast.info("This resource is already shared in this group.");
      return;
    }
    setGroupResources(prev => ({
      ...prev,
      [activeGroup]: [...(prev[activeGroup] || []), resource]
    }));
    setResourceDialogOpen(false);
    setSearchTerm("");
    // Auto-open the newly added resource
    setViewingResource(resource);
    toast.success(`Added to ${active?.name}!`);
  };

  const removeResource = (index: number) => {
    if (!activeGroup) return;
    const removed = (groupResources[activeGroup] || [])[index];
    if (viewingResource && removed && removed.item.id === viewingResource.item.id && removed.type === viewingResource.type) {
      setViewingResource(null);
    }
    setGroupResources(prev => ({
      ...prev,
      [activeGroup]: (prev[activeGroup] || []).filter((_, i) => i !== index)
    }));
  };

  const filteredBooks = books.filter(b =>
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPapers = pastPapers.filter(p =>
    p.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(p.year).includes(searchTerm)
  );

  const currentResources = activeGroup ? (groupResources[activeGroup] || []) : [];
  const hasResources = currentResources.length > 0;

  const getResourceLabel = (res: SharedResource) =>
    res.type === "book"
      ? (res.item as Book).title
      : `${(res.item as PastPaper).subject} (${(res.item as PastPaper).year})`;

  const CreateGroupDialog = (
    <Dialog open={createOpen} onOpenChange={setCreateOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2">
          <PlusCircle className="w-4 h-4" /> Create Group
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Create Discussion Group</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="g-name">Group name</Label>
            <Input id="g-name" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Form 3 Biology Study" maxLength={60} />
          </div>
          <div className="space-y-1.5">
            <Label>Class</Label>
            <Select value={newForm} onValueChange={setNewForm}>
              <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
              <SelectContent>
                {(isStaff ? FORM_OPTIONS : [studentForm, "All Forms"].filter(Boolean) as string[]).map(f => (
                  <SelectItem key={f} value={f}>{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="g-desc">Description (optional)</Label>
            <Textarea id="g-desc" value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="What is this group about?" maxLength={200} rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateGroup}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Discussion Groups</h1>
          <p className="text-muted-foreground mt-1">
            {isStaff
              ? "All class discussion groups."
              : studentForm
                ? `Groups for ${studentForm} and school-wide discussions.`
                : "Join study groups and collaborate with classmates."}
          </p>
        </div>
        {!active && CreateGroupDialog}
      </div>

      {!active ? (
        visibleGroups.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center space-y-3">
              <MessageCircle className="w-10 h-10 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No group yet for {studentForm || "your class"} – Create one</p>
              <Button onClick={() => setCreateOpen(true)} className="gap-2">
                <PlusCircle className="w-4 h-4" /> Create Group
              </Button>
            </CardContent>
          </Card>
        ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleGroups.map(group => {
            const groupForm = group.form;
            const live = isActive(group.id);
            return (
            <Card key={group.id} className="border-2 hover:shadow-md transition-shadow cursor-pointer relative" onClick={() => setActiveGroup(group.id)}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className={`w-12 h-12 rounded-xl ${group.color} text-primary-foreground flex items-center justify-center`}>
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  {live && (
                    <Badge className="gap-1.5 bg-success text-white border-0">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                      </span>
                      Active Now
                    </Badge>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold">{group.name}</p>
                    <Badge variant="outline" className="text-[10px]">{groupForm}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{group.description}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {group.members} members</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {group.posts} posts</span>
                </div>
                <Button size="sm" className="w-full">Join Discussion</Button>
              </CardContent>
            </Card>
          );})}
        </div>
        )
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => { setActiveGroup(null); setViewingResource(null); }}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Back to Groups
            </Button>
            <Dialog open={resourceDialogOpen} onOpenChange={setResourceDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Plus className="w-4 h-4" /> Add Resource
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
                <DialogHeader>
                  <DialogTitle>Add Book or Past Paper</DialogTitle>
                </DialogHeader>
                <Input
                  placeholder="Search resources..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="mb-2"
                />
                <Tabs defaultValue="books" className="flex-1 overflow-hidden flex flex-col">
                  <TabsList className="w-full">
                    <TabsTrigger value="books" className="flex-1">Books</TabsTrigger>
                    <TabsTrigger value="papers" className="flex-1">Past Papers</TabsTrigger>
                  </TabsList>
                  <TabsContent value="books" className="overflow-y-auto flex-1 space-y-2 pr-1">
                    {filteredBooks.map(book => (
                      <div
                        key={book.id}
                        className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => addResource({ type: "book", item: book })}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xl shrink-0">{book.cover}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{book.title}</p>
                            <p className="text-xs text-muted-foreground">{book.category} · {book.form}</p>
                          </div>
                        </div>
                        <Plus className="w-4 h-4 text-muted-foreground shrink-0" />
                      </div>
                    ))}
                    {filteredBooks.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No books found.</p>
                    )}
                  </TabsContent>
                  <TabsContent value="papers" className="overflow-y-auto flex-1 space-y-2 pr-1">
                    {filteredPapers.map(paper => (
                      <div
                        key={paper.id}
                        className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => addResource({ type: "paper", item: paper })}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="w-5 h-5 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{paper.subject} ({paper.year})</p>
                            <p className="text-xs text-muted-foreground">{paper.form} · {paper.term}</p>
                          </div>
                        </div>
                        <Plus className="w-4 h-4 text-muted-foreground shrink-0" />
                      </div>
                    ))}
                    {filteredPapers.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No past papers found.</p>
                    )}
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          </div>

          {/* Group header */}
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${active.color} text-primary-foreground flex items-center justify-center shrink-0`}>
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold">{active.name}</h2>
              <p className="text-xs text-muted-foreground">{active.description}</p>
            </div>
          </div>

          {/* Resource tabs - clickable list of shared resources */}
          {hasResources && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {currentResources.map((res, i) => {
                const isActive = viewingResource?.item.id === res.item.id && viewingResource?.type === res.type;
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-2 border rounded-lg px-3 py-1.5 text-sm cursor-pointer transition-colors shrink-0 ${
                      isActive ? "bg-primary/10 border-primary" : "bg-muted/50 hover:bg-muted"
                    }`}
                    onClick={() => setViewingResource(isActive ? null : res)}
                  >
                    {res.type === "book" ? (
                      <span className="text-base">{(res.item as Book).cover}</span>
                    ) : (
                      <FileText className="w-4 h-4 text-muted-foreground" />
                    )}
                    <span className="truncate max-w-[120px]">{getResourceLabel(res)}</span>
                    <div className="flex items-center gap-1 ml-1">
                      {res.item.fileUrl && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const link = document.createElement("a");
                            link.href = res.item.fileUrl!;
                            link.download = res.item.fileUrl!.split("/").pop() || "file.pdf";
                            link.click();
                          }}
                          className="text-muted-foreground hover:text-foreground"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); removeResource(i); }}
                        className="text-muted-foreground hover:text-destructive"
                        title="Remove"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Split view: Resource viewer on top, conversation below */}
          <div className="flex flex-col gap-3">
            {/* Embedded PDF/resource viewer */}
            {viewingResource && viewingResource.item.fileUrl && (
              <Card className="border-2 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 bg-muted/50 border-b">
                  <div className="flex items-center gap-2 text-sm font-medium min-w-0">
                    <Eye className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="truncate">{getResourceLabel(viewingResource)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        const link = document.createElement("a");
                        link.href = viewingResource.item.fileUrl!;
                        link.download = viewingResource.item.fileUrl!.split("/").pop() || "file.pdf";
                        link.click();
                      }}
                    >
                      <Download className="w-3.5 h-3.5 mr-1" /> Download
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => setViewingResource(null)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <iframe
                  src={viewingResource.item.fileUrl}
                  className="w-full h-[40vh] bg-background"
                  title={getResourceLabel(viewingResource)}
                />
              </Card>
            )}

            {/* Conversation area */}
            <Card className="border-2">
              <CardContent className="p-4">
                <div className={`border rounded-lg overflow-y-auto p-3 bg-muted/30 space-y-2 ${viewingResource ? "h-32" : "h-64"}`}>
                  <p className="text-sm text-muted-foreground text-center py-4">Welcome to {active.name}! Start the conversation.</p>
                  {(messages[activeGroup!] || []).map((m, i) => (
                    <div key={i} className="bg-card border rounded-lg p-2.5 max-w-[80%] ml-auto">
                      <p className="text-sm">{m.text}</p>
                      <p className="text-xs text-muted-foreground mt-1">{m.time}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-3">
                  <Input
                    placeholder="Type your message..."
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && sendMessage()}
                    className="h-11"
                  />
                  <Button onClick={sendMessage} size="icon" className="h-11 w-11 shrink-0">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
