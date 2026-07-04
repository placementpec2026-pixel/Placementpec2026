import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  Upload, 
  FileSpreadsheet, 
  Terminal, 
  History,
  Settings,
  PlusCircle,
  X,
  Target,
  RefreshCw,
  Trash2,
  Users,
  Search,
  Filter,
  GraduationCap,
  Building2,
  Calendar,
  CheckCircle2,
  Cpu,
  BarChart3,
  Code2,
  ChevronRight,
  UserPlus,
  Save,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import * as XLSX from "xlsx";
import { 
  collection, 
  addDoc, 
  writeBatch, 
  doc, 
  getDocs, 
  query, 
  orderBy, 
  updateDoc, 
  setDoc, 
  getDoc,
  deleteDoc,
  limit,
  serverTimestamp 
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { logActivity, LogType, getRecentLogs, SystemLog } from "../lib/logger";
import { useAuth } from "../context/AuthContext";
import { cn } from "../lib/utils";
import { UserProfile, Company, JobPosting, PlacementSchedule, SystemConfig } from "../types";

type AdminTab = "access" | "corporate" | "ai" | "analytics" | "assessment";

export default function Admin() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [schedules, setSchedules] = useState<PlacementSchedule[]>([]);
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);
  
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isBulkUserModal, setIsBulkUserModal] = useState(false);
  const [isBulkQuestionModal, setIsBulkQuestionModal] = useState(false);
  const [isDriveModal, setIsDriveModal] = useState(false);
  const [isSystemLocked, setIsSystemLocked] = useState(false);
  
  const [driveName, setDriveName] = useState("");
  const [driveDate, setDriveDate] = useState("");

  const [weightSliders, setWeightSliders] = useState({
    coding: 40,
    aptitude: 30,
    academic: 20,
    attendance: 10
  });

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const q = query(collection(db, "users"), orderBy("createdAt", "desc"), limit(100));
      const snapshot = await getDocs(q);
      setUsers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }) as UserProfile));
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchCorporateData = async () => {
    const [compSnap, jobSnap, schSnap] = await Promise.all([
      getDocs(collection(db, "companies")),
      getDocs(collection(db, "job_postings")),
      getDocs(collection(db, "schedules"))
    ]);
    setCompanies(compSnap.docs.map(d => ({ id: d.id, ...d.data() }) as Company));
    setJobs(jobSnap.docs.map(d => ({ id: d.id, ...d.data() }) as JobPosting));
    setSchedules(schSnap.docs.map(d => ({ id: d.id, ...d.data() }) as PlacementSchedule));
  };

  const fetchSystemConfig = async () => {
    const docRef = doc(db, "config", "ai_logic");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data() as SystemConfig;
      setConfig(data);
      setWeightSliders(data.weights);
      setIsSystemLocked(data.isSystemLocked || false);
    }
  };

  const fetchLogs = async () => {
    const recent = await getRecentLogs(30);
    setLogs(recent);
  };

  useEffect(() => {
    if (!loading && user?.role === "ADMIN") {
      const loadAll = async () => {
        setIsInitializing(true);
        await Promise.all([
          fetchUsers(),
          fetchCorporateData(),
          fetchSystemConfig(),
          fetchLogs()
        ]);
        setIsInitializing(false);
      };
      loadAll();
    } else if (!loading) {
      setIsInitializing(false);
    }
  }, [user, loading]);

  const handleGrantAdmin = async (userId: string) => {
    await updateDoc(doc(db, "users", userId), { role: "ADMIN" });
    fetchUsers();
    setSelectedUser(null);
  };

  const handleBulkUserUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const batch = writeBatch(db);
        data.forEach((row: any) => {
          const userRef = doc(collection(db, "users"));
          batch.set(userRef, {
            email: row.email,
            displayName: row.displayName,
            role: row.role || "STUDENT",
            department: row.department || "CSE",
            rollNo: row.rollNo || "",
            createdAt: serverTimestamp(),
            stats: {
              placementProbability: 0,
              aptitudeScore: 0,
              codingScore: 0,
              totalProblemsSolved: 0
            }
          });
        });
        await batch.commit();
        logActivity(LogType.ADMIN, `Bulk uploaded ${data.length} users`, user?.displayName);
        alert(`Successfully ingested ${data.length} nodes.`);
        fetchUsers();
        setIsBulkUserModal(false);
      } catch (err) {
        console.error("Bulk upload failed:", err);
      }
    };
    reader.readAsBinaryString(file);
  };

  const toggleSystemLock = async () => {
    const newStatus = !isSystemLocked;
    await updateDoc(doc(db, "config", "ai_logic"), { isSystemLocked: newStatus });
    setIsSystemLocked(newStatus);
    logActivity(LogType.ADMIN, `System ${newStatus ? 'LOCKED' : 'UNLOCKED'}`, user?.displayName);
  };

  const applyNewWeights = async () => {
    await updateDoc(doc(db, "config", "ai_logic"), { weights: weightSliders });
    alert("AI Calibration Synchronized.");
  };

  if (loading || isInitializing) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authenticating Terminal Access...</p>
    </div>
  );

  if (user?.role !== "ADMIN") return (
    <div className="max-w-md mx-auto mt-20 text-center space-y-8 bento-item p-12 border-red-500/20">
      <div className="w-20 h-20 bg-red-500/10 rounded-[32px] flex items-center justify-center mx-auto border border-red-500/20">
        <ShieldAlert className="w-10 h-10 text-red-600" />
      </div>
      <h2 className="text-3xl font-black dark:text-white uppercase tracking-tighter">Access Denied</h2>
      <p className="text-xs font-black text-slate-400 uppercase tracking-widest leading-relaxed">Tier-1 logic indicates insufficient privilege clearane. Sector 7 remains locked.</p>
      <button onClick={() => window.location.href = "/"} className="px-10 py-4 bg-midnight text-white dark:bg-white dark:text-midnight rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all">Emergency Ejection</button>
    </div>
  );

  return (
    <div className="space-y-12 pb-32">
      {/* Admin Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-12 bg-white/5 backdrop-blur-3xl p-12 rounded-[40px] border border-slate-200 dark:border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/5 blur-[120px] rounded-full -mr-40 -mt-40" />
        
        <div className="space-y-6 relative z-10">
           <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-cyan-500/10 rounded-full border border-cyan-500/20 text-[9px] font-black uppercase tracking-[0.3em] text-cyan-600 dark:text-cyan-400">
              Root Authority Layer
           </div>
           <h1 className="text-6xl md:text-7xl font-black tracking-tighter uppercase leading-[0.8] dark:text-white">Admin <br/>Protocol.</h1>
           <p className="text-slate-400 text-[11px] font-black uppercase tracking-[0.2em] max-w-sm leading-relaxed px-1 opacity-60">
             Global orchestration of institutional metadata, corporate vectors, and logical AI weighting.
           </p>
        </div>
        
        <div className="flex bg-slate-900/5 dark:bg-white/5 p-1.5 rounded-[22px] border border-slate-200 dark:border-white/10 shadow-inner relative z-10 overflow-x-auto">
           {[
             { id: "analytics", label: "Overview", icon: BarChart3 },
             { id: "access", label: "Registry", icon: UserPlus },
             { id: "corporate", label: "Corporate", icon: Building2 },
             { id: "ai", label: "Vector Logic", icon: Cpu },
             { id: "assessment", label: "Assessment", icon: Code2 },
           ].map((tab) => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id as AdminTab)}
               className={cn(
                 "flex items-center gap-3 px-8 py-4 rounded-[18px] text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 whitespace-nowrap",
                 activeTab === tab.id 
                   ? "bg-midnight dark:bg-white text-white dark:text-midnight shadow-2xl scale-[1.03]" 
                   : "text-slate-400 hover:text-midnight dark:hover:text-white hover:bg-white/10"
               )}
             >
               <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-cyan-500" : "text-slate-400")} />
               <span>{tab.label}</span>
             </button>
           ))}
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === "analytics" && (
          <motion.div 
            key="analytics" 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }} 
            className="space-y-10"
          >
            <div className="bento-grid">
              {/* System Controller */}
              <div className="col-span-12 lg:col-span-12 bento-item bg-[#08080a] p-16 text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-12 group">
                 <div className="absolute top-0 right-0 w-[800px] h-full bg-gradient-to-l from-red-600/10 to-transparent pointer-events-none" />
                 
                 <div className="relative z-10 space-y-6">
                    <div className="flex items-center gap-5">
                       <div className="w-16 h-16 bg-red-600 rounded-[28px] flex items-center justify-center shadow-2xl shadow-red-600/30 group-hover:scale-110 transition-transform">
                          <Terminal className="w-8 h-8 text-white" />
                       </div>
                       <h3 className="text-5xl font-black uppercase tracking-tighter leading-none italic">Mainframe <br/>Terminal.</h3>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="flex items-center gap-2.5 px-5 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.5)]" />
                          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">System Nominal</span>
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Uptime: 99.8%</span>
                    </div>
                 </div>
                 
                 <div className="flex flex-col sm:flex-row gap-8 relative z-10">
                    <div className="p-10 bg-white/[0.03] backdrop-blur-2xl rounded-[32px] border border-white/5 flex items-center gap-8 group/lock hover:border-red-500/30 transition-all">
                       <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Platform Lock</p>
                          <p className={cn("text-xl font-black uppercase tracking-tighter font-mono", isSystemLocked ? "text-red-500" : "text-white")}>{isSystemLocked ? "ACTIVE" : "NOMINAL"}</p>
                       </div>
                       <button 
                         onClick={toggleSystemLock}
                         className={cn(
                          "w-16 h-8 rounded-full p-1.5 transition-all flex items-center shadow-xl",
                          isSystemLocked ? "bg-red-600 justify-end" : "bg-slate-800 justify-start"
                         )}
                       >
                          <motion.div layout className="w-5 h-5 bg-white rounded-full shadow-lg" />
                       </button>
                    </div>
                    <button 
                      onClick={fetchLogs} 
                      className="px-10 py-8 bg-white text-midnight rounded-[32px] flex items-center gap-5 hover:scale-105 active:scale-95 transition-all group/fetch shadow-2xl shadow-white/5"
                    >
                       <RefreshCw className="w-6 h-6 text-red-600 group-hover/fetch:rotate-180 transition-transform duration-700" />
                       <span className="text-[11px] font-black uppercase tracking-[0.2em] leading-none">Sync System <br/><span className="text-[9px] opacity-40">Audit Telemetry</span></span>
                    </button>
                 </div>
              </div>

              {/* Status Modules */}
              {[
                { label: "Entity Registry", value: users.length, sub: "Total Nodes Found", icon: Users },
                { label: "Success Vector", value: "84%", sub: "Live Conversion", icon: Target },
                { label: "Market Yield", value: "12 LPA", sub: "Calculated Annual Mean", icon: BarChart3 },
                { label: "Active Matrices", value: schedules.length, sub: "In Deployment", icon: Calendar },
              ].map((m, i) => (
                <div key={i} className="col-span-6 lg:col-span-3 bento-item p-12 space-y-6 group hover:border-red-500/20 transition-all">
                   <div className="flex items-center justify-between">
                     <div className="w-12 h-12 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-white/5 transition-transform group-hover:scale-110">
                        <m.icon className="w-5 h-5 text-slate-400 group-hover:text-red-500 transition-colors" />
                     </div>
                     <div className="w-1.5 h-1.5 bg-slate-200 dark:bg-white/10 rounded-full" />
                   </div>
                   <div>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] leading-none mb-3">{m.label}</p>
                     <p className="text-4xl font-black dark:text-white tracking-tighter group-hover:text-red-600 transition-colors">{m.value}</p>
                     <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic mt-4 opacity-50">{m.sub}</p>
                   </div>
                </div>
              ))}

              {/* Department Vectors */}
              <div className="col-span-12 lg:col-span-8 bento-item p-16 space-y-12 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-12 opacity-[0.02] dark:opacity-[0.05]"><Cpu className="w-64 h-64" /></div>
                  <div className="flex items-center justify-between relative z-10">
                     <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter flex items-center gap-4">
                        <div className="w-1.5 h-6 bg-red-600 rounded-full" /> Department Saturation
                     </h3>
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Batch 2024 Analysis</span>
                  </div>
                  <div className="space-y-12 relative z-10">
                     {[
                       { label: "CSE Core", val: 88 },
                       { label: "Info Tech", val: 82 },
                       { label: "Electronics", val: 74 },
                       { label: "Electrical", val: 68 }
                     ].map((d, i) => (
                       <div key={d.label} className="space-y-5">
                          <div className="flex justify-between items-end px-1">
                             <p className="text-[11px] font-black uppercase dark:text-white tracking-[0.2em]">{d.label} Flux</p>
                             <p className="text-xs font-black text-red-600 uppercase tracking-widest">Stability: {d.val}%</p>
                          </div>
                          <div className="h-4 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden p-1 shadow-inner">
                             <motion.div 
                               initial={{ width: 0 }} 
                               animate={{ width: `${d.val}%` }} 
                               transition={{ duration: 1.5, ease: "easeOut", delay: i * 0.1 }}
                               className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full relative"
                             >
                                <div className="absolute inset-0 bg-white/20 blur-sm rounded-full" />
                             </motion.div>
                          </div>
                       </div>
                     ))}
                  </div>
              </div>

              {/* Log Terminal Sidebar */}
              <div className="col-span-12 lg:col-span-4 bento-item p-12 bg-[#0a0a0c] text-white flex flex-col items-stretch overflow-hidden group">
                 <div className="flex items-center justify-between mb-12">
                    <div className="space-y-1">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-600">Audit Pulse</h4>
                       <p className="text-[9px] font-black text-red-900 group-hover:text-red-500 transition-colors uppercase italic tracking-widest">Real-time Telemetry</p>
                    </div>
                    <Terminal className="w-5 h-5 text-white/10 group-hover:text-red-600 transition-colors" />
                 </div>
                 
                 <div className="flex-1 overflow-y-auto space-y-6 font-mono text-[10px] text-slate-500 custom-scrollbar pr-6 h-[400px]">
                    {logs.length > 0 ? logs.slice(0, 20).map((log, i) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        key={log.id} 
                        className="pb-5 border-b border-white/[0.03] flex flex-col gap-2 group/item"
                      >
                         <div className="flex items-center gap-3">
                            <span className="text-[9px] font-black text-slate-800">[{new Date(log.timestamp?.toDate ? log.timestamp.toDate() : Date.now()).toLocaleTimeString()}]</span>
                            <span className="w-1.5 h-1.5 bg-red-600/30 rounded-full" />
                         </div>
                         <p className="leading-relaxed uppercase tracking-tighter opacity-60 group-hover/item:opacity-100 transition-opacity">{log.message}</p>
                      </motion.div>
                    )) : (
                      <p className="text-slate-700 italic uppercase font-black text-[10px] tracking-widest text-center mt-20">Awaiting Telemetry Sync...</p>
                    )}
                 </div>

                 <div className="mt-12 p-8 bg-white/5 border border-white/5 rounded-[30px] flex items-center justify-between group-hover:border-red-500/20 transition-all opacity-40 group-hover:opacity-100">
                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Total Audit Nodes</span>
                    <span className="text-3xl font-black tracking-tighter">{logs.length || "---"}</span>
                 </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* AI Vector Calibration Section */}
        {activeTab === "ai" && (
           <motion.div 
             key="ai" 
             initial={{ opacity: 0, y: 20 }} 
             animate={{ opacity: 1, y: 0 }} 
             exit={{ opacity: 0, scale: 0.95 }} 
             className="max-w-4xl mx-auto space-y-10"
           >
              <div className="bento-item p-16 space-y-16 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-600/5 blur-[100px] rounded-full -mr-20 -mt-20" />
                 
                 <header className="flex items-center gap-10 relative z-10">
                    <div className="w-24 h-24 bg-cyan-600 rounded-[36px] flex items-center justify-center text-white shadow-2xl shadow-cyan-600/30">
                       <Cpu className="w-12 h-12" />
                    </div>
                    <div className="space-y-2">
                       <h3 className="text-4xl font-black dark:text-white uppercase tracking-tighter leading-none">Logic Calibration</h3>
                       <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] opacity-60 italic px-1">Adjust weighted variables for the autonomous placement matrix.</p>
                    </div>
                 </header>

                 <div className="space-y-12 p-12 bg-slate-50 dark:bg-white/[0.01] rounded-[48px] border border-slate-100 dark:border-white/5 relative z-10">
                    {Object.entries(weightSliders).map(([key, val], i) => (
                       <motion.div 
                         initial={{ opacity: 0, x: -20 }}
                         animate={{ opacity: 1, x: 0 }}
                         transition={{ delay: i * 0.1 }}
                         key={key} 
                         className="space-y-6"
                       >
                          <div className="flex justify-between items-end px-2">
                             <p className="text-[11px] font-black uppercase dark:text-white tracking-[0.4em] leading-none">{key} Vector</p>
                             <div className="flex items-baseline gap-2">
                                <span className={cn("text-3xl font-black font-mono leading-none", i % 2 === 0 ? "text-indigo-600" : "text-violet-500")}>{val}</span>
                                <span className="text-[10px] font-black text-slate-500 uppercase">%</span>
                             </div>
                          </div>
                          <div className="relative h-14 flex items-center group/slider">
                             <div className="absolute inset-0 h-4 mt-5 bg-slate-100 dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/5 p-[3px] shadow-inner">
                                <div className="h-full bg-cyan-600/10 rounded-full w-full" />
                             </div>
                             <input 
                               type="range" 
                               min="0" max="100"
                               value={val}
                               onChange={(e) => setWeightSliders(prev => ({ ...prev, [key]: parseInt(e.target.value) }))}
                               className="relative z-10 w-full h-4 mt-5 bg-transparent appearance-none cursor-pointer accent-cyan-600 group-hover/slider:scale-y-125 transition-transform"
                             />
                          </div>
                       </motion.div>
                    ))}

                    <div className={cn(
                       "p-10 rounded-[32px] flex items-center justify-between border-2 transition-all backdrop-blur-xl",
                       Object.values(weightSliders).reduce((a, b) => a + b, 0) === 100 
                        ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-600" 
                        : "bg-red-500/5 border-red-500/20 text-red-600"
                    )}>
                       <div className="space-y-1">
                          <span className="text-[11px] font-black uppercase tracking-[0.4em] block">Logical Convergence</span>
                          <p className="text-[10px] opacity-60 uppercase italic font-bold">Sum of all vectors must equal 100%</p>
                       </div>
                       <div className="flex items-baseline gap-3">
                          <span className="text-5xl font-black tracking-tighter">{Object.values(weightSliders).reduce((a, b) => a + b, 0)}</span>
                          <span className="text-xs font-black uppercase tracking-widest">%</span>
                       </div>
                    </div>
                 </div>

                 <button 
                   onClick={applyNewWeights}
                   className="w-full py-8 bg-indigo-600 text-white rounded-[32px] font-black uppercase tracking-[0.3em] text-xs hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-indigo-600/40 flex items-center justify-center gap-6 relative z-10 overflow-hidden group"
                 >
                    <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                    <Save className="w-6 h-6 relative z-10" /> 
                    <span className="relative z-10">Execute Global Synchronisation</span>
                 </button>
              </div>

              <div className="bento-item p-12 bg-indigo-950 text-white flex flex-col sm:flex-row items-center justify-between gap-10 overflow-hidden relative">
                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent opacity-40" />
                 <div className="space-y-3 relative z-10">
                    <p className="text-[11px] font-black uppercase tracking-[0.5em] text-indigo-400 italic">Semantic Extraction Matrix</p>
                    <p className="text-3xl font-black uppercase tracking-tighter leading-none">High Influence Shards</p>
                 </div>
                 <div className="flex flex-wrap gap-4 relative z-10 px-4">
                    {["React.js", "System Arch", "TensorFlow", "Node Flux", "+42 More"].map(k => (
                       <div key={k} className="h-12 px-6 bg-white/5 border border-white/10 rounded-[20px] flex items-center justify-center text-[10px] font-black uppercase tracking-widest hover:bg-white/10 hover:border-indigo-500/50 transition-all cursor-pointer">
                         {k}
                       </div>
                    ))}
                 </div>
              </div>
           </motion.div>
        )}

        {/* Registry Tab Refactor */}
        {activeTab === "access" && (
           <motion.div 
             key="access" 
             initial={{ opacity: 0 }} 
             animate={{ opacity: 1 }} 
             exit={{ opacity: 0 }} 
             className="space-y-10"
           >
              <div className="bento-item p-12 flex flex-col md:flex-row md:items-center justify-between gap-12 bg-white/5 backdrop-blur-3xl">
                 <div className="relative flex-1 group">
                    <Search className="absolute left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-red-500 transition-colors" />
                    <input 
                      type="text" 
                      placeholder="SCAN REPOSITORY FOR NODES..."
                      className="w-full pl-20 pr-10 py-6 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[26px] text-xs font-black uppercase tracking-[0.2em] outline-none focus:border-red-500/50 focus:bg-white dark:focus:bg-white/10 focus:ring-4 focus:ring-red-500/5 transition-all dark:text-white"
                    />
                 </div>
                 <div className="flex gap-6">
                    <button 
                      onClick={() => setIsBulkUserModal(true)} 
                      className="px-12 py-6 bg-red-600 text-white rounded-[26px] text-[10px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-red-600/30 hover:scale-105 active:scale-95 transition-all"
                    >
                      Bulk Onboarding
                    </button>
                    <button className="px-12 py-6 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 rounded-[26px] text-[10px] font-black uppercase tracking-[0.3em] border border-slate-200 dark:border-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-all">
                      Archive Pulse
                    </button>
                 </div>
              </div>

              <div className="bento-grid">
                 {users.map((u, i) => (
                    <motion.div 
                      key={u.uid}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="col-span-12 md:col-span-6 lg:col-span-4 bento-item p-8 flex items-center justify-between group hover:border-red-500/40 hover:bg-red-500/5 transition-all cursor-pointer"
                      onClick={() => setSelectedUser(u)}
                    >
                       <div className="flex items-center gap-6">
                          <div className="w-16 h-16 rounded-[22px] p-[2px] bg-gradient-to-tr from-slate-200 to-slate-50 dark:from-white/10 dark:to-white/5 group-hover:from-red-600 group-hover:to-orange-500 transition-all duration-500 shadow-xl">
                             <div className="w-full h-full rounded-[20px] overflow-hidden bg-white dark:bg-[#0c0c0e]">
                                <img src={u.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.displayName}`} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500" />
                             </div>
                          </div>
                          <div>
                             <h4 className="text-base font-black dark:text-white uppercase tracking-tighter leading-none mb-2 truncate max-w-[140px]">{u.displayName}</h4>
                             <div className="flex items-center gap-3">
                                <span className={cn("text-[9px] font-black uppercase tracking-widest py-1 px-2 rounded-md bg-slate-100 dark:bg-white/5", u.role === 'ADMIN' ? "text-red-500" : "text-slate-500")}>{u.role}</span>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{u.department || "CORE"}</span>
                             </div>
                          </div>
                       </div>
                       <ChevronRight className="w-5 h-5 text-slate-800 dark:text-white/20 group-hover:translate-x-1 group-hover:text-red-500 transition-all" />
                    </motion.div>
                 ))}
                 {users.length === 0 && !loadingUsers && (
                   <div className="col-span-12 py-20 text-center space-y-4">
                      <Users className="w-12 h-12 mx-auto text-slate-100 dark:text-white/5" />
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Empty Registry Repository</p>
                   </div>
                 )}
              </div>
           </motion.div>
        )}

        {activeTab === "corporate" && (
           <motion.div 
             key="corporate" 
             initial={{ opacity: 0, scale: 0.98 }} 
             animate={{ opacity: 1, scale: 1 }} 
             exit={{ opacity: 0 }} 
             className="space-y-12"
           >
              <div className="bento-grid">
                 <div className="col-span-12 lg:col-span-8 bento-item p-12 space-y-10">
                    <div className="flex items-center justify-between">
                       <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter">Market Alliances</h3>
                       <button 
                         onClick={() => setIsDriveModal(true)}
                         className="px-8 py-4 bg-midnight dark:bg-white text-white dark:text-midnight rounded-[20px] text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all"
                       >
                          Orchestrate New Drive
                       </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {companies.map(c => (
                          <div key={c.id} className="p-8 bg-slate-50 dark:bg-white/5 rounded-[32px] border border-slate-100 dark:border-white/5 group hover:border-red-500/20 transition-all">
                             <div className="flex items-center gap-5 mb-6">
                                <div className="w-14 h-14 bg-white dark:bg-midnight rounded-2xl flex items-center justify-center p-3 shadow-lg group-hover:scale-110 transition-transform">
                                   <img src={c.logo} className="w-full h-full object-contain" alt={c.name} />
                                </div>
                                <div>
                                   <h4 className="text-base font-black dark:text-white uppercase tracking-tighter leading-none">{c.name}</h4>
                                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 italic">{c.industry}</p>
                                </div>
                             </div>
                             <div className="flex items-center justify-between">
                                <div className="flex -space-x-2">
                                   {jobs.filter(j => j.companyId === c.id).map((j, i) => (
                                      <div key={j.id} className="w-8 h-8 rounded-full bg-slate-200 dark:bg-white/10 border-2 border-white dark:border-[#0a0a0c] flex items-center justify-center text-[8px] font-black" title={j.title}>
                                         {j.title.charAt(0)}
                                      </div>
                                   ))}
                                </div>
                                <button className="text-[9px] font-black text-red-600 uppercase tracking-widest hover:underline">Manage Vector</button>
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>

                 <div className="col-span-12 lg:col-span-4 bento-item p-12 flex flex-col">
                    <div className="space-y-2 mb-10 text-center">
                       <Calendar className="w-8 h-8 text-red-600 mx-auto" />
                       <h3 className="text-xl font-black dark:text-white uppercase tracking-tighter">Engagement Pulse</h3>
                    </div>
                    
                    <div className="space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-4">
                       {schedules.map(s => (
                          <div key={s.id} className="p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 space-y-4">
                             <div className="flex justify-between items-start">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.date}</p>
                                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[8px] font-black rounded-full border border-emerald-500/20 uppercase tracking-widest">Active</span>
                             </div>
                             <h5 className="text-sm font-black dark:text-white uppercase tracking-tighter truncate">{s.companyName}</h5>
                             <div className="flex gap-2">
                                {s.rounds.map(r => (
                                   <div key={r} className="px-3 py-1 bg-white dark:bg-white/5 text-slate-500 text-[8px] font-black rounded-lg uppercase tracking-widest border border-slate-100 dark:border-white/5">{r}</div>
                                ))}
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>
              </div>
           </motion.div>
        )}

        {activeTab === "assessment" && (
           <motion.div 
             key="assessment" 
             initial={{ opacity: 0, x: 20 }} 
             animate={{ opacity: 1, x: 0 }} 
             exit={{ opacity: 0 }} 
             className="space-y-12"
           >
              <div className="bento-grid">
                 <div className="col-span-12 lg:col-span-12 bento-item p-16 flex flex-col md:flex-row items-center justify-between gap-12 bg-indigo-950 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-[600px] h-full bg-gradient-to-l from-indigo-500/20 to-transparent pointer-events-none" />
                    
                    <div className="relative z-10 space-y-6">
                       <div className="flex items-center gap-6">
                          <div className="w-20 h-20 bg-cyan-600 rounded-[32px] flex items-center justify-center shadow-2xl shadow-cyan-600/30">
                             <FileSpreadsheet className="w-10 h-10 text-white" />
                          </div>
                          <div className="space-y-1">
                             <h3 className="text-4xl font-black uppercase tracking-tighter leading-none italic">Question <br/>Foundry.</h3>
                             <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] opacity-80">Global Ingestion Matrix</p>
                          </div>
                       </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-6 relative z-10">
                       <button className="px-10 py-6 bg-white text-midnight rounded-[32px] text-[10px] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all">
                          Inject Bulk Lexicon
                       </button>
                       <button className="px-10 py-6 bg-white/5 border border-white/10 rounded-[32px] text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">
                          Manual Data Input
                       </button>
                    </div>
                 </div>

                 <div className="col-span-6 lg:col-span-4 bento-item p-12 space-y-8 group hover:border-indigo-500/40 transition-all">
                    <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-3xl flex items-center justify-center border border-slate-100 dark:border-white/5 group-hover:scale-110 transition-transform">
                       <Cpu className="w-8 h-8 text-indigo-500" />
                    </div>
                    <div>
                       <h4 className="text-2xl font-black dark:text-white uppercase tracking-tighter">Aptitude Logic</h4>
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2 leading-relaxed italic opacity-60">Mathematic, Verbal, and Logical Reasoning bank.</p>
                    </div>
                    <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-white/5">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active nodes: 1.2k</span>
                       <button className="text-[10px] font-black text-indigo-500 uppercase tracking-widest hover:underline">Sync Repository</button>
                    </div>
                 </div>

                 <div className="col-span-6 lg:col-span-4 bento-item p-12 space-y-8 group hover:border-emerald-500/40 transition-all">
                    <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-3xl flex items-center justify-center border border-slate-100 dark:border-white/5 group-hover:scale-110 transition-transform">
                       <Code2 className="w-8 h-8 text-emerald-500" />
                    </div>
                    <div>
                       <h4 className="text-2xl font-black dark:text-white uppercase tracking-tighter">Coding Syntax</h4>
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2 leading-relaxed italic opacity-60">Algorithmic, Data Structure, and Logic Flow patterns.</p>
                    </div>
                    <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-white/5">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active nodes: 840</span>
                       <button className="text-[10px] font-black text-emerald-500 uppercase tracking-widest hover:underline">Sync Repository</button>
                    </div>
                 </div>

                 <div className="col-span-12 lg:col-span-4 bento-item p-12 bg-white dark:bg-white/5 flex flex-col justify-center items-center text-center space-y-6">
                    <Settings className="w-12 h-12 text-slate-200 dark:text-white/10" />
                    <h5 className="text-sm font-black dark:text-white uppercase tracking-[0.3em]">Test Orchestration</h5>
                    <button className="w-full py-5 border-2 border-slate-100 dark:border-white/10 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:border-red-500/50 transition-all">Configure Session Vectors</button>
                 </div>
              </div>
           </motion.div>
        )}
      </AnimatePresence>

      {/* Modals Refactor */}
      <AnimatePresence>
        {isBulkUserModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsBulkUserModal(false)} className="absolute inset-0 bg-midnight/90 backdrop-blur-sm" />
             <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white dark:bg-[#0a0a0a] w-full max-w-xl rounded-[48px] p-16 relative z-10 border border-slate-200 dark:border-white/5 shadow-2xl text-center">
                <div className="w-20 h-20 bg-red-500/10 rounded-[32px] flex items-center justify-center mx-auto mb-8">
                   <Upload className="w-8 h-8 text-red-600" />
                </div>
                <h2 className="text-3xl font-black dark:text-white uppercase tracking-tight mb-4">Bulk Data Ingestion</h2>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest leading-relaxed mb-10">Upload Campus Roster (.xlsx) <br/>Schema: [email, displayName, role, department]</p>
                
                <div className="relative group p-16 border-4 border-dashed border-slate-100 dark:border-white/10 rounded-[40px] hover:border-red-500 transition-all cursor-pointer mb-10">
                   <input type="file" onChange={handleBulkUserUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                   <FileSpreadsheet className="w-12 h-12 text-slate-200 mx-auto group-hover:scale-110 transition-transform" />
                   <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 mt-6">Select Logical Source File</p>
                </div>
                
                <button onClick={() => setIsBulkUserModal(false)} className="text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition-colors underline underline-offset-8">Abort Operation</button>
             </motion.div>
          </div>
        )}

        {selectedUser && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedUser(null)} className="absolute inset-0 bg-midnight/90 backdrop-blur-sm" />
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white dark:bg-[#0a0a0a] w-full max-w-2xl rounded-[48px] p-16 relative z-10 border border-slate-200 dark:border-white/10 shadow-2xl">
                 <div className="flex items-center gap-8 mb-16">
                    <div className="w-32 h-32 rounded-[40px] border-4 border-slate-100 dark:border-white/5 overflow-hidden shadow-2xl">
                       <img src={selectedUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedUser.displayName}`} className="w-full h-full object-cover" />
                    </div>
                    <div className="space-y-2">
                       <h3 className="text-5xl font-black dark:text-white uppercase tracking-tighter leading-none">{selectedUser.displayName}</h3>
                       <p className="text-xl font-black text-red-600 uppercase tracking-widest">{selectedUser.role} MATRIX NODE</p>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-10 mb-16">
                    <div className="space-y-6">
                       <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Electronic Mail Registry</p>
                          <p className="text-sm font-black dark:text-white uppercase">{selectedUser.email}</p>
                       </div>
                       <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Organizational Unit</p>
                          <p className="text-sm font-black dark:text-white uppercase">{selectedUser.department || 'GENERAL OPS'}</p>
                       </div>
                    </div>
                    <div className="space-y-6">
                       <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Global Hash Key (UID)</p>
                          <p className="font-mono text-[10px] text-slate-400 break-all leading-tight">{selectedUser.uid}</p>
                       </div>
                    </div>
                 </div>

                 <div className="p-10 bg-slate-50 dark:bg-white/5 rounded-[40px] border border-slate-100 dark:border-white/5 mb-12">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                       <ShieldCheck className="w-4 h-4" /> Privilege Modification Protocol
                    </h5>
                    <div className="flex flex-col sm:flex-row gap-4">
                       <button onClick={() => handleGrantAdmin(selectedUser.uid)} className="flex-1 py-5 bg-red-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 transition-all shadow-xl shadow-red-600/20">Elevate to Admin</button>
                       <button onClick={async () => {
                          if (!confirm("Permanently purge this record?")) return;
                          await deleteDoc(doc(db, "users", selectedUser.uid));
                          alert("Node Purged.");
                          fetchUsers();
                          setSelectedUser(null);
                       }} className="flex-1 py-5 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Decommission Node</button>
                    </div>
                 </div>

                 <button onClick={() => setSelectedUser(null)} className="w-full text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-red-600 transition-colors underline underline-offset-8">Terminate Dossier Review</button>
              </motion.div>
           </div>
        )}
      </AnimatePresence>
    </div>
  );
}
