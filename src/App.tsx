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
import DashboardLayout from "./components/DashboardLayout";
import NotFound from "./pages/NotFound";


const queryClient = new QueryClient();

function AppRoutes() {
  const { student, staff } = useAuth();

  // PDF conversion is disabled — PDFs are used as-is. No batch migration.


  if (!student && !staff) return <Login />;

  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={staff ? <StudentManagement /> : <Dashboard />} />
        <Route path="/students" element={staff ? <StudentManagement /> : <Dashboard />} />
        <Route path="/library" element={<Library />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/past-papers" element={<PastPapers />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/tutorials" element={<Tutorials />} />
        <Route path="/online-class" element={<OnlineClass />} />
        <Route path="/activity" element={staff ? <ActivityStats /> : <Dashboard />} />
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
