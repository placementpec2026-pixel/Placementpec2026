import React from "react";
import { useNavigate } from "react-router-dom";
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import {
  Target,
  Code,
  GraduationCap,
  Calendar,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

const DATA = [
  { name: "Week 1", prob: 45, score: 60 },
  { name: "Week 2", prob: 52, score: 65 },
  { name: "Week 3", prob: 48, score: 62 },
  { name: "Week 4", prob: 61, score: 75 },
  { name: "Week 5", prob: 68, score: 82 },
  { name: "Week 6", prob: 75, score: 88 },
  { name: "Today", prob: 82, score: 92 },
];

const LEADERBOARD = [
  { name: "Sanjay Kumar", roll: "211421104123", score: 980 },
  { name: "Akshay P", roll: "211421104005", score: 955 },
  { name: "Priya Dharshini", roll: "211421104102", score: 920 },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  if (!user) return null;

  const stats = [
    { label: "Placement Probability", value: `${user.stats?.placementProbability || 0}%`, sub: "High Placement Bracket", icon: Target, accent: "text-blue-600 bg-blue-50 border-blue-100" },
    { label: "Coding Score", value: user.stats?.codingScore || 0, sub: "Top 5% Department-wide", icon: Code, accent: "text-indigo-600 bg-indigo-50 border-indigo-100" },
    { label: "Aptitude Score", value: `${user.stats?.aptitudeScore || 0}`, sub: "92nd Percentile", icon: GraduationCap, accent: "text-violet-600 bg-violet-50 border-violet-100" },
    { label: "Attendance Tracker", value: `${user.stats?.attendance || 0}%`, sub: "Meets Requirements", icon: Calendar, accent: "text-emerald-600 bg-emerald-50 border-emerald-100" },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Welcome Card */}
        <motion.div 
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="col-span-12 lg:col-span-8 bento-item bg-white p-8 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="relative z-10 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Academic Record Synced</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-800 leading-tight">
                Welcome back, <span className="text-[#0a3a91]">{user.displayName.split(' ')[0]}</span>
              </h1>
              <p className="text-sm text-slate-500 max-w-xl">
                Here is your student profile overview for today. You are fully synchronized with the Department of Artificial Intelligence curriculum metrics.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-6 pt-4 border-t border-slate-100">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">REGISTRATION NUMBER</p>
                <p className="text-base font-bold text-slate-700">{user.rollNo || "2024pec ai 445"}</p>
              </div>
              <div className="w-[1px] bg-slate-200 hidden sm:block" />
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">CLEARANCE STATUS</p>
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-blue-50 rounded-lg border border-blue-100">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="text-sm font-bold text-slate-700">Placement Cleared / {user.role}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Goal Card */}
        <motion.div 
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="col-span-12 lg:col-span-4 bento-item bg-white p-8 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-3">Active Milestones</h3>
            <div className="space-y-2">
              <h4 className="text-lg font-bold text-slate-800">Coding Proficiency Goal</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Achieve a coding baseline of 95% to qualify for immediate premium on-campus recruitment opportunities.</p>
            </div>
          </div>
          
          <div className="pt-6">
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "75%" }}
                className="h-full bg-blue-600 rounded-full"
              />
            </div>
            <div className="flex justify-between mt-3 text-xs font-bold">
              <span className="text-blue-600">75% Completed</span>
              <span className="text-slate-400">95% Standard</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bento-item p-6 space-y-4 group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border transition-transform duration-200 group-hover:scale-105", stat.accent)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
              <p className="text-3xl font-extrabold text-slate-800 tracking-tight">{stat.value}</p>
            </div>
            <div className="flex items-center gap-1.5 pt-2 border-t border-slate-50">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{stat.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Performance Progress & Leaderboard Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Progress Chart Card */}
        <motion.div 
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-8 bento-item p-8 bg-white"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-800">Placement Assessment Analytics</h3>
              <p className="text-xs text-slate-400 font-medium">60-Day Intelligence Progression Pattern</p>
            </div>
            <div className="flex gap-2 p-1 bg-slate-50 rounded-xl border border-slate-200">
              <button className="px-4 py-1.5 rounded-lg bg-white text-xs font-bold text-slate-700 shadow-sm">Score Vector</button>
              <button className="px-4 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors">Placement Probability</button>
            </div>
          </div>
          
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DATA}>
                <defs>
                  <linearGradient id="probGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    color: '#1e293b',
                    padding: '12px',
                    fontSize: '12px'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="prob" 
                  stroke="#2563eb" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#probGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Mini Leaderboard Card */}
        <motion.div 
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="lg:col-span-4 bento-item bg-white p-8 flex flex-col"
        >
          <div className="space-y-1 mb-6 border-b border-slate-100 pb-4">
            <h3 className="text-lg font-bold text-slate-800">Department Top Performers</h3>
            <p className="text-xs text-slate-400">Overall Sector Rankings</p>
          </div>
          
          <div className="flex-1 space-y-3">
             {LEADERBOARD.map((item, i) => (
               <div key={i} className="group p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/20 transition-all duration-150 cursor-pointer">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm",
                          i === 0 ? "bg-amber-100 text-amber-700 border border-amber-200" : "bg-slate-200 text-slate-600 border border-slate-300"
                        )}>
                           {i + 1}
                        </div>
                        <div className="text-left">
                           <p className="text-sm font-bold text-slate-700 leading-none group-hover:text-blue-600 transition-colors">{item.name}</p>
                           <p className="text-[10px] font-semibold text-slate-400 mt-1 uppercase">Reg: {item.roll.substring(0,8)}</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <p className="text-base font-bold text-slate-700 leading-none">{item.score}</p>
                        <p className="text-[9px] font-bold text-emerald-600 uppercase mt-1">Active</p>
                     </div>
                  </div>
               </div>
             ))}
          </div>

          <button 
            onClick={() => navigate('/leaderboard')}
            className="w-full mt-6 py-3 bg-[#0a3a91] hover:bg-[#082e75] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
          >
            Access Full Standings
          </button>
        </motion.div>
      </div>
    </div>
  );
}
