import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ThemeProvider } from "@/lib/theme";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Library from "./pages/Library";
import Groups from "./pages/Groups";
import PastPapers from "./pages/PastPapers";
import Announcements from "./pages/Announcements";
import StudentManagement from "./pages/StudentManagement";
import ActivityStats from "./pages/ActivityStats";
import Tutorials from "./pages/Tutorials";
import OnlineClass from "./pages/OnlineClass";
import UserManagement from "./pages/UserManagement";
import DashboardLayout from "./components/DashboardLayout";
import AccessDenied from "./components/AccessDenied";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function StaffOnly({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { isStaff, isAdmin } = useAuth();
  if (!isStaff) return <AccessDenied />;
  if (adminOnly && !isAdmin) return <AccessDenied />;
  return <>{children}</>;
}

function AppRoutes() {
  const { student, staff, isAdmin, isTeacher } = useAuth();

  if (!student && !staff) return <Login />;

  // Teacher-restricted home → Library
  const staffHome = isAdmin ? <StudentManagement /> : isTeacher ? <Library /> : <Dashboard />;

  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={staff ? staffHome : <Dashboard />} />
        <Route path="/students" element={<StaffOnly adminOnly>{<StudentManagement />}</StaffOnly>} />
        <Route path="/library" element={<Library />} />
        <Route path="/groups" element={isTeacher ? <AccessDenied /> : <Groups />} />
        <Route path="/past-papers" element={<PastPapers />} />
        <Route path="/announcements" element={isTeacher ? <AccessDenied /> : <Announcements />} />
        <Route path="/tutorials" element={isTeacher ? <AccessDenied /> : <Tutorials />} />
        <Route path="/online-class" element={<OnlineClass />} />
        <Route path="/activity" element={<StaffOnly adminOnly>{<ActivityStats />}</StaffOnly>} />
        <Route path="/users" element={<StaffOnly adminOnly>{<UserManagement />}</StaffOnly>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </DashboardLayout>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
