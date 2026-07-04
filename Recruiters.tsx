import React from "react";
import { motion } from "motion/react";
import { 
  Building2, 
  Briefcase, 
  Target, 
  ChevronRight, 
  Globe, 
  TrendingUp,
  Zap,
  Star
} from "lucide-react";
import { cn } from "../lib/utils";

const CATEGORIES = [
  {
    title: "Global Giants",
    companies: ["Accenture", "Cognizant", "Infosys", "TCS", "Wipro", "HCLTech", "Deloitte", "Samsung", "Nokia", "Adobe"]
  },
  {
    title: "Tech Innovators",
    companies: ["LTIMindtree", "Tech Mahindra", "Zoho", "Hexaware", "Freshworks", "Mphasis", "Thoughtworks", "Mitsogo", "DevRev"]
  },
  {
    title: "Engineering & Auto",
    companies: ["Renault Nissan", "Foxconn", "Tata Elxsi", "TVS", "JSW", "Hitachi Energy", "Visteon", "Saint-Gobain", "Motherson"]
  },
  {
    title: "Specialist Nodes",
    companies: ["Blackstraw", "Kaar", "Prodapt", "Acies", "Newgen", "Aspire Systems", "Sutherland", "Trilogy", "FIS"]
  }
];

const COMPANYS = [
  "Accenture", "Cognizant", "Infosys", "TCS", "Wipro", "Attivo Networks", "LTIMindtree", "Tech Mahindra", "HCLTech",
  "Kaar", "Hexaware", "Schneider Electric", "Blackstraw", "Acies", "Prodapt", "Zoho", "Kumaran Systems", "Multicoreware",
  "Tejas Networks", "Propel", "Newgen", "Aspire Systems", "Deloitte", "MSC", "Thoughtworks", "Embed UR", "Presidio",
  "Amadeus", "Trilogy", "Adobe", "Preludesys", "FIS", "Odyssey", "Sopra Steria", "Mphasis", "Vinsinfo", "Impiger",
  "Knowledge Lens", "Mitsogo", "Applied Materials", "Tiger Analytics", "Full", "DevRev", "DeltaX", "Tata Elxsi",
  "Jasmin Infotech", "Sutherland", "Vi", "Belzabar", "VisAI Labs", "RapidData", "Renault Nissan", "Shibaura Machine",
  "Samsung", "Ace Micromatic", "Sanmar", "JSW", "Foxconn", "Teal", "Lumax", "Visteon", "Hitachi Energy", "Conserve",
  "Johnson Controls", "Blue Star", "Anora", "Tessolve", "Weg", "Delphi - TVS", "Schwing Stetter", "Armstrong", "Nokia",
  "TVS", "Sundram Fasteners", "Bonfiglioli", "Saint-Gobain", "Motherson"
];

export default function Recruiters() {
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
            <Building2 className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Institutional Partners</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-none">
            Registry <br/> <span className="text-cyan-500">Nexus.</span>
          </h1>
          <p className="text-slate-400 max-w-2xl text-lg font-medium italic">
            Strategic alliance with 150+ global intelligence clusters for seamless candidate deployment.
          </p>
        </div>
      </motion.div>

      {/* Main Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[
          { label: "Partner Count", value: "150+", icon: Globe, color: "text-cyan-500" },
          { label: "Placement Rate", value: "96%", icon: TrendingUp, color: "text-emerald-500" },
          { label: "Max Package", value: "28 LPA", icon: Zap, color: "text-amber-500" },
          { label: "MNC Count", value: "45", icon: Briefcase, color: "text-cyan-500" },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bento-item p-10 bg-white dark:bg-white/5 flex items-center justify-between group cursor-pointer"
          >
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">{stat.label}</p>
              <p className="text-4xl font-black dark:text-white tracking-tighter leading-none italic">{stat.value}</p>
            </div>
            <div className={cn("w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center transition-all group-hover:scale-110 shadow-2xl", stat.color)}>
              <stat.icon className="w-7 h-7" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Logo Grid */}
      <div className="bento-item p-16 bg-white dark:bg-white/[0.02] space-y-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div className="space-y-1">
             <h3 className="text-4xl font-black dark:text-white tracking-tighter uppercase italic leading-none">The Matrix Registry</h3>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Intelligence Nodes</p>
           </div>
           <div className="px-8 py-3 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-2xl">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Filtering: Active</span>
           </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {COMPANYS.map((co, i) => (
            <motion.div 
              key={i}
              whileHover={{ scale: 1.05, y: -5 }}
              className="p-8 bg-slate-50 dark:bg-white/5 rounded-[24px] border border-slate-100 dark:border-white/5 flex items-center justify-center group cursor-pointer hover:bg-white dark:hover:bg-white/10 transition-all shadow-sm hover:shadow-2xl hover:shadow-cyan-500/10"
            >
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-cyan-500 transition-colors text-center leading-tight px-4">{co}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
