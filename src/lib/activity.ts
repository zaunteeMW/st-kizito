const ACTIVITY_KEY = "student_activity_log";
const LAST_SEEN_ANN_KEY = "last_seen_announcement_";

export interface ActivityEntry {
  studentName: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
}

export function logStudentAccess(studentName: string) {
  const today = new Date().toISOString().split("T")[0];
  const log = getActivityLog();
  const alreadyLogged = log.some(e => e.studentName === studentName && e.date === today);
  if (!alreadyLogged) {
    log.push({ studentName, date: today, timestamp: Date.now() });
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(log));
  }
}

export function getActivityLog(): ActivityEntry[] {
  const saved = localStorage.getItem(ACTIVITY_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function getLastSeenAnnouncementId(studentName: string): string | null {
  return localStorage.getItem(LAST_SEEN_ANN_KEY + studentName);
}

export function setLastSeenAnnouncementId(studentName: string, id: string) {
  localStorage.setItem(LAST_SEEN_ANN_KEY + studentName, id);
}

export function getUnreadAnnouncementCount(studentName: string, announcements: { id: string }[]): number {
  const lastSeen = getLastSeenAnnouncementId(studentName);
  if (!lastSeen) return announcements.length;
  const idx = announcements.findIndex(a => a.id === lastSeen);
  return idx === -1 ? announcements.length : idx;
}
