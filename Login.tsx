import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LogIn, 
  ArrowRight,
  ShieldCheck,
  UserCircle,
  Hash,
  Building2,
  ChevronRight,
  Lock,
  GraduationCap,
  Target
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { cn } from "../lib/utils";
import { Link } from "react-router-dom";

function JubileeBadge() {
  return (
    <svg className="w-14 h-14 md:w-20 md:h-20 drop-shadow-md select-none" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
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

export default function Login() {
  const { loginWithGoogle, simpleLogin } = useAuth();
  const [activeTab, setActiveTab] = useState<"google" | "id">("google");
  const [id, setId] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const validateID = (id: string) => {
    const studentRegex = /^\d{3,4}PEC[A-Z]{2,}\d+$/;
    const facultyRegex = /^@faculty[a-zA-Z0-9]*$/;
    const adminRegex = /^@admin[a-zA-Z0-9]*$/;

    if (studentRegex.test(id)) return "student";
    if (facultyRegex.test(id)) return "faculty";
    if (adminRegex.test(id)) return "admin";
    return null;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    const role = validateID(id);
    if (!role) {
      setError("Invalid ID format. Use standard format like 2024PECAI445, @faculty1, or @admin1");
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      await simpleLogin(id, email);
    } catch (err: any) {
      setError(err.message || "Login failed. Check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c1524] font-sans selection:bg-blue-600/30 text-white overflow-x-hidden">
      
      {/* 1. College Header Banner (Full-Width White Banner) */}
      <header className="w-full bg-white text-slate-900 border-b-4 border-[#0a3a91] py-5 px-6 md:px-12">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0">
          
          {/* Left Emblem */}
          <div className="flex items-center">
            <img 
              src="https://upload.wikimedia.org/wikipedia/en/2/23/Panimalar_Engineering_College_logo.png" 
              alt="Panimalar Crest" 
              className="w-16 h-16 md:w-20 md:h-20 object-contain drop-shadow"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Middle Text */}
          <div className="text-center flex-1 md:px-6">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0a3a91] font-sans leading-none">
              PANIMALAR ENGINEERING COLLEGE
            </h1>
            <h2 className="text-base md:text-lg lg:text-xl font-bold text-[#e11d48] mt-1 tracking-wide">
              JAISAKTHI EDUCATIONAL TRUST
            </h2>
            <p className="text-[10px] md:text-xs font-black text-slate-700 tracking-[0.2em] uppercase mt-1">
              AN AUTONOMOUS INSTITUTION
            </p>
          </div>

          {/* Right Silver Jubilee Logo */}
          <div className="flex items-center">
            <JubileeBadge />
          </div>
          
        </div>
      </header>

      {/* 2. Main Center Body */}
      <main className="py-20 px-4 flex flex-col items-center justify-center relative">
        <div className="max-w-md w-full">
          
          {/* Main Card */}
          <div className="bg-[#152238] border border-white/5 rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500" />
            
            <div className="text-center mb-8">
              <span className="text-sm font-semibold text-slate-400 tracking-widest uppercase block">PEC</span>
              <h3 className="text-3xl font-black text-white mt-1">Test Portal Login</h3>
              <p className="text-xs text-slate-400 mt-2 font-medium italic">Commitment to Academic Excellence.</p>
              
              {/* Red Warning/Notice Notice */}
              <div className="mt-4 px-4 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl">
                <p className="text-xs font-bold text-red-500">
                  Please sign in with your registered Gmail account
                </p>
              </div>
            </div>

            {/* Selector Tab for Google SSO or Instant ID */}
            <div className="flex p-1 bg-slate-950/40 rounded-2xl mb-8 border border-white/5">
              <button 
                type="button"
                onClick={() => setActiveTab("google")}
                className={cn(
                  "flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
                  activeTab === "google" ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-white"
                )}
              >
                Google SSO
              </button>
              <button 
                type="button"
                onClick={() => setActiveTab("id")}
                className={cn(
                  "flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
                  activeTab === "id" ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-white"
                )}
              >
                Campus ID Login
              </button>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "google" ? (
                <motion.div
                  key="google-pane"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <p className="text-xs text-slate-400 leading-relaxed text-center">
                    Authorized passage for Students, Faculty, and Administrators using registered institutional accounts.
                  </p>
                  
                  {/* Google SSO Button */}
                  <button 
                    onClick={() => loginWithGoogle()}
                    className="w-full bg-[#1a73e8] hover:bg-[#1557b0] text-white py-4 px-6 rounded-2xl font-bold text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-4 shadow-lg hover:scale-[1.01]"
                  >
                    <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                      <svg viewBox="0 0 24 24" width="14" height="14" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                      </svg>
                    </div>
                    Sign In with Google
                  </button>

                  <div className="text-center opacity-40">
                    <span className="text-[10px] font-mono tracking-widest uppercase">SECURE PORTAL SSO LINK</span>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="id-pane"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  onSubmit={handleLogin}
                  className="space-y-5"
                >
                  {/* Campus ID field */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block ml-1">Mainframe Identity</label>
                    <div className="relative group">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <input 
                        type="text" 
                        value={id}
                        onChange={(e) => setId(e.target.value)}
                        placeholder="e.g. 2024PECAI445, @faculty1, @admin1"
                        className="w-full pl-12 pr-4 py-4 bg-slate-950/40 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 transition-all font-mono text-xs text-white placeholder:text-slate-600"
                        required
                      />
                    </div>
                  </div>

                  {/* Quick Fill / Identity Guide Helper */}
                  <div className="p-3.5 bg-slate-950/50 rounded-2xl border border-white/5 space-y-2 text-[10px]">
                    <p className="font-extrabold text-blue-400 uppercase tracking-wider">Quick Fill Test Identities:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => { setId("202PECAI445"); setEmail("student@panimalar.edu"); }}
                        className="px-2.5 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/20 rounded-lg font-semibold text-slate-300 transition-all text-center leading-tight"
                      >
                        Student
                      </button>
                      <button
                        type="button"
                        onClick={() => { setId("@faculty1"); setEmail("faculty@panimalar.edu"); }}
                        className="px-2.5 py-1.5 bg-cyan-600/10 hover:bg-cyan-600/20 border border-cyan-600/20 rounded-lg font-semibold text-slate-300 transition-all text-center leading-tight"
                      >
                        Faculty
                      </button>
                      <button
                        type="button"
                        onClick={() => { setId("@admin1"); setEmail("admin@panimalar.edu"); }}
                        className="px-2.5 py-1.5 bg-rose-600/10 hover:bg-rose-600/20 border border-rose-600/20 rounded-lg font-semibold text-slate-300 transition-all text-center leading-tight"
                      >
                        Admin
                      </button>
                    </div>
                  </div>

                  {/* Email Proxy field */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block ml-1">Communication Proxy</label>
                    <div className="relative group">
                      <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="institutional@email.com"
                        className="w-full pl-12 pr-4 py-4 bg-slate-950/40 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 transition-all font-mono text-xs text-white placeholder:text-slate-600"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <motion.p 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="text-[10px] text-red-500 font-bold bg-red-500/10 p-3 rounded-xl border border-red-500/20 tracking-wider text-center uppercase"
                    >
                      {error}
                    </motion.p>
                  )}

                  <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-lg"
                  >
                    {isLoading ? "Validating..." : "Sign In with Credentials"}
                    {!isLoading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

        </div>
      </main>

      {/* 3. Institutional Ecosystem Links Grid */}
      <section className="max-w-[1200px] mx-auto px-6 py-12">
        <div className="flex items-center gap-4 mb-8">
          <div className="h-[1px] flex-1 bg-white/10" />
          <h2 className="text-xs font-black uppercase tracking-[0.4em] text-slate-400">Institutional Ecosystem</h2>
          <div className="h-[1px] flex-1 bg-white/10" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Protocols", icon: ShieldCheck, path: "/protocols", color: "text-blue-500", desc: "Placement rules & evaluation criteria" },
            { label: "Institutional", icon: Building2, path: "/institutional", color: "text-violet-400", desc: "PEC campus layout & metrics" },
            { label: "Recruiters", icon: Target, path: "/recruiters", color: "text-emerald-400", desc: "Corporate relationships & placements" },
            { label: "Governance", icon: GraduationCap, path: "/governance", color: "text-amber-400", desc: "College council & active guidelines" },
          ].map((item, i) => (
            <Link 
              key={i} 
              to={item.path} 
              className="bg-[#121c2c] border border-white/5 hover:border-blue-500/30 rounded-2xl p-6 transition-all duration-300 flex flex-col items-center text-center group"
            >
              <div className={cn("w-12 h-12 bg-slate-950/50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300", item.color)}>
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white uppercase tracking-tight mb-2 group-hover:text-blue-400 transition-colors">
                {item.label}
              </h3>
              <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                {item.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Compliant Minimal Footer */}
      <footer className="border-t border-white/5 bg-slate-950/40 py-8 px-6 text-center text-slate-500 text-xs">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-medium">© 2026 Panimalar Engineering College Intelligence Unit. All Rights Reserved.</p>
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-slate-600">Secure Institutional Network Node</p>
        </div>
      </footer>

    </div>
  );
}
