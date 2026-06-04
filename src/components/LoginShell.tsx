import type { ReactNode } from "react";
import { useState } from "react";
import schoolLogo from "@/assets/school-logo.png";

const SCHOOL_NAME = "St Kizito CDSS";
const TAGLINE = "ALWAYS STRIVING FOR EXCELLENCE";

interface LoginShellProps {
  /** Inner content (typically a Card with the login form). */
  children: ReactNode;
  /** Secondary action displayed below the card (e.g. "Staff Login" or "Back"). */
  footerAction?: ReactNode;
}

/**
 * Shared chrome for Student and Staff login pages: watermark, logo with
 * fallback, school name, tagline, and footer. Keeps both screens visually
 * identical so the only thing that changes is the form inside.
 */
export default function LoginShell({ children, footerAction }: LoginShellProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <div className="relative min-h-dvh flex flex-col bg-background overflow-hidden">
      {!logoFailed && (
        <img
          src={schoolLogo}
          alt=""
          aria-hidden="true"
          onError={() => setLogoFailed(true)}
          className="pointer-events-none select-none absolute inset-0 m-auto w-[80vmin] max-w-none opacity-[0.06] dark:opacity-[0.08] theme-logo"
        />
      )}

      <main className="relative flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md space-y-5">
          <header className="text-center space-y-2 animate-fade-in">
            <div className="mx-auto w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
              {logoFailed ? (
                <div
                  role="img"
                  aria-label={SCHOOL_NAME}
                  className="w-full h-full rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-serif font-bold text-3xl"
                >
                  SK
                </div>
              ) : (
                <img
                  src={schoolLogo}
                  alt={SCHOOL_NAME}
                  onError={() => setLogoFailed(true)}
                  className="w-full h-full object-contain theme-logo drop-shadow-md"
                />
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              {SCHOOL_NAME}
            </h1>
            <p className="text-xs font-semibold text-primary italic tracking-wider">
              {TAGLINE}
            </p>
          </header>

          {children}

          {footerAction}
        </div>
      </main>

      <footer className="relative text-center py-4 text-xs text-muted-foreground">
        © {SCHOOL_NAME} 2026
      </footer>
    </div>
  );
}
