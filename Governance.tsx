import React from "react";
import { motion } from "motion/react";
import { 
  ShieldCheck, 
  Users, 
  UserPlus, 
  Award, 
  Gavel, 
  Building, 
  Star,
  ChevronRight,
  Target,
  ArrowUpRight
} from "lucide-react";
import { cn } from "../lib/utils";

const GOVERNANCE_DATA = [
  {
    category: "Management Representatives",
    members: [
      { name: "Dr. P. Chinnadurai", role: "Chairman / Master Node" },
      { name: "Tmt. C. Vijaya Rajeswari", role: "Management Collective" },
      { name: "Dr. C. Sakthi Kumar", role: "Management Collective" },
      { name: "Dr. Saranyasree Sakthikumar", role: "Management Collective" }
    ],
    icon: ShieldCheck,
    color: "indigo"
  },
  {
    category: "Statutory Nominees",
    members: [
      { name: "Dr. Govind Maheshwari", role: "UGC Nominee / Prof, IET-DAVV" },
      { name: "Dr. A. Senthil Kumar", role: "State Gov Nominee / Liaison Officer, DOTE" },
      { name: "Dr. M. Meenakshi / Dr. R. Gunasekaran", role: "University Nominee / Anna University" }
    ],
    icon: Gavel,
    color: "amber"
  },
  {
    category: "Industry & Academic Experts",
    members: [
      { name: "Mr. Udaya Sankar", role: "Deputy Director, NASSCOM" },
      { name: "Dr. Nandamuri Vishnu Vardhana Rao", role: "Managing Director, Star Agro Marine" }
    ],
    icon: Star,
    color: "emerald"
  }
];

export default function Governance() {
  return (
    <div className="space-y-12">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bento-item bg-midnight text-white p-12 relative overflow-hidden group shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10">
            <ShieldCheck className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Institutional Governance</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-none">
            Digital <br/> <span className="text-cyan-500">Oversight.</span>
          </h1>
          <p className="text-slate-400 max-w-xl text-lg font-medium italic">
            Autonomous excellence through strategic oversight and collective intelligence management.
          </p>
        </div>
      </motion.div>

      {/* Governing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {GOVERNANCE_DATA.map((section, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bento-item p-10 bg-white dark:bg-white/[0.02] space-y-8 flex flex-col"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-cyan-500">
                <section.icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter italic leading-none">{section.category}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Regulatory Sector 0{i + 1}</p>
              </div>
            </div>

            <div className="space-y-4 flex-1">
              {section.members.map((member, idx) => (
                <div key={idx} className="group p-5 rounded-3xl bg-slate-50 dark:bg-white/5 border border-transparent hover:border-cyan-500/20 transition-all">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-10 h-10 bg-white dark:bg-midnight rounded-xl flex items-center justify-center font-black text-slate-400 dark:text-slate-500 italic">
                      {member.name.charAt(0)}
                    </div>
                    <p className="text-base font-black dark:text-white uppercase italic tracking-tight">{member.name}</p>
                  </div>
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-relaxed border-t border-slate-200/50 dark:border-white/5 pt-3">
                    {member.role}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Vision Statement */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className="bento-item bg-midnight p-16 text-center space-y-8"
      >
        <Target className="w-12 h-12 text-cyan-500 mx-auto opacity-50" />
        <h2 className="text-4xl md:text-6xl font-black text-white italic tracking-tighter uppercase leading-none max-w-4xl mx-auto">
          "Autonomous Excellence Through Strategic Oversight."
        </h2>
        <div className="h-[1px] w-24 bg-white/10 mx-auto" />
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Governing Principles Alpha-7</p>
      </motion.div>
    </div>
  );
}
