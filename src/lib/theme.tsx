import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Theme = "light" | "dark" | "peach";
const KEY = "stkizito_theme";
const ORDER: Theme[] = ["light", "peach", "dark"];

interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
}

const Ctx = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return "light";
    const saved = localStorage.getItem(KEY) as Theme | null;
    return saved && ORDER.includes(saved) ? saved : "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "peach");
    if (theme === "dark") root.classList.add("dark");
    else if (theme === "peach") root.classList.add("peach");
    localStorage.setItem(KEY, theme);
  }, [theme]);

  const setTheme = (t: Theme) => setThemeState(t);
  const toggle = () =>
    setThemeState((t) => ORDER[(ORDER.indexOf(t) + 1) % ORDER.length]);

  return <Ctx.Provider value={{ theme, toggle, setTheme }}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme must be used within ThemeProvider");
  return c;
}
