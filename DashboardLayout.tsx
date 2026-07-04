import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, 
  Code2, 
  BookOpen, 
  FileText, 
  Video, 
  Trophy, 
  Users, 
  LogOut,
  ChevronRight,
  Menu,
  X,
  LayoutDashboard,
  ShieldAlert,
  ArrowLeft,
  Library,
  FolderOpen
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../lib/utils";

const crestLogo = new URL("../../assets/images/regenerated_image_1782983441792.png", import.meta.url).href;

function JubileeBadge() {
  return (
    <svg className="w-16 h-16 md:w-20 md:h-20 drop-shadow-md select-none transition-all duration-300" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="46" fill="#0d2c74" stroke="#d4af37" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="41" stroke="#d4af37" strokeWidth="1" strokeDasharray="3 3" />
      
      {/* Laurel Wreath */}
      <path d="M22 50 C 20 35, 30 20, 50 18" stroke="#d4af37" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M78 50 C 80 35, 70 20, 50 18" stroke="#d4af37" strokeWidth="2" strokeLinecap="round" fill="none" />
      
      {/* Leaves */}
      <path d="M24 40 L28 42 M27 33 L32 37 M34 26 L39 31" stroke="#d4af37" strokeWidth="2" strokeLinecap="round" />
      <path d="M76 40 L72 42 M73 33 L68 37 M66 26 L61 31" stroke="#d4af37" strokeWidth="2" strokeLinecap="round" />
      
      {/* Stars */}
      <polygon points="50,22 52,26 56,26 53,29 54,33 50,31 46,33 47,29 44,26 48,26" fill="#d4af37" />
      
      {/* Center Circle */}
      <circle cx="50" cy="53" r="23" fill="#0c1524" stroke="#d4af37" strokeWidth="1.5" />
      
      {/* Text "25" */}
      <text x="50" y="58" fill="#d4af37" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">25</text>
      
      {/* Ribbon */}
      <path d="M15 72 L30 75 L50 73 L70 75 L85 72 L80 82 L50 80 L20 82 Z" fill="#92400e" stroke="#d4af37" strokeWidth="1.5" />
      <text x="50" y="79" fill="#ffffff" fontSize="6.5" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="0.5">PANIMALAR</text>
      
      {/* Upper Text */}
      <text x="50" y="38" fill="#ffffff" fontSize="4.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif" letterSpacing="0.5">CELEBRATING</text>
      <text x="50" y="44" fill="#ffffff" fontSize="4.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif" letterSpacing="0.5">EXCELLENCE</text>
    </svg>
  );
}

const SIDEBAR_ITEMS = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard", roles: ["STUDENT", "FACULTY", "ADMIN"] },
  { icon: User, label: "My Profile", path: "/profile", roles: ["STUDENT"] },
  { icon: Code2, label: "Coding Lab", path: "/coding", roles: ["STUDENT"] },
  { icon: BookOpen, label: "Aptitude Lab", path: "/aptitude", roles: ["STUDENT"] },
  { icon: Library, label: "Subject Tests", path: "/subject-tests", roles: ["STUDENT", "FACULTY"] },
  { icon: FileText, label: "Resume AI", path: "/resume", roles: ["STUDENT"] },
  { icon: Video, label: "AI Interview", path: "/interview", roles: ["STUDENT"] },
  { icon: FolderOpen, label: "Faculty Resources", path: "/materials", roles: ["STUDENT", "FACULTY"] },
  { icon: Trophy, label: "Leaderboard", path: "/leaderboard", roles: ["STUDENT", "FACULTY", "ADMIN"] },
  { icon: Users, label: "Faculty Panel", path: "/faculty", roles: ["FACULTY", "ADMIN"] },
  { icon: ShieldAlert, label: "Admin Panel", path: "/admin", roles: ["ADMIN"] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const isCodingPage = location.pathname === "/coding";
  const isFacultyPage = location.pathname === "/faculty";
  const isFullScreen = isCodingPage || isFacultyPage;

  if (!user) return null;

  const filteredItems = SIDEBAR_ITEMS.filter(item => item.roles.includes(user.role));

  return (
    <div className="h-screen w-screen bg-[#F9FAFB] flex flex-col overflow-hidden font-sans relative">
      
      {/* 1. College Header (Full-Width blue bar matching the reference image) */}
      {!isFullScreen && (
        <header className="h-28 bg-[#0a3a91] text-white px-6 md:px-8 flex items-center justify-between shrink-0 shadow-md border-b-4 border-[#082e75] z-40">
          {/* Left: College Crest */}
          <div className="flex items-center gap-4">
            <div>
              <img 
                src={crestLogo} 
                alt="Panimalar Crest" 
                className="w-20 h-20 md:w-24 md:h-24 object-contain rounded-full bg-white p-1 shadow-md transition-all duration-300"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Middle: College Text */}
          <div className="text-center flex-1 max-w-2xl px-4">
            <h1 className="text-base md:text-xl lg:text-2xl font-black tracking-wide text-white leading-none">
              PANIMALAR ENGINEERING COLLEGE
            </h1>
            <h2 className="text-[11px] md:text-sm font-bold text-[#f43f5e] mt-1 uppercase tracking-wider leading-none">
              JAISAKTHI EDUCATIONAL TRUST
            </h2>
            <p className="text-[9px] md:text-xs font-semibold text-emerald-400 mt-1 uppercase tracking-widest leading-none">
              AN AUTONOMOUS INSTITUTION
            </p>
          </div>

          {/* Right: Jubilee, Profile Name & Controls */}
          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden sm:block">
              <JubileeBadge />
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right hidden md:block">
                <div className="text-sm font-bold text-white tracking-tight leading-none mb-1">
                  {user.displayName}
                </div>
                <div className="text-[10px] font-medium text-slate-300 tracking-wider">
                  {user.rollNo || "2024pec ai 445"}
                </div>
              </div>

              {/* Avatar Circle */}
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#1e40af] border-2 border-white/20 flex items-center justify-center font-bold text-white text-lg shadow-md overflow-hidden transition-all duration-300">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
                ) : (
                  user.displayName.substring(0, 1).toUpperCase()
                )}
              </div>

              {/* Logout Button */}
              <button 
                onClick={() => logout()}
                title="Sign out"
                className="p-2 rounded-lg hover:bg-white/10 text-slate-100 hover:text-white transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* 2. Side-by-side content: Sidebar & Main Page Content */}
      <div className="flex flex-1 overflow-hidden w-full">
        
        {/* Sidebar */}
        {!isFullScreen && (
          <motion.aside 
            initial={false}
            animate={{ width: isSidebarOpen ? 280 : 80 }}
            className="bg-white border-r border-slate-200 flex flex-col z-30 sidebar-shadow shrink-0"
          >
            {/* Menu expand/collapse header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              {isSidebarOpen && (
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Navigation Menu</span>
              )}
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors mx-auto"
              >
                {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-none">
              {filteredItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link 
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-3.5 px-4 py-3 rounded-lg transition-all duration-150 group relative font-medium text-sm",
                      isActive 
                        ? "bg-[#0a3a91] text-white shadow-sm" 
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    )}
                  >
                    <item.icon className={cn("w-5 h-5 shrink-0 transition-transform duration-150 group-hover:scale-105", isActive ? "text-white" : "text-slate-400 group-hover:text-slate-600")} />
                    {isSidebarOpen && (
                      <span className="whitespace-nowrap truncate">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Institutional details at bottom of sidebar */}
            <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/50 shrink-0">
              {isSidebarOpen && (
                <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">DEPARTMENT</div>
                  <div className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                    Artificial Intelligence
                  </div>
                </div>
              )}
              <button
                onClick={() => logout()}
                className="w-full py-2 px-4 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors flex items-center justify-center gap-2 text-xs font-bold"
              >
                <LogOut className="w-4 h-4" />
                {isSidebarOpen && <span>Sign Out</span>}
              </button>
            </div>
          </motion.aside>
        )}

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#F9FAFB] relative">
          
          {/* Breadcrumbs/Sub-header for the current route */}
          {!isFullScreen && (
            <div className="px-8 py-4 bg-white border-b border-slate-200 flex items-center justify-between z-10 shrink-0 shadow-sm">
              <div className="flex items-center gap-4">
                {location.pathname !== "/dashboard" && (
                  <button 
                    onClick={() => navigate(-1)}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div>
                  <h2 className="text-base font-bold text-slate-800 capitalize tracking-tight leading-none">
                    {location.pathname === "/dashboard" 
                      ? "Dashboard Central" 
                      : location.pathname.substring(1).replace("-", " ")}
                  </h2>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase font-medium tracking-wider">
                    Registry Synchronized
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span>Status: Online</span>
              </div>
            </div>
          )}

          {/* Scrollable inner wrapper for route content */}
          <div className={cn("flex-1", isFullScreen ? "overflow-hidden p-0 bg-[#09090b]" : "overflow-y-auto px-6 md:px-8 py-6 scrollbar-none custom-scroll")}>
            <AnimatePresence mode="wait">
              <motion.div 
                key={location.pathname}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={{
                  initial: { opacity: 0, y: 4 },
                  animate: { opacity: 1, y: 0 },
                  exit: { opacity: 0, y: -4 }
                }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className={cn(isFullScreen ? "w-full h-full max-w-none" : "max-w-7xl mx-auto min-h-full")}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Standard footer as seen in reference image */}
          {!isFullScreen && (
            <footer className="py-3 px-8 bg-white border-t border-slate-200 text-center shrink-0">
              <p className="text-[10px] text-slate-400 font-medium">
                © Department of Artificial Intelligence and Data Science, All Rights Reserved.
              </p>
            </footer>
          )}
        </main>
      </div>
    </div>
  );
}
