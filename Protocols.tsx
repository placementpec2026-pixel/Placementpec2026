import React from "react";
import { motion } from "motion/react";
import { 
  Clock, 
  UserCheck, 
  GraduationCap, 
  ShieldAlert, 
  Search, 
  MessageSquare,
  Bus,
  Shirt,
  BookOpen,
  Scale,
  Award,
  Zap,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { cn } from "../lib/utils";

const PROTOCOLS = [
  {
    id: "campus",
    title: "Campus & Timing Matrix",
    icon: Clock,
    color: "indigo",
    content: [
      { label: "Operating Sync", value: "08:00 a.m. to 3:15 p.m." },
      { label: "Infiltration Lock", value: "No entry after 08:00 a.m." },
      { label: "Deployment Lock", value: "No exit before 03:15 p.m." },
      { label: "Logistics", value: "170 Buses active. Mandatory use for all nodes." },
      { label: "Final Departure", value: "All units leave at 03:30 p.m." }
    ]
  },
  {
    id: "dress-code",
    title: "Aesthetic Protocol",
    icon: Shirt,
    color: "amber",
    content: [
      { label: "Male Nodes", value: "Formal pants, tucked shirts, leather shoes. Clean-shaven." },
      { label: "Female Nodes", value: "Churidhar with pinned dupatta. No leggings permit." },
      { label: "Restricted Items", value: "Sports shoes, expensive ornaments, logic-dampening tech." },
      { label: "Lab Armor", value: "White overcoats (CS/Phys/Chem/Elec). Khaki (Workshop)." }
    ]
  },
  {
    id: "academics",
    title: "Academic Invariants",
    icon: GraduationCap,
    color: "blue",
    content: [
      { label: "Uptime Requirement", value: "100% targeted, 75% mandatory for exams." },
      { label: "Assessments", value: "Weightage: A1 (40%), A2 (60%) from 50 base units." },
      { label: "Recalibration", value: "Retests mandatory for low-index nodes." },
      { label: "External Credits", value: "3 Credits via HOD-approved online nodes." },
      { label: "Project Alpha", value: "6-month industrial project (CGPA > 7.50, Zero Arrears)." }
    ]
  },
  {
    id: "discipline",
    title: "Behavioral Logic",
    icon: ShieldAlert,
    color: "red",
    content: [
      { label: "Tech Restriction", value: "Cellular devices prohibited during active cycles." },
      { label: "Inter-Node Logic", value: "Strict formal conduct metrics enforced." },
      { label: "Compliance", value: "Disciplinary letters used for logic infractions." },
      { label: "Anti-Ragging", value: "Zero tolerance. Affiliated with Anna University / AICTE norms." }
    ]
  },
  {
    id: "research",
    title: "Intelligence Vector",
    icon: Search,
    color: "violet",
    content: [
      { label: "Integrity Scan", value: "Researchers must adhere to plagiarism thresholds." },
      { label: "Ethical Gate", value: "Human/Animal subject logic requires Committee Approval." }
    ]
  },
  {
    id: "mandatory",
    title: "Governance Feedback",
    icon: MessageSquare,
    color: "emerald",
    content: [
      { label: "Sync Cycle", value: "Student feedback loops active once per semester." },
      { label: "Grievance Loop", value: "Immediate administration response for staff/facility errors." }
    ]
  }
];

export default function Protocols() {
  return (
    <div className="space-y-12">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bento-item bg-midnight text-white p-12 relative overflow-hidden group shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10">
            <Scale className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Institutional Registry</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-none">
            Compliance <br/> <span className="text-cyan-500">Logistics.</span>
          </h1>
          <p className="text-slate-400 max-w-xl text-lg font-medium italic">
            The core logic directives governing all nodes within the Panimalar intelligence ecosystem.
          </p>
        </div>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {PROTOCOLS.map((p, i) => (
          <motion.div 
            key={p.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bento-item p-10 bg-white dark:bg-white/[0.02] space-y-8 group hover:scale-[1.02] transition-all"
          >
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110", 
              p.color === 'indigo' ? 'bg-indigo-500/10 text-indigo-500' :
              p.color === 'amber' ? 'bg-amber-500/10 text-amber-500' :
              p.color === 'blue' ? 'bg-blue-500/10 text-blue-500' :
              p.color === 'red' ? 'bg-rose-500/10 text-rose-500' :
              p.color === 'violet' ? 'bg-violet-500/10 text-violet-500' :
              'bg-emerald-500/10 text-emerald-500'
            )}>
              <p.icon className="w-7 h-7" />
            </div>
            
            <div className="space-y-10">
              <h3 className="text-3xl font-black dark:text-white uppercase tracking-tighter italic leading-none group-hover:text-cyan-500 transition-colors">{p.title}</h3>
              <div className="space-y-6">
                {p.content.map((item, idx) => (
                  <div key={idx} className="space-y-2 last:border-0 border-b border-slate-50 dark:border-white/5 pb-6">
                    <p className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest leading-none mb-2">{item.label}</p>
                    <p className="text-sm font-black dark:text-white uppercase leading-tight tracking-tight">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Discipline Alert */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className="bento-item bg-rose-500/5 border-rose-500/20 p-12 flex flex-col md:flex-row gap-12 items-center justify-between"
      >
        <div className="flex items-center gap-8 text-rose-500">
           <AlertTriangle className="w-12 h-12" />
           <div className="space-y-2">
              <h3 className="text-4xl font-black uppercase tracking-tighter italic leading-none">Security Warning</h3>
              <p className="text-sm font-medium italic opacity-70">Failure to adhere to established protocols may result in node isolation or disciplinary assessment.</p>
           </div>
        </div>
        <button className="px-12 py-5 bg-rose-500 text-white rounded-3xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl">Acknowledge Directive</button>
      </motion.div>
    </div>
  );
}
