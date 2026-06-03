import { createContext, useContext, useState, useEffect, ReactNode, useRef } from "react";
import { logStudentAccess } from "./activity";
import {
  newSessionId, registerSession, pingSession, endSession,
  isSessionRevoked, isCredentialOverLimit,
} from "./sessions";
import { toast } from "sonner";
import { findStaffUser, type StaffRole } from "./staff-users";

export interface Student {
  name: string;
  dob: string;
  form?: string;
}

export interface Staff {
  username: string;
  role: StaffRole;
  fullName?: string;
}

interface AuthContextType {
  student: Student | null;
  staff: Staff | null;
  login: (name: string, dob: string) => boolean;
  staffLogin: (username: string, password: string) => boolean;
  logout: () => void;
  isStaff: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
}

const SESSION_KEY = "stkizito_session_id";
const SHARING_WARNING =
  "Multiple unauthorized logins detected. All sessions have been signed out. Please log in again.";

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [student, setStudent] = useState<Student | null>(() => {
    const saved = localStorage.getItem("student");
    return saved ? JSON.parse(saved) : null;
  });

  const [staff, setStaff] = useState<Staff | null>(() => {
    const saved = localStorage.getItem("staff");
    return saved ? JSON.parse(saved) : null;
  });

  const sessionIdRef = useRef<string | null>(
    typeof window !== "undefined" ? sessionStorage.getItem(SESSION_KEY) : null
  );

  const credentialOf = (s: Student | null, st: Staff | null) =>
    st ? `staff:${st.username}` : s ? `student:${s.name}` : null;

  const forceLogout = (reason?: string) => {
    if (sessionIdRef.current) endSession(sessionIdRef.current);
    sessionIdRef.current = null;
    sessionStorage.removeItem(SESSION_KEY);
    setStudent(null);
    setStaff(null);
    localStorage.removeItem("student");
    localStorage.removeItem("staff");
    if (reason) {
      // Show prominent warning
      try { toast.error(reason, { duration: 8000 }); } catch {}
      try { window.alert(reason); } catch {}
    }
  };

  // ── Session heartbeat + revocation watcher ──
  useEffect(() => {
    const cred = credentialOf(student, staff);
    const sid = sessionIdRef.current;
    if (!cred || !sid) return;

    pingSession(sid);
    const tick = setInterval(() => {
      if (isSessionRevoked(sid) || isCredentialOverLimit(cred)) {
        forceLogout(SHARING_WARNING);
      } else {
        pingSession(sid);
      }
    }, 5000);

    const onStorage = (e: StorageEvent) => {
      if (e.key === "active_sessions_v1") {
        if (isSessionRevoked(sid) || isCredentialOverLimit(cred)) {
          forceLogout(SHARING_WARNING);
        }
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      clearInterval(tick);
      window.removeEventListener("storage", onStorage);
    };
  }, [student, staff]);

  const startSession = (cred: string): boolean => {
    const sid = newSessionId();
    const ok = registerSession(sid, cred);
    if (!ok) {
      // Limit exceeded — wipe local auth and warn.
      sessionStorage.removeItem(SESSION_KEY);
      try { toast.error(SHARING_WARNING, { duration: 8000 }); } catch {}
      try { window.alert(SHARING_WARNING); } catch {}
      return false;
    }
    sessionIdRef.current = sid;
    sessionStorage.setItem(SESSION_KEY, sid);
    return true;
  };

  const login = (name: string, dob: string): boolean => {
    const saved = localStorage.getItem("staff_students");
    const registeredStudents: { name: string; dob: string; status: string; form?: string }[] =
      saved ? JSON.parse(saved) : [
        { name: "John Banda", dob: "2010-03-15", status: "active", form: "Form 1" },
        { name: "Grace Phiri", dob: "2009-07-22", status: "active", form: "Form 2" },
        { name: "James Mwale", dob: "2008-11-05", status: "active", form: "Form 3" },
        { name: "Mercy Chirwa", dob: "2008-01-18", status: "active", form: "Form 4" },
        { name: "Joseph Kamanga", dob: "2010-09-30", status: "inactive", form: "Form 1" },
      ];
    const match = registeredStudents.find(
      (s) => s.name.toLowerCase() === name.toLowerCase() && s.dob === dob && s.status === "active"
    );
    if (!match) return false;
    if (!startSession(`student:${match.name}`)) return false;
    const s = { name: match.name, dob, form: match.form };
    setStudent(s);
    setStaff(null);
    localStorage.setItem("student", JSON.stringify(s));
    localStorage.removeItem("staff");
    return true;
  };

  const staffLogin = (username: string, password: string): boolean => {
    const match = findStaffUser(username, password);
    if (!match) return false;
    if (!startSession(`staff:${match.username}`)) return false;
    const s: Staff = { username: match.username, role: match.role, fullName: match.fullName };
    setStaff(s);
    setStudent(null);
    localStorage.setItem("staff", JSON.stringify(s));
    localStorage.removeItem("student");
    return true;
  };

  const logout = () => {
    forceLogout();
  };

  useEffect(() => {
    if (student) logStudentAccess(student.name);
  }, [student]);

  return (
    <AuthContext.Provider
      value={{
        student,
        staff,
        login,
        staffLogin,
        logout,
        isStaff: !!staff,
        isAdmin: staff?.role === "admin",
        isTeacher: staff?.role === "teacher",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
