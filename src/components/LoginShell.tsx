import type { ReactNode } from "react";
import { useState } from "react";
import schoolLogo from "@/assets/school-logo.png";

const SCHOOL_NAME = "ST KIZITO CDSS";
const TAGLINE = "ALWAYS STRIVING FOR EXCELLENCE";

interface LoginShellProps {
  /** Inner content (typically a Card with the login form). */
  children: ReactNode;
  /** Secondary action displayed below the card (e.g. "Staff Login" or "Back"). */
  footerAction?: ReactNode;
  /** Small heading above the form (e.g. "Welcome Back!"). */
  heading?: string;
  /** Subtitle under the heading. */
  subheading?: string;
  /** Small avatar icon shown above the heading. */
  headingIcon?: ReactNode;
}

/**
 * Two-column login shell: branded panel (logo + school name + tagline) on the
 * left, form on the right. Collapses to a stacked layout on mobile. The logo
 * lives in a white rounded container so it stays visible on light, dark, and
 * peach themes without ever appearing as a blank white box.
 */
export default function LoginShell({
  children,
  footerAction,
  heading,
  subheading,
  headingIcon,
}: LoginShellProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row bg-background">
      {/* ── Brand panel ── */}
      <aside className="relative lg:w-1/2 lg:min-h-dvh flex flex-col items-center justify-center text-center px-6 py-10 lg:py-16 overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/80 text-primary-foreground">
        {/* Subtle leaf/decorative overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, hsl(var(--primary-foreground)) 0, transparent 40%), radial-gradient(circle at 80% 80%, hsl(var(--primary-foreground)) 0, transparent 35%)",
          }}
        />

        <div className="relative z-10 flex flex-col items-center gap-5 max-w-sm">
          <div className="bg-white p-3 sm:p-4 rounded-2xl shadow-xl w-32 h-32 sm:w-44 sm:h-44 lg:w-56 lg:h-56 flex items-center justify-center">
            {logoFailed ? (
              <div
                role="img"
                aria-label={SCHOOL_NAME}
                className="w-full h-full rounded-xl bg-primary/10 text-primary flex items-center justify-center font-serif font-bold text-3xl"
              >
                SK
              </div>
            ) : (
              <img
                src={schoolLogo}
                alt={SCHOOL_NAME}
                onError={() => setLogoFailed(true)}
                className="w-full h-full object-contain"
                style={{ mixBlendMode: "multiply" }}
              />
            )}
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-wide leading-tight">
              {SCHOOL_NAME}
            </h1>
            <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs font-semibold tracking-[0.2em] text-primary-foreground/90">
              <span className="h-px w-6 bg-primary-foreground/40" />
              {TAGLINE}
              <span className="h-px w-6 bg-primary-foreground/40" />
            </div>
          </div>
        </div>
      </aside>

      {/* ── Form panel ── */}
      <main className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
          <div className="w-full max-w-md space-y-5">
            {(heading || subheading) && (
              <header className="text-center space-y-2 animate-fade-in">
                {headingIcon && (
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    {headingIcon}
                  </div>
                )}
                {heading && (
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {heading}
                  </h2>
                )}
                {subheading && (
                  <p className="text-sm text-muted-foreground">{subheading}</p>
                )}
              </header>
            )}

            {children}

            {footerAction}
          </div>
        </div>

        <footer className="text-center py-4 text-xs text-muted-foreground">
          © {SCHOOL_NAME} 2026
        </footer>
      </main>
    </div>
  );
}
