import { useState } from "react";
import { discussions } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";

export default function Groups() {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Record<string, { text: string; time: string }[]>>({});

  const active = discussions.find(d => d.id === activeGroup);

  const sendMessage = () => {
    if (!message.trim() || !activeGroup) return;
    setMessages(prev => ({
      ...prev,
      [activeGroup]: [...(prev[activeGroup] || []), { text: message, time: new Date().toLocaleTimeString() }]
    }));
    setMessage("");
  };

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
              <h2 className="font-serif text-xl font-bold">{active.name}</h2>
              <p className="text-sm text-muted-foreground">{active.description}</p>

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
