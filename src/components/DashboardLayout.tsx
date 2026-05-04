import { ReactNode, useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import {
  BookOpen, MessageSquare, FileText, Megaphone, LayoutDashboard,
  LogOut, Menu, X, Users, BarChart3, Play, Video, Sun, Moon, Palette,
} from "lucide-react";
import { cn } from "@/lib/utils";
import schoolLogo from "@/assets/school-logo.png";
import { getAnnouncements } from "@/lib/store";
import { getUnreadAnnouncementCount } from "@/lib/activity";
import { getOnlineClassNotificationCount } from "@/lib/online-class-notifications";

const studentNav = [
  { path: "/", label: "Home", icon: LayoutDashboard },
  { path: "/library", label: "Library", icon: BookOpen },
  { path: "/groups", label: "Groups", icon: MessageSquare },
  { path: "/past-papers", label: "Past Papers", icon: FileText },
  { path: "/announcements", label: "Announcements", icon: Megaphone },
  { path: "/tutorials", label: "Tutorials", icon: Play },
  { path: "/online-class", label: "Online Class", icon: Video },
];

const staffNav = [
  { path: "/", label: "Students", icon: Users },
  { path: "/library", label: "Library", icon: BookOpen },
  { path: "/past-papers", label: "Past Papers", icon: FileText },
  { path: "/announcements", label: "Announcements", icon: Megaphone },
  { path: "/online-class", label: "Online Class", icon: Video },
  { path: "/activity", label: "Activity", icon: BarChart3 },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { student, staff, logout, isStaff } = useAuth();
  const { theme, toggle } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = isStaff ? staffNav : studentNav;
  const displayName = isStaff ? staff?.username : student?.name;
  const roleLabel = isStaff ? "Staff" : "Student";

  const unreadCount = useMemo(() => {
    if (!student) return 0;
    const anns = getAnnouncements();
    return getUnreadAnnouncementCount(student.name, anns);
  }, [student, location.pathname]);

  const onlineClassCount = useMemo(() => {
    const name = isStaff ? staff?.username : student?.name;
    if (!name) return 0;
    return getOnlineClassNotificationCount(name, student?.form);
  }, [student, staff, isStaff, location.pathname]);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-5 border-b flex items-center gap-3">
          <img src={schoolLogo} alt="St Kizito Community School" className="w-9 h-9 rounded-xl object-contain theme-logo" />
          <span className="font-serif text-xl font-bold">St Kizito</span>
          <button className="lg:hidden ml-auto" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                location.pathname === path
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
              {label === "Announcements" && !isStaff && unreadCount > 0 && (
                <span className="ml-auto bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
              {label === "Online Class" && onlineClassCount > 0 && (
                <span className="ml-auto bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {onlineClassCount > 9 ? "9+" : onlineClassCount}
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t">
          <div className="flex items-center gap-3">
            <div className={cn("w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm", isStaff ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
              {displayName?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground">{roleLabel}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-foreground/20 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b bg-card flex items-center px-3 sm:px-4 lg:px-6 gap-3 sticky top-0 z-30">
          <button className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="w-5 h-5" />
          </button>
          <h2 className="font-serif text-base sm:text-lg font-semibold truncate">
            {navItems.find(n => n.path === location.pathname)?.label || "St Kizito Community School"}
          </h2>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              aria-label={`Theme: ${theme}. Click to switch.`}
              title={`Theme: ${theme} — click for next`}
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : theme === "peach" ? <Palette className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={logout}
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </header>
        <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
