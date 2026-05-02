// Real-time attendance tracking for live class rooms.
// Each participant heartbeats every few seconds; teachers can read the active list.

const KEY = "class_attendance_v1";
const STALE_MS = 20_000;

export interface AttendanceEntry {
  name: string;
  role: "student" | "staff";
  joinedAt: number;
  lastPing: number;
}

type Store = Record<string /*roomSlug*/, Record<string /*name*/, AttendanceEntry>>;

function load(): Store {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
function save(s: Store) { localStorage.setItem(KEY, JSON.stringify(s)); }

function prune(s: Store) {
  const now = Date.now();
  for (const room in s) {
    for (const name in s[room]) {
      if (now - s[room][name].lastPing > STALE_MS) delete s[room][name];
    }
    if (Object.keys(s[room]).length === 0) delete s[room];
  }
}

export function joinRoom(room: string, name: string, role: "student" | "staff") {
  const s = load();
  prune(s);
  s[room] = s[room] || {};
  const existing = s[room][name];
  s[room][name] = {
    name,
    role,
    joinedAt: existing?.joinedAt || Date.now(),
    lastPing: Date.now(),
  };
  save(s);
}

export function pingAttendance(room: string, name: string) {
  const s = load();
  if (s[room]?.[name]) {
    s[room][name].lastPing = Date.now();
    save(s);
  }
}

export function leaveRoomAttendance(room: string, name: string) {
  const s = load();
  if (s[room]) {
    delete s[room][name];
    if (Object.keys(s[room]).length === 0) delete s[room];
    save(s);
  }
}

export function getRoomAttendance(room: string): AttendanceEntry[] {
  const s = load();
  prune(s);
  return Object.values(s[room] || {}).sort((a, b) => a.joinedAt - b.joinedAt);
}
