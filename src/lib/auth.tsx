import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface Student {
  name: string;
  dob: string;
}

interface AuthContextType {
  student: Student | null;
  login: (name: string, dob: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [student, setStudent] = useState<Student | null>(() => {
    const saved = localStorage.getItem("student");
    return saved ? JSON.parse(saved) : null;
  });

  const login = (name: string, dob: string) => {
    const s = { name, dob };
    setStudent(s);
    localStorage.setItem("student", JSON.stringify(s));
  };

  const logout = () => {
    setStudent(null);
    localStorage.removeItem("student");
  };

  return (
    <AuthContext.Provider value={{ student, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
