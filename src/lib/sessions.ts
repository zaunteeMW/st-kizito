// Cross-tab/cross-device session guard.
// Limits concurrent active sessions per credential to MAX_SESSIONS (2).
// When exceeded, ALL active sessions for that credential are revoked.

const KEY = "active_sessions_v1";
const MAX_SESSIONS = 2;
const STALE_MS = 90_000; // session must heartbeat within 90s

export interface SessionRecord {
  id: string;          // unique per tab
  credential: string;  // student name or staff username (lowercase)
  startedAt: number;
  lastPing: number;
  revoked?: boolean;
}

function load(): Record<string, SessionRecord> {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}
function save(all: Record<string, SessionRecord>) {
  localStorage.setItem(KEY, JSON.stringify(all));
}

function prune(all: Record<string, SessionRecord>) {
  const now = Date.now();
  for (const id in all) {
    if (now - all[id].lastPing > STALE_MS && !all[id].revoked) {
      delete all[id];
    }
  }
}

export function newSessionId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Register a new session. Returns true if registration succeeded.
 * If too many concurrent sessions exist for this credential, ALL of them
 * (including the new one) are revoked and false is returned.
 */
export function registerSession(sessionId: string, credential: string): boolean {
  const cred = credential.trim().toLowerCase();
  const all = load();
  prune(all);

  all[sessionId] = {
    id: sessionId,
    credential: cred,
    startedAt: Date.now(),
    lastPing: Date.now(),
  };

  // Count active (not revoked) sessions for this credential
  const active = Object.values(all).filter(s => s.credential === cred && !s.revoked);
  if (active.length > MAX_SESSIONS) {
    // Mark ALL sessions for this credential as revoked
    for (const s of Object.values(all)) {
      if (s.credential === cred) s.revoked = true;
    }
    save(all);
    return false;
  }
  save(all);
  return true;
}

export function pingSession(sessionId: string) {
  const all = load();
  const s = all[sessionId];
  if (!s) return;
  s.lastPing = Date.now();
  save(all);
}

export function endSession(sessionId: string) {
  const all = load();
  delete all[sessionId];
  save(all);
}

export function isSessionRevoked(sessionId: string): boolean {
  const all = load();
  const s = all[sessionId];
  return !!s?.revoked;
}

/**
 * Returns true if the credential currently has too many simultaneous sessions.
 * Used to detect remote sign-ins from other tabs/devices.
 */
export function isCredentialOverLimit(credential: string): boolean {
  const cred = credential.trim().toLowerCase();
  const all = load();
  prune(all);
  const active = Object.values(all).filter(s => s.credential === cred && !s.revoked);
  return active.length > MAX_SESSIONS;
}
