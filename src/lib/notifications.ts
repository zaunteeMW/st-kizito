// Teacher-side notifications (announcements published, problem reports submitted)
const KEY = "teacher_notifications_v1";
const READ_KEY = "teacher_notifications_read_v1";

export type TeacherNotificationType = "announcement" | "report";

export interface TeacherNotification {
  id: string;
  type: TeacherNotificationType;
  title: string;
  body?: string;
  author?: string;
  ts: number;
}

export function getTeacherNotifications(): TeacherNotification[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}

function save(items: TeacherNotification[]) {
  localStorage.setItem(KEY, JSON.stringify(items.slice(0, 200)));
}

export function addTeacherNotification(n: Omit<TeacherNotification, "id" | "ts">) {
  const all = getTeacherNotifications();
  all.unshift({ ...n, id: Date.now().toString(), ts: Date.now() });
  save(all);
}

export function getLastSeenTs(username: string): number {
  try {
    const obj = JSON.parse(localStorage.getItem(READ_KEY) || "{}");
    return Number(obj[username] || 0);
  } catch { return 0; }
}

export function markAllSeen(username: string) {
  let obj: Record<string, number> = {};
  try { obj = JSON.parse(localStorage.getItem(READ_KEY) || "{}"); } catch {}
  obj[username] = Date.now();
  localStorage.setItem(READ_KEY, JSON.stringify(obj));
}

export function getUnreadCount(username: string): number {
  const seen = getLastSeenTs(username);
  return getTeacherNotifications().filter(n => n.ts > seen).length;
}
