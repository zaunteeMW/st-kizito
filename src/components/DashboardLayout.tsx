import { ReactNode, useState, useMemo, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen, MessageSquare, FileText, Megaphone, LayoutDashboard,
  LogOut, Menu, X, Users, BarChart3, Play, Video, Sun, Moon, Palette,
  ShieldCheck, GraduationCap, UserCog, LifeBuoy, Home,
} from "lucide-react";
import { cn } from "@/lib/utils";
import schoolLogo from "@/assets/school-logo.png";
import { getAnnouncements } from "@/lib/store";
import { getUnreadAnnouncementCount } from "@/lib/activity";
import { getOnlineClassNotificationCount } from "@/lib/online-class-notifications";
import { getUnreadCount as getTeacherUnread, markAllSeen as markTeacherSeen } from "@/lib/notifications";
import { listTickets, getUserTicketUnread } from "@/lib/support-tickets";

type NavBadge = "admin" | "readonly";
type NavItem = { path: string; label: string; icon: typeof BookOpen; badge?: NavBadge };

const studentNav: NavItem[] = [
  { path: "/", label: "Home", icon: Home },
  { path: "/library", label: "Library", icon: BookOpen },
  { path: "/groups", label: "Groups", icon: MessageSquare },
  { path: "/past-papers", label: "Past Papers", icon: FileText },
  { path: "/announcements", label: "Announcements", icon: Megaphone, badge: "readonly" },
  { path: "/tutorials", label: "Tutorials", icon: Play, badge: "readonly" },
  { path: "/online-class", label: "Online Class", icon: Video },
  { path: "/help", label: "Help & Support", icon: LifeBuoy },
];

const adminNav: NavItem[] = [
  { path: "/", label: "Home", icon: Home },
  { path: "/students", label: "Students", icon: Users, badge: "admin" },
  { path: "/library", label: "Library", icon: BookOpen },
  { path: "/past-papers", label: "Past Papers", icon: FileText },
  { path: "/announcements", label: "Announcements", icon: Megaphone, badge: "admin" },
  { path: "/tutorials", label: "Tutorials", icon: Play, badge: "admin" },
  { path: "/online-class", label: "Online Class", icon: Video },
  { path: "/activity", label: "Activity", icon: BarChart3, badge: "admin" },
  { path: "/users", label: "User Management", icon: UserCog, badge: "admin" },
  { path: "/help", label: "Help & Support", icon: LifeBuoy },
];

const teacherNav: NavItem[] = [
  { path: "/", label: "Home", icon: Home },
  { path: "/library", label: "Library", icon: BookOpen },
  { path: "/past-papers", label: "Past Papers", icon: FileText },
  { path: "/announcements", label: "Announcements", icon: Megaphone, badge: "readonly" },
  { path: "/tutorials", label: "Tutorials", icon: Play, badge: "readonly" },
  { path: "/online-class", label: "Online Class", icon: Video },
  { path: "/help", label: "Help & Support", icon: LifeBuoy },
];


export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { student, staff, logout, isStaff, isAdmin, isTeacher } = useAuth();
  const { theme, toggle } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: NavItem[] = isAdmin ? adminNav : isTeacher ? teacherNav : studentNav;
  const displayName = isStaff ? (staff?.fullName || staff?.username) : student?.name;
  const roleLabel = isAdmin ? "Admin" : isTeacher ? "Teacher" : "Student";
  const roleAccent = isAdmin
    ? "bg-blue-600 text-white"
    : isTeacher
      ? "bg-emerald-600 text-white"
      : "bg-secondary text-secondary-foreground";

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

  // Teacher notifications: new announcements + problem reports
  const [teacherUnread, setTeacherUnread] = useState(0);
  useEffect(() => {
    if (!isTeacher || !staff?.username) return;
    const tick = () => setTeacherUnread(getTeacherUnread(staff.username));
    tick();
    const id = window.setInterval(tick, 5000);
    return () => window.clearInterval(id);
  }, [isTeacher, staff?.username, location.pathname]);
  useEffect(() => {
    if (isTeacher && staff?.username && location.pathname === "/announcements") {
      markTeacherSeen(staff.username);
      setTeacherUnread(0);
    }
  }, [isTeacher, staff?.username, location.pathname]);

  // Help & Support unread (admin responses / status changes) — students + teachers only
  const [supportUnread, setSupportUnread] = useState(0);
  useEffect(() => {
    if (isAdmin) return;
    const id = isStaff ? staff?.username && `staff:${staff.username}` : student?.name && `student:${student.name}`;
    if (!id) return;
    let alive = true;
    const tick = async () => {
      try {
        const list = await listTickets({ submitterId: id });
        if (alive) setSupportUnread(getUserTicketUnread(id, list));
      } catch {}
    };
    tick();
    const t = window.setInterval(tick, 15000);
    return () => { alive = false; window.clearInterval(t); };
  }, [isStaff, isAdmin, staff?.username, student?.name, location.pathname]);


  return (
    <div className={cn("min-h-screen flex", isAdmin && "admin-theme")}>
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 lg:static",
        mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
      )}>
        <div className="p-5 border-b flex items-center gap-3">
          <img src={schoolLogo} alt="St Kizito CDSS" className="w-9 h-9 rounded-xl object-contain theme-logo" />
          <div className="flex-1 min-w-0">
            <div className="font-serif text-lg font-bold leading-tight truncate">St Kizito</div>
            {isStaff && (
              <Badge className={cn("mt-1 text-[10px] px-1.5 py-0 h-4 gap-1 border-transparent", roleAccent)}>
                {isAdmin ? <ShieldCheck className="w-2.5 h-2.5" /> : <GraduationCap className="w-2.5 h-2.5" />}
                {roleLabel}
              </Badge>
            )}
          </div>
          <button className="lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon, badge }) => {
            const active = location.pathname === path;
            const showStudentAnnBadge = label === "Announcements" && !isStaff && unreadCount > 0;
            const showTeacherAnnBadge = label === "Announcements" && isTeacher && teacherUnread > 0;
            const annBadgeCount = showTeacherAnnBadge ? teacherUnread : unreadCount;
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5 shrink-0", active && "text-primary")} />
                <span className="flex-1 truncate">{label}</span>
                {badge === "admin" && isAdmin && (
                  <span className="text-[9px] uppercase tracking-wide font-semibold bg-blue-600/15 text-blue-600 px-1.5 py-0.5 rounded">
                    Admin
                  </span>
                )}
                {badge === "readonly" && !isAdmin && (
                  <span className="text-[9px] uppercase tracking-wide font-semibold bg-muted text-muted-foreground px-1.5 py-0.5 rounded">
                    Read Only
                  </span>
                )}
                {(showStudentAnnBadge || showTeacherAnnBadge) && (
                  <span className="bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                    {annBadgeCount > 9 ? "9+" : annBadgeCount}
                  </span>
                )}
                {label === "Online Class" && onlineClassCount > 0 && (
                  <span className="bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {onlineClassCount > 9 ? "9+" : onlineClassCount}
                  </span>
                )}
                {label === "Help & Support" && supportUnread > 0 && (
                  <span className="bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                    {supportUnread > 9 ? "9+" : supportUnread}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>



        <div className="p-4 border-t">
          <div className="flex items-center gap-3">
            <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0", roleAccent)}>
              {displayName?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">
                {isStaff ? `${roleLabel} · @${staff?.username}` : "Student"}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-200" onClick={() => setMobileOpen(false)} />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className={cn(
          "h-14 border-b bg-card flex items-center px-3 sm:px-4 lg:px-6 gap-3 sticky top-0 z-30",
          isAdmin && "border-b-blue-600/40"
        )}>
          <button className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="w-5 h-5" />
          </button>
          <h2 className="font-serif text-base sm:text-lg font-semibold truncate">
            {navItems.find(n => n.path === location.pathname)?.label || "St Kizito CDSS"}
          </h2>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {!isAdmin && location.pathname !== "/help" && (
              <Button asChild variant="outline" size="sm" className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10">
                <Link to="/help">
                  <LifeBuoy className="w-4 h-4" />
                  <span className="hidden sm:inline">Need Help?</span>
                </Link>
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={toggle} aria-label={`Theme: ${theme}`}>
              {theme === "dark" ? <Sun className="w-4 h-4" /> : theme === "peach" ? <Palette className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={logout}>
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </header>
        <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-auto bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
