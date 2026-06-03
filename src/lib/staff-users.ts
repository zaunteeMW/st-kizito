export type StaffRole = "admin" | "teacher";

export interface StaffUser {
  username: string;
  password: string;
  role: StaffRole;
  fullName?: string;
}

const KEY = "staff_users_v1";

const DEFAULTS: StaffUser[] = [
  { username: "admin", password: "stkizito2026", role: "admin", fullName: "Administrator" },
  { username: "teacher", password: "staff2026", role: "teacher", fullName: "Default Teacher" },
];

export function getStaffUsers(): StaffUser[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) {
    localStorage.setItem(KEY, JSON.stringify(DEFAULTS));
    return DEFAULTS;
  }
  try {
    const list = JSON.parse(raw) as StaffUser[];
    if (!list.some((u) => u.role === "admin")) {
      const merged = [...list, DEFAULTS[0]];
      localStorage.setItem(KEY, JSON.stringify(merged));
      return merged;
    }
    return list;
  } catch {
    localStorage.setItem(KEY, JSON.stringify(DEFAULTS));
    return DEFAULTS;
  }
}

export function saveStaffUsers(users: StaffUser[]) {
  localStorage.setItem(KEY, JSON.stringify(users));
}

export function findStaffUser(username: string, password: string): StaffUser | null {
  return getStaffUsers().find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password,
  ) ?? null;
}

export function addStaffUser(u: StaffUser): { ok: boolean; error?: string } {
  const list = getStaffUsers();
  if (list.some((x) => x.username.toLowerCase() === u.username.toLowerCase())) {
    return { ok: false, error: "Username already exists" };
  }
  saveStaffUsers([...list, u]);
  return { ok: true };
}

export function removeStaffUser(username: string) {
  const list = getStaffUsers().filter((u) => u.username.toLowerCase() !== username.toLowerCase());
  saveStaffUsers(list);
}

export function resetStaffPassword(username: string, newPassword: string) {
  const list = getStaffUsers().map((u) =>
    u.username.toLowerCase() === username.toLowerCase() ? { ...u, password: newPassword } : u,
  );
  saveStaffUsers(list);
}

export function updateStaffRole(username: string, role: StaffRole) {
  const list = getStaffUsers().map((u) =>
    u.username.toLowerCase() === username.toLowerCase() ? { ...u, role } : u,
  );
  saveStaffUsers(list);
}
