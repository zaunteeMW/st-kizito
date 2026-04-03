import { getActivityLog } from "@/lib/activity";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Users, TrendingUp, Clock } from "lucide-react";
import { useMemo } from "react";

export default function ActivityStats() {
  const log = useMemo(() => getActivityLog(), []);
  const today = new Date().toISOString().split("T")[0];

  const todayEntries = log.filter(e => e.date === today);
  const uniqueStudents = [...new Set(log.map(e => e.studentName))];

  // Last 7 days
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0];
  }).reverse();

  const dailyCounts = last7.map(date => ({
    date,
    count: new Set(log.filter(e => e.date === date).map(e => e.studentName)).size,
  }));

  // Per-student attendance count (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentLog = log.filter(e => new Date(e.date) >= thirtyDaysAgo);
  const studentDays = uniqueStudents.map(name => ({
    name,
    days: new Set(recentLog.filter(e => e.studentName === name).map(e => e.date)).size,
    lastSeen: log.filter(e => e.studentName === name).sort((a, b) => b.timestamp - a.timestamp)[0]?.date || "N/A",
  })).sort((a, b) => b.days - a.days);

  const maxBar = Math.max(...dailyCounts.map(d => d.count), 1);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Activity & Attendance</h1>
        <p className="text-muted-foreground mt-1">Track daily student access and engagement.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center mb-3">
              <Users className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold">{todayEntries.length}</p>
            <p className="text-sm text-muted-foreground">Active Today</p>
          </CardContent>
        </Card>
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="w-10 h-10 rounded-xl bg-secondary text-secondary-foreground flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold">{uniqueStudents.length}</p>
            <p className="text-sm text-muted-foreground">Total Students</p>
          </CardContent>
        </Card>
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="w-10 h-10 rounded-xl bg-accent text-accent-foreground flex items-center justify-center mb-3">
              <CalendarDays className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold">{log.length}</p>
            <p className="text-sm text-muted-foreground">Total Logins</p>
          </CardContent>
        </Card>
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="w-10 h-10 rounded-xl bg-info text-info-foreground flex items-center justify-center mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold">{dailyCounts.reduce((s, d) => s + d.count, 0)}</p>
            <p className="text-sm text-muted-foreground">7-Day Logins</p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Chart */}
      <Card className="border-2">
        <CardContent className="p-5">
          <h3 className="font-serif text-lg font-semibold mb-4">Last 7 Days</h3>
          <div className="flex items-end gap-2 h-32">
            {dailyCounts.map(({ date, count }) => (
              <div key={date} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs font-semibold">{count}</span>
                <div
                  className="w-full bg-primary/80 rounded-t-md transition-all"
                  style={{ height: `${(count / maxBar) * 100}%`, minHeight: count > 0 ? 8 : 2 }}
                />
                <span className="text-[10px] text-muted-foreground">{date.slice(5)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Student Table */}
      <Card className="border-2">
        <CardContent className="p-5">
          <h3 className="font-serif text-lg font-semibold mb-4">Student Attendance (Last 30 Days)</h3>
          {studentDays.length === 0 ? (
            <p className="text-muted-foreground text-sm">No activity recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {studentDays.map(s => (
                <div key={s.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
                  <div>
                    <p className="font-medium text-sm">{s.name}</p>
                    <p className="text-xs text-muted-foreground">Last seen: {s.lastSeen}</p>
                  </div>
                  <Badge variant="outline" className="font-semibold">{s.days} days</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
