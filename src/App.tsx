import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/hooks/useAuth";
import { AdminRoute } from "@/components/AdminRoute";
import { KillSwitchGuard } from "@/components/KillSwitchGuard";
import Index from "./pages/Index";
import Careers from "./pages/Careers";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminServices from "./pages/AdminServices";
import AdminJobs from "./pages/AdminJobs";
import AdminContacts from "./pages/AdminContacts";
import AdminCompany from "./pages/AdminCompany";
import AdminTransformations from "./pages/AdminTransformations";
import AdminMedia from "./pages/AdminMedia";
import AdminSettings from "./pages/AdminSettings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <ThemeProvider defaultTheme="light" storageKey="huwaibi-ui-theme">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <KillSwitchGuard>
                <Routes>
                  <Route path="/" element={<Index />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />
              <Route path="/admin/services" element={
                <AdminRoute>
                  <AdminServices />
                </AdminRoute>
              } />
              <Route path="/admin/jobs" element={
                <AdminRoute>
                  <AdminJobs />
                </AdminRoute>
              } />
              <Route path="/admin/contacts" element={
                <AdminRoute>
                  <AdminContacts />
                </AdminRoute>
              } />
              <Route path="/admin/company" element={
                <AdminRoute>
                  <AdminCompany />
                </AdminRoute>
              } />
              <Route path="/admin/transformations" element={
                <AdminRoute>
                  <AdminTransformations />
                </AdminRoute>
              } />
              <Route path="/admin/media" element={
                <AdminRoute>
                  <AdminMedia />
                </AdminRoute>
              } />
              <Route path="/admin/settings" element={
                <AdminRoute>
                  <AdminSettings />
                </AdminRoute>
              } />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </KillSwitchGuard>
            </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
