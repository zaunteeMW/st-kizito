import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { logStudentAccess } from "./activity";

export interface Student {
  name: string;
  dob: string;
  form?: string;
}

export interface Staff {
  username: string;
  role: "staff";
}

interface AuthContextType {
  student: Student | null;
  staff: Staff | null;
  login: (name: string, dob: string) => boolean;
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

  const login = (name: string, dob: string): boolean => {
    // Validate against registered students
    const saved = localStorage.getItem("staff_students");
    const registeredStudents: { name: string; dob: string; status: string }[] = saved ? JSON.parse(saved) : [
      { name: "John Banda", dob: "2010-03-15", status: "active" },
      { name: "Grace Phiri", dob: "2009-07-22", status: "active" },
      { name: "James Mwale", dob: "2008-11-05", status: "active" },
      { name: "Mercy Chirwa", dob: "2008-01-18", status: "active" },
      { name: "Joseph Kamanga", dob: "2010-09-30", status: "inactive" },
    ];
    const match = registeredStudents.find(
      (s) => s.name.toLowerCase() === name.toLowerCase() && s.dob === dob && s.status === "active"
    );
    if (!match) return false;
    const s = { name: match.name, dob, form: (match as any).form || undefined };
    setStudent(s);
    setStaff(null);
    localStorage.setItem("student", JSON.stringify(s));
    localStorage.removeItem("staff");
    return true;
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

  useEffect(() => {
    if (student) logStudentAccess(student.name);
  }, [student]);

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
