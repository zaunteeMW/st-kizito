import { announcements } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Megaphone, AlertTriangle, Info, Bell } from "lucide-react";

const priorityConfig = {
  high: { color: "bg-destructive/10 text-destructive border-destructive/20", icon: AlertTriangle },
  medium: { color: "bg-warning/10 text-warning border-warning/20", icon: Bell },
  low: { color: "bg-muted text-muted-foreground border-border", icon: Info },
};

export default function Announcements() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Announcements</h1>
        <p className="text-muted-foreground mt-1">Stay updated with the latest school news.</p>
      </div>

      <div className="space-y-4">
        {announcements.map(a => {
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
                    <p className="text-xs text-muted-foreground mt-3">{a.author} · {a.date}</p>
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
