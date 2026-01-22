import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProgressProvider } from "@/hooks/useProgress";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CoachIA from "./pages/CoachIA";
import Tracks from "./pages/Tracks";
import TrackDetail from "./pages/TrackDetail";
import Lesson from "./pages/Lesson";
import LegacyLessonRedirect from "./pages/LegacyLessonRedirect";
import Support from "./pages/Support";
import NotFound from "./pages/NotFound";
import Ranking from "./pages/Ranking";
import Profile from "./pages/Profile";
import Achievements from "./pages/Achievements";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPromoCodes from "./pages/admin/AdminPromoCodes";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminInbox from "./pages/admin/AdminInbox";
import AdminAffiliates from "./pages/admin/AdminAffiliates";
import AdminGoLive from "./pages/admin/AdminGoLive";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <ProgressProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/coach-ia" element={<ProtectedRoute><CoachIA /></ProtectedRoute>} />
              <Route path="/coach" element={<ProtectedRoute><CoachIA /></ProtectedRoute>} />
              <Route path="/tracks" element={<ProtectedRoute><Tracks /></ProtectedRoute>} />
              <Route path="/tracks/:trackId" element={<ProtectedRoute><TrackDetail /></ProtectedRoute>} />
              <Route path="/lesson/:id" element={<ProtectedRoute><LegacyLessonRedirect /></ProtectedRoute>} />
              <Route path="/lesson/:lessonId" element={<ProtectedRoute><Lesson /></ProtectedRoute>} />
              <Route path="/tracks/:trackId/lessons/:lessonId" element={<ProtectedRoute><Lesson /></ProtectedRoute>} />
              <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
              <Route path="/coach" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/achievements" element={<ProtectedRoute><Achievements /></ProtectedRoute>} />
              <Route path="/ranking" element={<ProtectedRoute><Ranking /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/certificates" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              
              {/* Admin Routes */}
              <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/inbox" element={<ProtectedRoute requireAdmin><AdminInbox /></ProtectedRoute>} />
              <Route path="/admin/affiliates" element={<ProtectedRoute requireAdmin><AdminAffiliates /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminUsers /></ProtectedRoute>} />
              <Route path="/admin/promo-codes" element={<ProtectedRoute requireAdmin><AdminPromoCodes /></ProtectedRoute>} />
              <Route path="/admin/certificates" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/go-live" element={<ProtectedRoute requireAdmin><AdminGoLive /></ProtectedRoute>} />
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ProgressProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
