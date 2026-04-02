import { createContext, useContext, useState, ReactNode } from "react";

export interface Student {
  name: string;
  dob: string;
}

export interface Staff {
  username: string;
  role: "staff";
}

interface AuthContextType {
  student: Student | null;
  staff: Staff | null;
  login: (name: string, dob: string) => void;
  staffLogin: (username: string, password: string) => boolean;
  logout: () => void;
  isStaff: boolean;
}

// Simple staff credentials (in production, use proper backend auth)
const STAFF_CREDENTIALS = [
  { username: "admin", password: "stkizito2026" },
  { username: "teacher", password: "staff2026" },
];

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

  const login = (name: string, dob: string) => {
    const s = { name, dob };
    setStudent(s);
    setStaff(null);
    localStorage.setItem("student", JSON.stringify(s));
    localStorage.removeItem("staff");
  };

  const staffLogin = (username: string, password: string): boolean => {
    const match = STAFF_CREDENTIALS.find(
      (c) => c.username === username && c.password === password
    );
    if (match) {
      const s: Staff = { username: match.username, role: "staff" };
      setStaff(s);
      setStudent(null);
      localStorage.setItem("staff", JSON.stringify(s));
      localStorage.removeItem("student");
      return true;
    }
    return false;
  };

  const logout = () => {
    setStudent(null);
    setStaff(null);
    localStorage.removeItem("student");
    localStorage.removeItem("staff");
  };

  return (
    <AuthContext.Provider value={{ student, staff, login, staffLogin, logout, isStaff: !!staff }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
