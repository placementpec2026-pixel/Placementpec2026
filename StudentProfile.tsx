import React, { useState, useEffect } from "react";
import { 
  User, 
  GraduationCap, 
  Linkedin, 
  Github, 
  Globe,
  Save,
  CheckCircle2,
  AlertCircle,
  Edit3,
  X,
  ShieldCheck,
  Plus,
  Trash2,
  BookOpen
} from "lucide-react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

export default function StudentProfile() {
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null);
  const [newSkill, setNewSkill] = useState("");

  const [formData, setFormData] = useState({
    displayName: "",
    rollNo: "",
    department: "",
    batch: "",
    academic: {
      cgpa: 0,
      arrears: 0,
      year: 1,
      skills: [] as string[],
      resumeUrl: ""
    },
    socials: {
      linkedin: "",
      github: "",
      portfolio: ""
    }
  });

  useEffect(() => {
    if (user) {
      setFormData({
        displayName: user.displayName || "",
        rollNo: user.rollNo || "",
        department: user.department || "",
        batch: user.batch || "",
        academic: {
          cgpa: user.academic?.cgpa || 0,
          arrears: user.academic?.arrears || 0,
          year: user.academic?.year || 1,
          skills: user.academic?.skills || [],
          resumeUrl: user.academic?.resumeUrl || ""
        },
        socials: {
          linkedin: user.socials?.linkedin || "",
          github: user.socials?.github || "",
          portfolio: user.socials?.portfolio || ""
        }
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setMessage(null);

    try {
      await updateDoc(doc(db, "users", user.uid), {
        displayName: formData.displayName,
        rollNo: formData.rollNo,
        department: formData.department,
        batch: formData.batch,
        academic: formData.academic,
        socials: formData.socials,
        updatedAt: new Date()
      });
      setMessage({ type: "success", text: "Profile successfully updated and synchronized" });
      setTimeout(() => setIsEditing(false), 2000);
    } catch (err) {
      setMessage({ type: "error", text: "Failed to update profile. Please check credentials." });
    } finally {
      setIsSaving(false);
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.academic.skills.includes(newSkill.trim())) {
      setFormData(f => ({
        ...f,
        academic: {
          ...f.academic,
          skills: [...f.academic.skills, newSkill.trim()]
        }
      }));
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(f => ({
      ...f,
      academic: {
        ...f.academic,
        skills: f.academic.skills.filter(s => s !== skill)
      }
    }));
  };

  if (!user) return null;

  return (
    <div className="space-y-8 pb-16">
      {/* Header Panel */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-white p-8 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100 text-xs font-semibold">
            <User className="w-3.5 h-3.5" />
            <span>Profile Administration</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">My Profile</h1>
          <p className="text-slate-500 text-xs font-medium max-w-lg">
            Manage your personal academic details, view performance metrics, and configure portfolios for university placement coordination.
          </p>
        </div>
        
        <div className="flex gap-4 relative z-10 shrink-0">
          <button 
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all shadow-sm border",
              isEditing 
                ? "bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100/70" 
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            )}
          >
            {isEditing ? (
              <>Cancel Editing <X className="w-4 h-4" /></>
            ) : (
              <>Edit Profile <Edit3 className="w-4 h-4" /></>
            )}
          </button>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="bento-grid">
        {/* Main Identity Information */}
        <div className="col-span-12 lg:col-span-8 bento-item p-8 space-y-8">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100"><User className="w-4 h-4 text-[#0a3a91]" /></div>
            <h3 className="text-sm font-bold text-slate-800">Personal Information</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
              <input 
                readOnly={!isEditing}
                value={formData.displayName}
                onChange={(e) => setFormData(f => ({ ...f, displayName: e.target.value }))}
                className={cn(
                  "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none transition-all",
                  !isEditing ? "opacity-60 cursor-not-allowed" : "focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                )}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registration Number</label>
              <input 
                readOnly={!isEditing}
                value={formData.rollNo}
                onChange={(e) => setFormData(f => ({ ...f, rollNo: e.target.value }))}
                className={cn(
                  "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none transition-all",
                  !isEditing ? "opacity-60 cursor-not-allowed" : "focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                )}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Department Wing</label>
              <select 
                disabled={!isEditing}
                value={formData.department}
                onChange={(e) => setFormData(f => ({ ...f, department: e.target.value }))}
                className={cn(
                  "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none transition-all appearance-none",
                  !isEditing ? "opacity-60 cursor-not-allowed" : "focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                )}
              >
                <option value="">Select Wing</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics & Communication">Electronics & Communication</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Academic Batch</label>
              <input 
                readOnly={!isEditing}
                value={formData.batch}
                placeholder="e.g. 2021-2025"
                onChange={(e) => setFormData(f => ({ ...f, batch: e.target.value }))}
                className={cn(
                  "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none transition-all",
                  !isEditing ? "opacity-60 cursor-not-allowed" : "focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                )}
              />
            </div>
          </div>
        </div>

        {/* Performance Sidebar Info */}
        <div className="col-span-12 lg:col-span-4 bento-item p-8 space-y-6 flex flex-col justify-between">
           <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center border border-indigo-100"><GraduationCap className="w-4 h-4 text-indigo-600" /></div>
              <h3 className="text-sm font-bold text-slate-800">Academic Standing</h3>
           </div>

           <div className="space-y-4">
              <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Year of Study</label>
                 <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700">
                    Year 0{formData.academic.year} Undergraduate
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">CGPA Baseline</label>
                    <input 
                      readOnly={!isEditing}
                      type="number" step="0.01" max="10" min="0"
                      value={formData.academic.cgpa}
                      onChange={(e) => setFormData(f => ({ ...f, academic: { ...f.academic, cgpa: parseFloat(e.target.value) } }))}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-xl font-bold outline-none focus:border-blue-500 focus:bg-white transition-all text-blue-600"
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Backlogs</label>
                    <input 
                      readOnly={!isEditing}
                      type="number" min="0"
                      value={formData.academic.arrears}
                      onChange={(e) => setFormData(f => ({ ...f, academic: { ...f.academic, arrears: parseInt(e.target.value) } }))}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-xl font-bold outline-none focus:border-blue-500 focus:bg-white transition-all text-rose-600"
                    />
                 </div>
              </div>
           </div>

           <div className="pt-4 border-t border-slate-50 text-[11px] text-slate-400 font-medium flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Verified with Student Registrar</span>
           </div>
        </div>

        {/* Professional Connectivity Section */}
        <div className="col-span-12 lg:col-span-12 bento-item p-8 space-y-8">
           <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center border border-emerald-100"><Globe className="w-4 h-4 text-emerald-600" /></div>
              <h3 className="text-sm font-bold text-slate-800">Professional Portfolios</h3>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: "LinkedIn URL", icon: Linkedin, field: "linkedin", color: "text-blue-600" },
                { label: "GitHub Profile", icon: Github, field: "github", color: "text-slate-800" },
                { label: "Personal Portfolio", icon: Globe, field: "portfolio", color: "text-emerald-600" },
              ].map((social, i) => (
                <div key={i} className="space-y-2 group">
                   <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{social.label}</label>
                      <social.icon className={cn("w-4 h-4 opacity-40 group-focus-within:opacity-100 transition-opacity", social.color)} />
                   </div>
                   <input 
                     readOnly={!isEditing}
                     value={(formData.socials as any)[social.field]}
                     onChange={(e) => setFormData(f => ({ ...f, socials: { ...f.socials, [social.field]: e.target.value } }))}
                     className={cn(
                       "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold outline-none transition-all",
                       !isEditing ? "opacity-60 cursor-not-allowed" : "focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                     )}
                     placeholder={`Provide ${social.label}`}
                   />
                </div>
              ))}
           </div>
        </div>

        {/* Skill Matrix Section */}
        <div className="col-span-12 lg:col-span-8 bento-item p-8 space-y-8">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center border border-amber-100"><BookOpen className="w-4 h-4 text-amber-600" /></div>
              <h3 className="text-sm font-bold text-slate-800">Technical Skills Portfolio</h3>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap gap-2.5 min-h-[60px] p-4 bg-slate-50 rounded-lg border border-slate-100">
                <AnimatePresence mode="popLayout">
                  {formData.academic.skills.map((skill) => (
                    <motion.div
                      key={skill}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-600 shadow-sm transition-all hover:border-blue-500/40 group"
                    >
                      <span>{skill}</span>
                      {isEditing && (
                        <button 
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="hover:text-rose-500 text-slate-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
                {formData.academic.skills.length === 0 && (
                  <p className="text-xs text-slate-400 font-semibold italic flex items-center">No skills registered yet.</p>
                )}
              </div>

              {isEditing && (
                <div className="flex gap-3 p-1.5 bg-slate-50 rounded-lg border border-slate-200 max-w-md">
                  <input 
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    className="flex-1 px-4 py-2 bg-transparent text-xs font-semibold outline-none"
                    placeholder="Enter skill name..."
                  />
                  <button 
                    type="button"
                    onClick={addSkill}
                    className="px-4 py-2 bg-[#0a3a91] hover:bg-[#082e75] text-white rounded-md font-bold text-xs uppercase tracking-wide transition-colors shadow-sm"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
        </div>

        {/* Sync Status Sidebar */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
           <AnimatePresence>
            {isEditing && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bento-item p-8 bg-[#0a3a91] text-white flex flex-col justify-between min-h-[200px]"
              >
                 <div className="space-y-2">
                    <h4 className="text-lg font-bold tracking-tight">Save Profile Changes</h4>
                    <p className="text-xs text-blue-200">Commit changes permanently to the university database system.</p>
                 </div>
                 <button 
                   type="submit"
                   disabled={isSaving}
                   className="w-full mt-4 py-3 bg-white text-[#0a3a91] rounded-lg font-bold uppercase tracking-wider text-xs hover:bg-blue-50 transition-colors flex items-center justify-center gap-3 shadow-md"
                 >
                   {isSaving ? <span className="animate-spin">⏳</span> : <Save className="w-4 h-4" />}
                   {isSaving ? "Saving details..." : "Commit changes"}
                 </button>
              </motion.div>
            )}
           </AnimatePresence>

           {message && (
             <motion.div 
               initial={{ opacity: 0, y: 4 }}
               animate={{ opacity: 1, y: 0 }}
               className={cn(
                 "bento-item p-6 flex items-center gap-4",
                 message.type === 'success' ? "bg-emerald-50 border-emerald-100" : "bg-rose-50 border-rose-100"
               )}
             >
               <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center border", 
                 message.type === 'success' ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-rose-100 text-rose-700 border-rose-200"
               )}>
                 {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
               </div>
               <div>
                  <p className="text-xs font-semibold text-slate-400 mb-0.5">Database Notification</p>
                  <p className={cn("text-sm font-bold", 
                    message.type === 'success' ? "text-emerald-700" : "text-rose-700"
                  )}>{message.text}</p>
               </div>
             </motion.div>
           )}

           {!isEditing && !message && (
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="bento-item p-8 flex flex-col justify-between min-h-[200px] border-2 border-dashed border-slate-200 opacity-60 bg-white"
             >
                <div className="space-y-4">
                   <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-200"><ShieldCheck className="w-5 h-5 text-slate-400" /></div>
                   <p className="text-xs font-semibold text-slate-500 leading-relaxed">
                     Your profile records are securely synchronized. To modify any of the fields above, initiate the profile edit protocol using the command in the header.
                   </p>
                </div>
             </motion.div>
           )}
        </div>
      </form>
    </div>
  );
}
