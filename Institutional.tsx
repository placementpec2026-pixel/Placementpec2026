import React from "react";
import { motion } from "motion/react";
import { 
  Cpu, 
  Binary, 
  Database, 
  Bot, 
  Network, 
  BarChart3, 
  Building2, 
  Globe, 
  Lightbulb,
  ArrowUpRight,
  Zap
} from "lucide-react";
import { cn } from "../lib/utils";

const LABS = [
  {
    title: "AI-Robotics Sanctum",
    desc: "Advanced neural processing and kinetic logic systems for sub-system automation.",
    icon: Bot,
    color: "cyan"
  },
  {
    title: "Deep Learning Forge",
    desc: "High-density computational matrices for neural pattern synthesis and extraction.",
    icon: Network,
    color: "violet"
  },
  {
    title: "Data Science Nexus",
    desc: "Global repository for informational extraction and behavioral predictive modeling.",
    icon: Database,
    color: "emerald"
  }
];

const CURRICULUM = [
  "Machine Learning Architectures",
  "Deep Learning Synthesis",
  "Natural Language Flux (NLP)",
  "Robotic Process Logic",
  "Big Data Stream Analytics",
  "Neural Logic Optimization"
];

export default function Institutional() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bento-item bg-midnight text-white p-12 relative overflow-hidden group shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10">
            <Building2 className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Institutional Matrix</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-none">
            Digital <br/> <span className="text-cyan-500">Infrastructure.</span>
          </h1>
          <p className="text-slate-400 max-w-xl text-lg font-medium italic">
            Advanced neural processing and kinetic logic systems for sub-system automation at Panimalar.
          </p>
        </div>
      </motion.div>

      {/* Labs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {LABS.map((lab, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bento-item p-10 bg-white dark:bg-white/[0.02] space-y-8 group hover:scale-[1.02] transition-all"
          >
            <div className={cn("w-16 h-16 rounded-[24px] flex items-center justify-center transition-all duration-500 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]", 
              lab.color === 'cyan' ? 'bg-cyan-500/10 text-cyan-500' :
              lab.color === 'violet' ? 'bg-violet-500/10 text-violet-500' :
              'bg-emerald-500/10 text-emerald-500'
            )}>
              <lab.icon className="w-8 h-8" />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black dark:text-white uppercase tracking-tighter italic leading-none">{lab.title}</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">{lab.desc}</p>
            </div>
            <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-cyan-500 transition-colors pt-4 border-t border-slate-100 dark:border-white/5 w-full">
              Explore Asset <ArrowUpRight className="w-3 h-3" />
            </button>
          </motion.div>
        ))}
      </div>

      {/* Industry Integration */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-8 bento-item bg-white dark:bg-white/[0.02] p-12 space-y-8 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative z-10 flex flex-col md:flex-row gap-12 items-start md:items-center">
            <div className="w-32 h-32 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center border border-slate-100 dark:border-white/10 shrink-0">
               <Globe className="w-12 h-12 text-cyan-500" />
            </div>
            <div className="space-y-4">
              <h3 className="text-4xl font-black dark:text-white uppercase tracking-tighter italic leading-none">Industrial Synapse</h3>
              <p className="text-slate-500 text-lg leading-relaxed max-w-xl">
                Direct logic transfer from industrial clusters via specialized visits, real-time workshops, and expert node lectures.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                 {["Industrial Visits", "Expert Lectures", "Live Training"].map((tag, i) => (
                   <span key={i} className="px-4 py-2 bg-slate-100 dark:bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest dark:text-white">{tag}</span>
                 ))}
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-4 bento-item bg-cyan-500 p-12 text-white flex flex-col justify-between group">
           <Zap className="w-12 h-12 text-white/50 mb-8 transition-transform group-hover:scale-125" />
           <div className="space-y-4">
              <h3 className="text-5xl font-black uppercase tracking-tighter italic leading-none">Matrix Update</h3>
              <p className="text-white/80 font-medium italic">Latest infrastructure sync complete. High-density GPU clusters deployed.</p>
           </div>
        </div>
      </div>
    </div>
  );
}
