import { useEffect } from "react";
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

  // One-time batch migration: convert all existing PDFs to DOCX in the background.
  useEffect(() => {
    if (!student && !staff) return;
    if (sessionStorage.getItem("pdf_migration_run") === "1") return;
    sessionStorage.setItem("pdf_migration_run", "1");
    (async () => {
      try {
        const { getBooks, getPapers } = await import("./lib/store");
        const { batchConvertAll } = await import("./lib/pdf-conversion");
        const items = [
          ...getBooks().filter(b => b.fileUrl).map(b => ({ url: b.fileUrl!, name: `${b.title}.pdf` })),
          ...getPapers().filter(p => p.fileUrl).map(p => ({ url: p.fileUrl!, name: `${p.subject}_${p.year}.pdf` })),
        ];
        if (items.length) batchConvertAll(items);
      } catch (e) { console.warn("Batch conversion skipped", e); }
    })();
  }, [student, staff]);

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
