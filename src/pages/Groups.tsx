import { useState } from "react";
import { discussions, books, pastPapers, type Book, type PastPaper } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, MessageCircle, Send, Plus, BookOpen, FileText, Download, X } from "lucide-react";
import { toast } from "sonner";

interface SharedResource {
  type: "book" | "paper";
  item: Book | PastPaper;
}

export default function Groups() {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Record<string, { text: string; time: string }[]>>({});
  const [groupResources, setGroupResources] = useState<Record<string, SharedResource[]>>({});
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const active = discussions.find(d => d.id === activeGroup);

  const sendMessage = () => {
    if (!message.trim() || !activeGroup) return;
    setMessages(prev => ({
      ...prev,
      [activeGroup]: [...(prev[activeGroup] || []), { text: message, time: new Date().toLocaleTimeString() }]
    }));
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
    toast.success(`Added to ${active?.name}!`);
  };

  const removeResource = (index: number) => {
    if (!activeGroup) return;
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

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold">Discussion Groups</h1>
        <p className="text-muted-foreground mt-1">Join study groups and collaborate with classmates.</p>
      </div>

      {!active ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {discussions.map(group => (
            <Card key={group.id} className="border-2 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setActiveGroup(group.id)}>
              <CardContent className="p-5 space-y-3">
                <div className={`w-12 h-12 rounded-xl ${group.color} text-primary-foreground flex items-center justify-center`}>
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold">{group.name}</p>
                  <p className="text-sm text-muted-foreground mt-1">{group.description}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {group.members} members</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {group.posts} posts</span>
                </div>
                <Button size="sm" className="w-full">Join Discussion</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <Button variant="ghost" onClick={() => setActiveGroup(null)}>← Back to Groups</Button>
          <Card className="border-2">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-xl font-bold">{active.name}</h2>
                  <p className="text-sm text-muted-foreground">{active.description}</p>
                </div>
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

              {/* Shared Resources */}
              {currentResources.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Shared Resources</p>
                  <div className="flex flex-wrap gap-2">
                    {currentResources.map((res, i) => (
                      <div key={i} className="flex items-center gap-2 bg-muted/50 border rounded-lg px-3 py-2 text-sm">
                        {res.type === "book" ? (
                          <>
                            <span className="text-base">{(res.item as Book).cover}</span>
                            <span className="truncate max-w-[150px]">{(res.item as Book).title}</span>
                          </>
                        ) : (
                          <>
                            <FileText className="w-4 h-4 text-muted-foreground" />
                            <span className="truncate max-w-[150px]">{(res.item as PastPaper).subject} ({(res.item as PastPaper).year})</span>
                          </>
                        )}
                        <div className="flex items-center gap-1 ml-1">
                          {res.item.fileUrl && (
                            <>
                              <button
                                onClick={() => window.open(res.item.fileUrl!, "_blank")}
                                className="text-muted-foreground hover:text-foreground"
                                title="Read"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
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
                            </>
                          )}
                          <button
                            onClick={() => removeResource(i)}
                            className="text-muted-foreground hover:text-destructive"
                            title="Remove"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 border rounded-lg h-64 overflow-y-auto p-3 bg-muted/30 space-y-2">
                <p className="text-sm text-muted-foreground text-center py-8">Welcome to {active.name}! Start the conversation.</p>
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
      )}
    </div>
  );
}
