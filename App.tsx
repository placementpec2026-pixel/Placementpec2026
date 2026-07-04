/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import DashboardLayout from "./components/layout/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CodingLab from "./pages/CodingLab";
import AptitudeLab from "./pages/AptitudeLab";
import ResumeAI from "./pages/ResumeAI";
import InterviewBot from "./pages/InterviewBot";
import Leaderboard from "./pages/Leaderboard";
import Faculty from "./pages/Faculty";
import Admin from "./pages/Admin";
import SubjectTests from "./pages/SubjectTests";
import Materials from "./pages/Materials";
import StudentProfile from "./pages/StudentProfile";
import Protocols from "./pages/Protocols";
import Institutional from "./pages/Institutional";
import Recruiters from "./pages/Recruiters";
import Governance from "./pages/Governance";

function AppRoutes() {
  const { user, loading } = useAuth();

  return (
    <Router>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
        
        {/* Public Pages */}
        <Route path="/protocols" element={<Protocols />} />
        <Route path="/institutional" element={<Institutional />} />
        <Route path="/recruiters" element={<Recruiters />} />
        <Route path="/governance" element={<Governance />} />
        
        {/* Protected Dashboard Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout><Dashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/coding" element={<ProtectedRoute><DashboardLayout><CodingLab /></DashboardLayout></ProtectedRoute>} />
        <Route path="/aptitude" element={<ProtectedRoute><DashboardLayout><AptitudeLab /></DashboardLayout></ProtectedRoute>} />
        <Route path="/resume" element={<ProtectedRoute><DashboardLayout><ResumeAI /></DashboardLayout></ProtectedRoute>} />
        <Route path="/interview" element={<ProtectedRoute><DashboardLayout><InterviewBot /></DashboardLayout></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><DashboardLayout><Leaderboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/faculty" element={<ProtectedRoute><DashboardLayout><Faculty /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><DashboardLayout><Admin /></DashboardLayout></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><DashboardLayout><StudentProfile /></DashboardLayout></ProtectedRoute>} />
        <Route path="/subject-tests" element={<ProtectedRoute><DashboardLayout><SubjectTests /></DashboardLayout></ProtectedRoute>} />
        <Route path="/materials" element={<ProtectedRoute><DashboardLayout><Materials /></DashboardLayout></ProtectedRoute>} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#050505] flex flex-col items-center justify-center gap-6 transition-colors duration-500">
      <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin shadow-2xl shadow-cyan-500/20" />
      <p className="text-slate-500 dark:text-cyan-500/40 font-black tracking-[0.3em] uppercase text-[10px] animate-pulse">Initializing Portal Nexus...</p>
    </div>
  );

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  );
}

