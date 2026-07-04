import React, { useState, useEffect } from "react";
import { 
  FolderOpen, 
  Search, 
  FileText, 
  Video, 
  Globe, 
  ExternalLink,
  Clock,
  AlertTriangle
} from "lucide-react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import { FacultyResource } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

export default function Materials() {
  const [resources, setResources] = useState<FacultyResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const q = query(collection(db, "resources"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as FacultyResource);
        setResources(data);
      } catch (err) {
        console.error("Error fetching resources:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
  }, []);

  const filteredResources = resources.filter(res => {
    const matchesSearch = res.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         res.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         res.facultyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "All" || res.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case "Video": return <Video className="w-5 h-5" />;
      case "PDF": return <FileText className="w-5 h-5" />;
      case "Article": return <Globe className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case "Video": return "bg-rose-50 border-rose-100 text-rose-700";
      case "PDF": return "bg-blue-50 border-blue-100 text-blue-700";
      case "Article": return "bg-emerald-50 border-emerald-100 text-emerald-700";
      default: return "bg-slate-50 border-slate-200 text-slate-600";
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Loading learning repository...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-300">
      {/* Header Panel */}
      <div className="bento-item p-6 bg-white border border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative overflow-hidden shadow-sm">
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-9 h-9 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center text-blue-600">
              <FolderOpen className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-800">Learning Repository</h1>
          </div>
          <p className="text-slate-500 text-xs font-medium">Curated lecture slides, reference articles, and placement guides shared directly by the department faculty.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center relative z-10 w-full xl:w-auto">
           <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search resources..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors text-xs font-semibold outline-none"
              />
           </div>
           
           <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 shrink-0 w-full sm:w-auto overflow-x-auto">
              {["All", "PDF", "Video", "Article"].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={cn(
                    "px-4 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap",
                    selectedType === type 
                      ? "bg-white text-blue-700 shadow-sm" 
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  {type}
                </button>
              ))}
           </div>
        </div>
      </div>

      {/* Grid Section */}
      {filteredResources.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-xl border border-slate-200 border-dashed">
          <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
            <AlertTriangle className="w-6 h-6 text-slate-400" />
          </div>
          <p className="text-slate-400 text-xs font-semibold italic">No learning resources found matching filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((res, i) => (
            <motion.div 
              key={res.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between space-y-6"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center border", getBadgeColor(res.type))}>
                    {getIcon(res.type)}
                  </div>
                  <span className={cn("px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider", getBadgeColor(res.type))}>
                    {res.type}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                     <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{res.category}</span>
                     <h3 className="text-base font-bold text-slate-800 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">{res.title}</h3>
                  </div>

                  <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-3">
                    {res.description || "Course materials uploaded for study reference and preparation."}
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                     <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 border border-slate-200">
                        {res.facultyName.charAt(0)}
                     </div>
                     <span className="text-[10px] font-bold text-slate-500">Prof. {res.facultyName}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400">
                     <Clock className="w-3.5 h-3.5" />
                     <span className="text-[9px] font-bold uppercase tracking-wide">
                        {res.createdAt?.seconds ? new Date(res.createdAt.seconds * 1000).toLocaleDateString() : "Active"}
                     </span>
                  </div>
                </div>

                <a 
                  href={res.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full py-2 bg-[#0a3a91] hover:bg-[#082e75] text-white rounded-lg text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <span>Access Resource</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
