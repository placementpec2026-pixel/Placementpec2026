import React, { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { 
  UploadCloud, 
  CheckCircle2, 
  X, 
  AlertCircle, 
  Search,
  Sparkles,
  BarChart2,
  FileCheck,
  TrendingUp,
  ChevronRight,
  Trophy,
  Medal,
  Briefcase,
  GraduationCap,
  Copy,
  Check,
  FileText,
  AlertTriangle,
  ListChecks,
  MessageSquare,
  Star,
  ArrowUpRight,
  Plus,
  HelpCircle,
  Calendar,
  Layers,
  Settings,
  Info,
  Clock,
  Layout,
  Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";

// Template presets for easy testing and optimization
const ROLE_PRESETS = [
  {
    role: "Frontend Engineer",
    company: "Google",
    description: "We are looking for a Frontend Engineer with strong JavaScript/TypeScript skills, React experience, CSS/Tailwind, and performance optimization expertise. Experience with responsive web design, accessibility (a11y), and state management libraries is highly desirable. You will work on user-facing features and build responsive, fast-loading, highly-accessible components."
  },
  {
    role: "Software SDE",
    company: "Amazon",
    description: "Looking for a Software Development Engineer with experience in Java, Python, or C++, solid understanding of data structures and algorithms, system design principles, and cloud architectures (AWS/GCP). Responsibilities include designing scalable distributed backend systems, writing secure and clean code, and collaborating with cross-functional teams."
  },
  {
    role: "Data Scientist",
    company: "Meta",
    description: "Seeking a Data Scientist with strong Python, SQL, and machine learning skills (TensorFlow/PyTorch). Experience with statistical analysis, A/B testing, data visualization (D3/Matplotlib), and large-scale data processing engines (Spark/Hadoop) is preferred. You will translate complex product questions into statistical tests and predictive models."
  },
  {
    role: "Product Manager",
    company: "Microsoft",
    description: "Looking for a Product Manager to lead cloud product strategies. Strong background in market analysis, UX design, product roadmaps, and agile methodologies. Must possess excellent communication skills to coordinate between engineering, marketing, and executive leadership to launch high-impact features."
  }
];

export default function ResumeAI() {
  const { user } = useAuth();
  
  // Input states
  const [studentName, setStudentName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [file, setFile] = useState<File | null>(null);

  // App state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [activeTab, setActiveTab] = useState<"overview" | "skills" | "review" | "materials" | "interview" | "roadmap">("overview");
  const [checkedActions, setCheckedActions] = useState<{ [key: string]: boolean }>({});

  // Initialize student name from logged in user profile
  useEffect(() => {
    if (user) {
      setStudentName(user.displayName || "");
    }
  }, [user]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const uploadedFile = acceptedFiles[0];
    if (uploadedFile?.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      return;
    }
    setFile(uploadedFile);
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    multiple: false
  });

  const handleApplyPreset = (preset: typeof ROLE_PRESETS[0]) => {
    setJobRole(preset.role);
    setCompanyName(preset.company);
    setJobDescription(preset.description);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const toggleAction = (actionText: string) => {
    setCheckedActions(prev => ({ ...prev, [actionText]: !prev[actionText] }));
  };

  const analyzeResume = async () => {
    setError(null);
    let finalResumeText = resumeText;

    if (inputMode === "upload") {
      if (!file) {
        setError("Please upload a resume PDF first, or switch to paste text mode.");
        return;
      }
      setIsAnalyzing(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        
        const res = await fetch("/api/parse-pdf", {
          method: "POST",
          body: formData,
        });
        
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.details || "Failed to parse PDF");
        }
        const { text } = await res.json();
        finalResumeText = text;
        setResumeText(text); // Save it to state too
      } catch (err: any) {
        console.error(err);
        setError("PDF parsing failed. Try copying the text of your resume and using the 'Paste Text' tab.");
        setIsAnalyzing(false);
        return;
      }
    } else {
      if (!resumeText.trim()) {
        setError("Please paste your resume text to begin.");
        return;
      }
      setIsAnalyzing(true);
    }

    try {
      const analysisRes = await fetch("/api/gemini/analyze-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: finalResumeText,
          jobDescription,
          studentName,
          companyName,
          jobRole
        })
      });

      if (!analysisRes.ok) {
        throw new Error("Server-side optimization failed");
      }

      const data = await analysisRes.json();
      const result = JSON.parse(data.text || "{}");
      setAnalysis(result);
      setActiveTab("overview");
      // Reset checklists
      setCheckedActions({});
    } catch (err) {
      console.error(err);
      setError("AI assessment failed. Please ensure the inputs are valid and try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Helper colors for scores
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-600 border-emerald-500 bg-emerald-50";
    if (score >= 75) return "text-blue-600 border-blue-500 bg-blue-50";
    if (score >= 60) return "text-amber-600 border-amber-500 bg-amber-50";
    return "text-rose-600 border-rose-500 bg-rose-50";
  };

  const getScoreStroke = (score: number) => {
    if (score >= 90) return "stroke-emerald-500";
    if (score >= 75) return "stroke-blue-500";
    if (score >= 60) return "stroke-amber-500";
    return "stroke-rose-500";
  };

  const getGradeColor = (grade: string) => {
    switch (grade?.toUpperCase()) {
      case "A+":
      case "A":
        return "text-emerald-700 bg-emerald-50 border-emerald-200";
      case "B":
        return "text-blue-700 bg-blue-50 border-blue-200";
      case "C":
        return "text-amber-700 bg-amber-50 border-amber-200";
      default:
        return "text-rose-700 bg-rose-50 border-rose-200";
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Placement Preparation Suite</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800">Resume AI Optimizer</h1>
          <p className="text-slate-500 text-xs font-medium">Evaluate against industry parameters, fix critical keyword gaps, and review STAR format accomplishments instantly.</p>
        </div>
        
        {analysis && (
          <button 
            onClick={() => {
              setAnalysis(null);
              setFile(null);
              setResumeText("");
            }}
            className="text-xs font-bold uppercase tracking-wider text-rose-600 hover:text-rose-700 flex items-center gap-1.5 px-4 py-2 border border-rose-200 bg-rose-50 rounded-lg transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
            <span>Restart Analysis</span>
          </button>
        )}
      </div>

      {!analysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Inputs Section */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Settings className="w-4 h-4 text-slate-500" />
              Configuration Parameters
            </h2>

            {/* Target Job Role and Company */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Candidate Name</label>
                <input 
                  type="text" 
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors text-sm font-medium text-slate-700"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Target Company</label>
                <input 
                  type="text" 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Google, Amazon, Zoho"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors text-sm font-medium text-slate-700"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Target Job Role</label>
              <input 
                type="text" 
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                placeholder="e.g. Software Engineer, Frontend Architect"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors text-sm font-medium text-slate-700"
              />
            </div>

            {/* Preset Buttons */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick Templates</span>
              <div className="flex flex-wrap gap-2">
                {ROLE_PRESETS.map((preset, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="px-3 py-1.5 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{preset.role} ({preset.company})</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Job Description Textarea */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Target Job Description</label>
              <textarea 
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target job description here to optimize your resume score against requirements..."
                className="w-full h-32 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors text-sm font-medium text-slate-700 shadow-inner resize-none"
              />
            </div>

            {/* Resume Input Mode Toggle */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Your Resume Source</label>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setInputMode("upload")}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
                    inputMode === "upload" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  Upload PDF
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("paste")}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
                    inputMode === "paste" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  Paste Text
                </button>
              </div>

              {inputMode === "upload" ? (
                <div 
                  {...getRootProps()}
                  className={cn(
                    "h-48 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 transition-all cursor-pointer",
                    isDragActive ? "border-indigo-500 bg-indigo-50/50" : "border-slate-300 bg-slate-50 hover:bg-slate-100/50",
                    file && "border-solid border-emerald-300 bg-emerald-50/10"
                  )}
                >
                  <input {...getInputProps()} />
                  {file ? (
                    <div className="text-center space-y-3">
                      <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center justify-center mx-auto">
                        <FileCheck className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm truncate max-w-[240px] mx-auto">
                          {file.name}
                        </p>
                        <p className="text-slate-400 text-xs mt-0.5">{(file.size / 1024).toFixed(1)} KB • PDF Document</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <div className="w-10 h-10 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center mx-auto">
                        <UploadCloud className="w-5 h-5 text-slate-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700">Drag & drop your resume PDF</p>
                        <p className="text-slate-400 text-[10px] mt-1">Accepts standard digital PDF layout files</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <textarea 
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your full resume text (contact info, summary, experience, projects, education) here..."
                  className="w-full h-48 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors text-sm font-medium text-slate-700 shadow-inner resize-none"
                />
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p className="text-xs font-semibold">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={analyzeResume}
              disabled={isAnalyzing}
              className={cn(
                "w-full py-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm",
                isAnalyzing 
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                  : "bg-[#0a3a91] hover:bg-[#082e75] text-white"
              )}
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-400 border-t-indigo-600 rounded-full animate-spin" />
                  <span>Processing & Evaluating with AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Execute Comprehensive ATS Audit</span>
                </>
              )}
            </button>
          </div>

          {/* Guidelines Sidebar */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                <Info className="w-4 h-4" />
                How the Optimizer Works
              </h3>
              <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                <p>Our audit is modelled after industry-leading applicant tracking filters. We evaluate across five dimensions:</p>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <span className="text-indigo-400 font-bold">1.</span>
                    <p><strong>Keyword Density & Alignment:</strong> Matches mandatory skills against the target job requirements.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-indigo-400 font-bold">2.</span>
                    <p><strong>STAR Metric Framing:</strong> Checks if work bullet points contain tangible metrics and outcomes.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-indigo-400 font-bold">3.</span>
                    <p><strong>Structural Quality:</strong> Analyzes section headers and date formatting consistency.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-indigo-400 font-bold">4.</span>
                    <p><strong>ATS Compatibility:</strong> Verifies font layout, sizing, and contact information placement.</p>
                  </div>
                </div>
                <p className="pt-2 border-t border-slate-800 text-slate-400 italic">
                  Select a quick template preset to immediately see the deep-dive recommendations and structured actions.
                </p>
              </div>
            </div>

            {/* Feature preview panel */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Analysis Features Included</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { title: "ATS Scorecard", desc: "Grade, percentage, and category metrics." },
                  { title: "Skills Gap Match", desc: "Strong, missing, and extra parameters." },
                  { title: "STAR Bullet Fixer", desc: "Before vs after with metrics." },
                  { title: "Personal Letter", desc: "Generative tailored cover letter." },
                  { title: "Mock Interview Coach", desc: "Behavioral and tech oral prompts." },
                  { title: "Action Roadmaps", desc: "Staged timelines & checklists." }
                ].map((f, i) => (
                  <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <h4 className="text-xs font-bold text-slate-800">{f.title}</h4>
                    <p className="text-[10px] text-slate-500 leading-snug">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Results View */
        <div className="space-y-6">
          {/* Navigation Tabs */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 overflow-x-auto gap-1">
            {[
              { id: "overview", label: "📊 Dashboard Overview" },
              { id: "skills", label: "🎯 Keywords & Skills" },
              { id: "review", label: "📝 Section-by-Section" },
              { id: "materials", label: "🚀 Optimized Materials" },
              { id: "interview", label: "💬 Interview Coach" },
              { id: "roadmap", label: "📋 Action Roadmap" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2",
                  activeTab === tab.id 
                    ? "bg-white text-indigo-700 shadow-sm border border-slate-200/50" 
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                )}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Score section and Visual Summary */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Circle Scorecard */}
                  <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                      <BarChart2 className="w-24 h-24 text-slate-900" />
                    </div>
                    
                    <div className="relative w-36 h-36 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="72" cy="72" r="64" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                        <motion.circle 
                          cx="72" cy="72" r="64" stroke="currentColor" strokeWidth="8" fill="transparent" 
                          strokeDasharray={402}
                          initial={{ strokeDashoffset: 402 }}
                          animate={{ strokeDashoffset: 402 - (402 * (analysis.ats_score?.overall || 0)) / 100 }}
                          className={getScoreStroke(analysis.ats_score?.overall || 0)} 
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-4xl font-black text-slate-800">{analysis.ats_score?.overall || 0}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">ATS Index</span>
                      </div>
                    </div>

                    <div className="mt-5 space-y-1">
                      <h3 className="text-base font-extrabold text-slate-800">Industry Placement Grade</h3>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium">Verified against Google/Meta hiring filters.</p>
                      <div className="inline-block mt-3 px-4 py-1.5 rounded-full font-black text-lg border shadow-sm tracking-wider uppercase animate-pulse">
                        <span className={cn("px-3 py-1 rounded-full text-sm font-extrabold", getGradeColor(analysis.summary_visual?.grade || "B"))}>
                          Grade: {analysis.summary_visual?.grade || "B"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Rating parameters */}
                  <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Evaluation Breakdown</h3>
                      <h2 className="text-lg font-black text-slate-800">{analysis.summary_visual?.one_liner || "Resume Audit Report"}</h2>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">{analysis.overall_feedback?.summary}</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4 border-t border-slate-100">
                      {[
                        { label: "Keyword Match", score: analysis.ats_score?.keyword_match },
                        { label: "Skills Match", score: analysis.ats_score?.skills_match },
                        { label: "Experience Match", score: analysis.ats_score?.experience_match },
                        { label: "Education Match", score: analysis.ats_score?.education_match },
                        { label: "Formatting Score", score: analysis.ats_score?.formatting_score }
                      ].map((item, i) => (
                        <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-center">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block truncate">{item.label}</span>
                          <span className={cn("text-base font-extrabold inline-block px-2 py-0.5 rounded-md border", getScoreColor(item.score || 0))}>
                            {item.score || 0}%
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 border-t border-slate-100 text-xs font-medium">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Audit Status:</span>
                        <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase border", getGradeColor(analysis.summary_visual?.grade || "B"))}>
                          {analysis.ats_score?.status}
                        </span>
                      </div>
                      <p className="text-slate-500 italic font-semibold">"{analysis.ats_score?.status_message}"</p>
                    </div>
                  </div>
                </div>

                {/* Strengths & Weaknesses Columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <div className="bg-emerald-50/20 border border-emerald-100 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Identified Strengths
                    </h3>
                    <div className="space-y-3">
                      {analysis.overall_feedback?.strengths?.map((str: string, i: number) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                          <p className="text-xs text-slate-700 font-medium leading-relaxed">{str}</p>
                        </div>
                      )) || <p className="text-xs text-slate-400">None declared.</p>}
                    </div>
                  </div>

                  {/* Weaknesses */}
                  <div className="bg-rose-50/20 border border-rose-100 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      Identified Vulnerabilities
                    </h3>
                    <div className="space-y-3">
                      {analysis.overall_feedback?.weaknesses?.map((weak: string, i: number) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                          <p className="text-xs text-slate-700 font-medium leading-relaxed">{weak}</p>
                        </div>
                      )) || <p className="text-xs text-slate-400">None declared.</p>}
                    </div>
                  </div>
                </div>

                {/* Important Priority Suggestions */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">High Priority Adjustments</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {analysis.improvement_suggestions?.slice(0, 3).map((item: any, i: number) => (
                      <div key={i} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "px-2 py-0.5 rounded text-[9px] font-bold uppercase border",
                              item.priority === "Critical" || item.priority === "High" ? "bg-rose-50 border-rose-100 text-rose-700" : "bg-amber-50 border-amber-100 text-amber-700"
                            )}>
                              {item.priority} Priority
                            </span>
                            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">{item.category}</span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-800">{item.suggestion}</h4>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed"><strong className="text-slate-600">Action:</strong> {item.example}</p>
                        </div>
                        <span className="px-2 py-0.5 bg-blue-50 border border-blue-100 rounded text-[9px] font-bold uppercase tracking-wider text-blue-700 shrink-0">
                          Impact: {item.impact}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "skills" && (
              <motion.div
                key="skills"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Found and Missing Keywords */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Found Keywords */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        Matched Keywords
                      </h3>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">Keywords matching job description requirements:</p>
                      <div className="flex flex-wrap gap-2">
                        {analysis.keywords_analysis?.found?.map((word: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded border border-emerald-100 uppercase tracking-wide">
                            {word}
                          </span>
                        )) || <span className="text-xs text-slate-400">None detected.</span>}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-slate-100 text-xs font-bold text-slate-400 flex justify-between items-center mt-4">
                      <span>Total Matched</span>
                      <span className="text-emerald-600 font-black">{analysis.keywords_analysis?.found?.length || 0}</span>
                    </div>
                  </div>

                  {/* Missing Keywords */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                        <AlertTriangle className="w-4 h-4 text-rose-500" />
                        Missing Keywords
                      </h3>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">Add these to align with the ATS search criteria:</p>
                      <div className="flex flex-wrap gap-2">
                        {analysis.keywords_analysis?.missing?.map((word: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-rose-50 text-rose-700 text-[10px] font-bold rounded border border-rose-100 uppercase tracking-wide">
                            {word}
                          </span>
                        )) || <span className="text-xs text-slate-400">No missing keywords!</span>}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-slate-100 text-xs font-bold text-slate-400 flex justify-between items-center mt-4">
                      <span>Total Missing</span>
                      <span className="text-rose-600 font-black">{analysis.keywords_analysis?.missing?.length || 0}</span>
                    </div>
                  </div>

                  {/* Critical Missing Keywords */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                        <AlertCircle className="w-4 h-4 text-amber-500" />
                        Critical Gaps
                      </h3>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">Highly prioritized keywords missing from your stack:</p>
                      <div className="flex flex-wrap gap-2">
                        {analysis.keywords_analysis?.critical_missing?.map((word: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-amber-50 text-amber-700 text-[10px] font-bold rounded border border-amber-100 uppercase tracking-wide animate-pulse">
                            {word}
                          </span>
                        )) || <span className="text-xs text-slate-400">None! You are well-positioned.</span>}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-slate-100 text-xs font-bold text-slate-400 flex justify-between items-center mt-4">
                      <span>Density Score</span>
                      <span className="text-amber-600 font-black">{analysis.keywords_analysis?.keyword_density_score || 0}/100</span>
                    </div>
                  </div>
                </div>

                {/* Skill Gap Matrix */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Skill Gap Matrix</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 bg-emerald-50/10 border border-emerald-100 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Strong Alignments</h4>
                      <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Skills present on your resume that directly align with the job description.</p>
                      <ul className="space-y-1.5 pt-2">
                        {analysis.skills_analysis?.skill_gap_analysis?.strong_match?.map((skill: string, idx: number) => (
                          <li key={idx} className="text-xs text-slate-600 font-medium flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {skill}
                          </li>
                        )) || <li className="text-xs text-slate-400">None matches.</li>}
                      </ul>
                    </div>

                    <div className="p-4 bg-rose-50/10 border border-rose-100 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider">Unfulfilled Prerequisites</h4>
                      <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Job requisites not matched in your resume text.</p>
                      <ul className="space-y-1.5 pt-2">
                        {analysis.skills_analysis?.skill_gap_analysis?.missing_skills?.map((skill: string, idx: number) => (
                          <li key={idx} className="text-xs text-slate-600 font-medium flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            {skill}
                          </li>
                        )) || <li className="text-xs text-slate-400">No unfulfilled parameters.</li>}
                      </ul>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Superfluous Skills</h4>
                      <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Extra skills on your resume that do not align with this specific target role.</p>
                      <ul className="space-y-1.5 pt-2">
                        {analysis.skills_analysis?.skill_gap_analysis?.extra_skills?.map((skill: string, idx: number) => (
                          <li key={idx} className="text-xs text-slate-600 font-medium flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            {skill}
                          </li>
                        )) || <li className="text-xs text-slate-400">None detected.</li>}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Structured Skill Improvement Plan */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-indigo-500" />
                    Recommended Skill Acquisition Roadmap
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-semibold">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[10px] uppercase tracking-wider">
                          <th className="px-4 py-3">Missing Skill</th>
                          <th className="px-4 py-3">Recommended Actions & Resources</th>
                          <th className="px-4 py-3">Priority</th>
                          <th className="px-4 py-3">Estimated Timeline</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-600">
                        {analysis.skills_analysis?.skill_gap_analysis?.improvement_plan?.map((item: any, i: number) => (
                          <tr key={i} className="hover:bg-slate-50/50">
                            <td className="px-4 py-3 text-slate-800 font-bold truncate max-w-[150px]">{item.skill}</td>
                            <td className="px-4 py-3 leading-relaxed max-w-sm">{item.action}</td>
                            <td className="px-4 py-3">
                              <span className={cn(
                                "px-2 py-0.5 rounded text-[9px] uppercase font-bold border",
                                item.priority === "High" ? "bg-rose-50 border-rose-100 text-rose-700" :
                                item.priority === "Medium" ? "bg-amber-50 border-amber-100 text-amber-700" :
                                "bg-slate-50 border-slate-200 text-slate-500"
                              )}>
                                {item.priority}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-500">{item.timeline}</td>
                          </tr>
                        )) || (
                          <tr>
                            <td colSpan={4} className="text-center py-6 text-slate-400 italic">No missing skills required for acquisition. Your current stack is aligned!</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "review" && (
              <motion.div
                key="review"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Summary Section Assessment */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Section Audit</span>
                      <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-500" />
                        Professional Summary Section
                      </h3>
                    </div>
                    <div className="flex gap-2 shrink-0 text-xs font-bold">
                      <span className={cn("px-3 py-1 rounded border", getScoreColor(analysis.summary_analysis?.score || 0))}>
                        Section Score: {analysis.summary_analysis?.score || 0}/100
                      </span>
                      <span className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 rounded">
                        Quality: {analysis.summary_analysis?.quality}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed font-medium">{analysis.summary_analysis?.feedback}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-emerald-50/20 border border-emerald-100 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Strengths</h4>
                      <ul className="space-y-1.5 text-xs text-slate-600 font-medium">
                        {analysis.summary_analysis?.strengths?.map((item: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-emerald-500 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-rose-50/20 border border-rose-100 rounded-xl space-y-2">
                      <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider">Weaknesses</h4>
                      <ul className="space-y-1.5 text-xs text-slate-600 font-medium">
                        {analysis.summary_analysis?.weaknesses?.map((item: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-rose-500 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Rewrite summary box */}
                  <div className="p-4 bg-indigo-50/30 border border-indigo-100 rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-500" />
                        Optimized Generative Rewrite (Highly Recommended)
                      </h4>
                      <button
                        onClick={() => handleCopy("summaryRewrite", analysis.summary_analysis?.suggested_improvement)}
                        className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 text-[10px] font-bold rounded flex items-center gap-1 transition-all"
                      >
                        {copiedStates["summaryRewrite"] ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Rewrite</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 font-semibold leading-relaxed p-3 bg-white/80 border border-slate-100 rounded-lg italic">
                      "{analysis.summary_analysis?.suggested_improvement}"
                    </p>
                  </div>
                </div>

                {/* Professional Experience Section & Bullet Point Optimizer */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Section Audit</span>
                      <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-indigo-500" />
                        Work Experience Bullet Point Optimizer
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0 text-xs font-bold">
                      <span className={cn("px-3 py-1 rounded border", getScoreColor(analysis.experience_analysis?.score || 0))}>
                        Section Score: {analysis.experience_analysis?.score || 0}/100
                      </span>
                      <span className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 rounded">
                        STAR Format: {analysis.experience_analysis?.star_format_used ? "Detected" : "Missing / Weak"}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed font-medium">{analysis.experience_analysis?.feedback}</p>

                  {/* Bullet points comparisons */}
                  <div className="space-y-4 pt-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Suggested Bullet Point Upgrades (Original vs. Optimized)</h4>
                    {analysis.experience_analysis?.suggested_improvements?.map((item: any, i: number) => (
                      <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner">
                        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                          {/* Original */}
                          <div className="p-4 space-y-2">
                            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Before (Weak Accomplishment Formulation)</span>
                            <p className="text-xs text-slate-500 leading-relaxed font-medium line-through">{item.original}</p>
                          </div>
                          {/* Improved */}
                          <div className="p-4 bg-emerald-50/10 space-y-2">
                            <div className="flex justify-between items-center gap-2">
                              <span className="text-[9px] font-extrabold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5" />
                                After (Strong STAR Formatting with Metrics)
                              </span>
                              <button
                                onClick={() => handleCopy(`bulletImprovement_${i}`, item.improved)}
                                className="px-2 py-0.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 text-[9px] font-bold rounded flex items-center gap-1"
                              >
                                {copiedStates[`bulletImprovement_${i}`] ? (
                                  <Check className="w-3 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3" />
                                )}
                              </button>
                            </div>
                            <p className="text-xs text-slate-700 font-bold leading-relaxed">{item.improved}</p>
                            <p className="text-[10px] text-indigo-600 font-semibold italic mt-1">💡 {item.reason}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* STAR Method Example Cases */}
                  <div className="pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Structured STAR Framing Reference (Situation-Task-Action-Result)</h4>
                    {analysis.experience_analysis?.star_examples?.map((ex: any, idx: number) => (
                      <div key={idx} className="p-4 bg-indigo-50/20 border border-indigo-100 rounded-xl space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-semibold">
                          <div className="p-2.5 bg-white border border-slate-100 rounded-lg">
                            <span className="text-[8px] font-black text-indigo-600 uppercase tracking-wider block mb-1">Situation</span>
                            <p className="text-slate-600 leading-relaxed font-medium">{ex.situation}</p>
                          </div>
                          <div className="p-2.5 bg-white border border-slate-100 rounded-lg">
                            <span className="text-[8px] font-black text-indigo-600 uppercase tracking-wider block mb-1">Task</span>
                            <p className="text-slate-600 leading-relaxed font-medium">{ex.task}</p>
                          </div>
                          <div className="p-2.5 bg-white border border-slate-100 rounded-lg">
                            <span className="text-[8px] font-black text-indigo-600 uppercase tracking-wider block mb-1">Action</span>
                            <p className="text-slate-700 font-bold leading-relaxed">{ex.action}</p>
                          </div>
                          <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg">
                            <span className="text-[8px] font-black text-emerald-700 uppercase tracking-wider block mb-1">Result (Metrics)</span>
                            <p className="text-emerald-800 font-black leading-relaxed">{ex.result}</p>
                          </div>
                        </div>
                      </div>
                    )) || <p className="text-xs text-slate-400">No examples found.</p>}
                  </div>
                </div>

                {/* Education and Formatting Analysis */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Education Audit */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-indigo-500" />
                        Education Section Audit
                      </h3>
                      <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase border", getScoreColor(analysis.education_analysis?.score || 0))}>
                        Score: {analysis.education_analysis?.score || 0}%
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed font-medium">{analysis.education_analysis?.feedback}</p>

                    <div className="space-y-2 pt-2">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Adjustment Suggestions</h4>
                      <div className="space-y-2">
                        {analysis.education_analysis?.suggestions?.map((item: string, i: number) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-slate-600 font-medium leading-relaxed">
                            <span className="text-indigo-500 font-bold mt-0.5 shrink-0">•</span>
                            <p>{item}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Formatting & ATS Layout Consistency */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                        <Layout className="w-5 h-5 text-indigo-500" />
                        ATS Compatibility Checklist
                      </h3>
                      <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase border", getScoreColor(analysis.formatting_analysis?.score || 0))}>
                        Audit: {analysis.formatting_analysis?.score || 0}%
                      </span>
                    </div>

                    <div className="space-y-3 text-xs font-semibold">
                      {[
                        { 
                          label: "File Format Capability", 
                          compat: analysis.formatting_analysis?.ats_compatibility?.file_format?.compatible, 
                          msg: analysis.formatting_analysis?.ats_compatibility?.file_format?.message 
                        },
                        { 
                          label: "Optimal Resume Length", 
                          compat: analysis.formatting_analysis?.ats_compatibility?.resume_length?.optimal, 
                          msg: analysis.formatting_analysis?.ats_compatibility?.resume_length?.message 
                        },
                        { 
                          label: "Contact Information Presence", 
                          compat: analysis.formatting_analysis?.ats_compatibility?.contact_info?.complete, 
                          msg: analysis.formatting_analysis?.ats_compatibility?.contact_info?.message 
                        },
                        { 
                          label: "Date Format Consistency", 
                          compat: analysis.formatting_analysis?.ats_compatibility?.dates?.consistent, 
                          msg: analysis.formatting_analysis?.ats_compatibility?.dates?.message 
                        },
                      ].map((chk, i) => (
                        <div key={i} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-700 text-xs font-bold">{chk.label}</span>
                            {chk.compat ? (
                              <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[8px] font-black uppercase rounded border border-emerald-100">Pass</span>
                            ) : (
                              <span className="px-1.5 py-0.5 bg-rose-50 text-rose-700 text-[8px] font-black uppercase rounded border border-rose-100">Fail</span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{chk.msg}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "materials" && (
              <motion.div
                key="materials"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                {/* PDF Resume Layout View */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Optimized Placement Resume Layout</h3>
                    <button
                      onClick={() => handleCopy("resumeCopy", JSON.stringify(analysis.improved_resume, null, 2))}
                      className="px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      {copiedStates["resumeCopy"] ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-500" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Full Schema</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Standard Document Card */}
                  <div className="bg-white border border-slate-300 rounded-xl shadow-md p-8 font-serif text-slate-800 space-y-6 text-xs max-h-[800px] overflow-y-auto">
                    {/* Header */}
                    <div className="text-center space-y-1">
                      <h2 className="text-xl font-bold tracking-tight text-slate-900 font-sans">{analysis.improved_resume?.personal_info?.name || studentName}</h2>
                      <div className="flex justify-center flex-wrap gap-2 text-[10px] text-slate-500 font-sans">
                        <span>{analysis.improved_resume?.personal_info?.email}</span>
                        <span>•</span>
                        <span>{analysis.improved_resume?.personal_info?.phone}</span>
                        <span>•</span>
                        <span>{analysis.improved_resume?.personal_info?.location}</span>
                      </div>
                      <div className="flex justify-center flex-wrap gap-2 text-[9px] text-slate-400 font-sans">
                        <span>{analysis.improved_resume?.personal_info?.linkedin}</span>
                        <span>•</span>
                        <span>{analysis.improved_resume?.personal_info?.github}</span>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="space-y-1.5">
                      <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-0.5 font-sans">Professional Summary</h3>
                      <p className="leading-relaxed text-slate-600 text-justify italic">
                        {analysis.improved_resume?.professional_summary}
                      </p>
                    </div>

                    {/* Technical Skills */}
                    <div className="space-y-1.5">
                      <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-0.5 font-sans">Technical Expertise</h3>
                      <div className="grid grid-cols-1 gap-1.5 font-sans text-[10px]">
                        <div className="flex gap-2">
                          <strong className="w-32 text-slate-700 shrink-0">Languages:</strong>
                          <span className="text-slate-600">{analysis.improved_resume?.technical_skills?.programming_languages?.join(", ")}</span>
                        </div>
                        <div className="flex gap-2">
                          <strong className="w-32 text-slate-700 shrink-0">Frameworks & Libraries:</strong>
                          <span className="text-slate-600">{analysis.improved_resume?.technical_skills?.frameworks?.join(", ")}</span>
                        </div>
                        <div className="flex gap-2">
                          <strong className="w-32 text-slate-700 shrink-0">Tools & Databases:</strong>
                          <span className="text-slate-600">{analysis.improved_resume?.technical_skills?.tools?.join(", ")}</span>
                        </div>
                        <div className="flex gap-2">
                          <strong className="w-32 text-slate-700 shrink-0">Cloud Platforms:</strong>
                          <span className="text-slate-600">{analysis.improved_resume?.technical_skills?.cloud_platforms?.join(", ")}</span>
                        </div>
                      </div>
                    </div>

                    {/* Professional Experience */}
                    <div className="space-y-3">
                      <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-0.5 font-sans">Professional Experience</h3>
                      {analysis.improved_resume?.professional_experience?.map((exp: any, idx: number) => (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex justify-between items-start font-sans">
                            <div>
                              <strong className="text-slate-900">{exp.role}</strong>
                              <span className="text-slate-500 font-medium"> @ {exp.company}</span>
                            </div>
                            <span className="text-[10px] text-slate-500 font-medium">{exp.duration}</span>
                          </div>
                          <ul className="space-y-1 list-disc pl-4 text-slate-600 leading-relaxed text-justify">
                            {exp.achievements?.map((ach: string, i: number) => (
                              <li key={i}>{ach}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {/* Projects */}
                    {analysis.improved_resume?.projects && (
                      <div className="space-y-3">
                        <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-0.5 font-sans">Academic Projects</h3>
                        {analysis.improved_resume?.projects?.map((proj: any, idx: number) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between items-center font-sans">
                              <strong className="text-slate-900">{proj.name}</strong>
                              <span className="text-[10px] text-indigo-600 font-semibold">{proj.link}</span>
                            </div>
                            <p className="text-slate-500 font-medium text-[10px] font-sans">Technologies: {proj.technologies?.join(", ")}</p>
                            <p className="leading-relaxed text-slate-600 text-justify mt-0.5">{proj.description}</p>
                            <ul className="space-y-0.5 list-disc pl-4 text-slate-600 mt-1 leading-relaxed text-justify">
                              {proj.achievements?.map((ach: string, i: number) => (
                                <li key={i}>{ach}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Education */}
                    <div className="space-y-3">
                      <h3 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-0.5 font-sans">Education</h3>
                      {analysis.improved_resume?.education?.map((edu: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-start font-sans leading-relaxed">
                          <div>
                            <strong className="text-slate-900">{edu.degree}</strong>
                            <div className="text-slate-500 font-medium">{edu.institution}</div>
                          </div>
                          <div className="text-right">
                            <span className="text-slate-500 font-medium text-[10px] block">{edu.graduation_year}</span>
                            <span className="text-indigo-600 font-bold block text-[10px]">GPA: {edu.cgpa}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Cover Letter View */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Tailored Cover Letter Prompt</h3>
                    <button
                      onClick={() => handleCopy("coverCopy", analysis.cover_letter?.content)}
                      className="px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      {copiedStates["coverCopy"] ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-500" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Letter</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl shadow-md p-6 space-y-6">
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                      <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Subject Line</span>
                      <p className="text-xs text-slate-800 font-extrabold">"{analysis.cover_letter?.subject_line}"</p>
                    </div>

                    <div className="space-y-4 text-xs font-semibold leading-relaxed text-slate-700 whitespace-pre-wrap p-4 border border-dashed border-slate-200 rounded-xl font-mono">
                      {analysis.cover_letter?.content}
                    </div>

                    <div className="flex flex-wrap gap-2 items-center justify-between pt-4 border-t border-slate-100">
                      <div className="flex gap-2">
                        {analysis.cover_letter?.key_points_highlighted?.map((pt: string, idx: number) => (
                          <span key={idx} className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 text-[9px] font-bold rounded uppercase">
                            {pt}
                          </span>
                        ))}
                      </div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Tone: {analysis.cover_letter?.tone}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "interview" && (
              <motion.div
                key="interview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Placement mock coach introductory panel */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="space-y-1 relative z-10 max-w-2xl">
                    <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4" />
                      Interactive Oral Simulation Prep
                    </h3>
                    <h2 className="text-base font-extrabold text-slate-800">Mock Recruitment Coach</h2>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                      Below are tailored oral prompts based on your resume achievements and missing keywords. Prepare responses before initiating the placement bot.
                    </p>
                  </div>
                </div>

                {/* Staged categories grids */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Behavioral Section */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center justify-between">
                      <span>Behavioral Assessment Rounds</span>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-indigo-50 text-indigo-700 border border-indigo-100 uppercase">HR / Cultural Fit</span>
                    </h3>
                    <div className="space-y-3">
                      {analysis.interview_questions?.behavioral?.map((item: any, i: number) => (
                        <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                          <p className="text-xs font-bold text-slate-800 leading-relaxed">Q: {item.question}</p>
                          <div className="pt-2 border-t border-slate-200/50 text-[10px] text-slate-500 space-y-1 font-medium">
                            <p><strong className="text-slate-600">Context:</strong> {item.context}</p>
                            <p><strong className="text-slate-600">Guidance:</strong> {item.star_guidance}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Technical Assessment */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center justify-between">
                      <span>Technical Architecture Rounds</span>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-rose-50 text-rose-700 border border-rose-100 uppercase">Coding / Logic</span>
                    </h3>
                    <div className="space-y-3">
                      {analysis.interview_questions?.technical?.map((item: any, i: number) => (
                        <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                          <p className="text-xs font-bold text-slate-800 leading-relaxed">Q: {item.question}</p>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-200/50 text-[9px] font-extrabold uppercase text-slate-400">
                            <span>Tested Skill: <strong className="text-slate-600">{item.skill_tested}</strong></span>
                            <span className={cn(
                              "px-1.5 py-0.5 rounded border",
                              item.difficulty === "Hard" ? "bg-rose-50 border-rose-100 text-rose-700" :
                              item.difficulty === "Medium" ? "bg-amber-50 border-amber-100 text-amber-700" :
                              "bg-emerald-50 border-emerald-100 text-emerald-700"
                            )}>
                              {item.difficulty}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* HR & Role Specific */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center justify-between">
                      <span>Role-Specific Scenarios</span>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase">Functional Fit</span>
                    </h3>
                    <div className="space-y-3">
                      {analysis.interview_questions?.role_specific?.map((item: any, i: number) => (
                        <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <p className="text-xs font-bold text-slate-800 leading-relaxed">Q: {item.question}</p>
                          <p className="text-[10px] text-slate-500 font-semibold"><strong className="text-slate-600">Scenario Context:</strong> {item.context}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Resume-Specific Deep Dive */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center justify-between">
                      <span>Resume Achievement Verification</span>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-amber-50 text-amber-700 border border-amber-100 uppercase">Reference Deep-dive</span>
                    </h3>
                    <div className="space-y-3">
                      {analysis.interview_questions?.resume_specific?.map((item: any, i: number) => (
                        <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <p className="text-xs font-bold text-slate-800 leading-relaxed">Q: {item.question}</p>
                          <p className="text-[10px] text-slate-500 font-semibold"><strong className="text-slate-600">Reference Entry:</strong> {item.reference}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Preparation tips and general info */}
                <div className="bg-indigo-50/20 border border-indigo-100 rounded-2xl p-6 shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="w-4.5 h-4.5 text-indigo-500" />
                    Essential Interview Prep Guidelines
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold leading-relaxed text-slate-600">
                    {analysis.interview_questions?.preparation_tips?.map((tip: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2 p-2.5 bg-white border border-slate-100 rounded-xl">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                        <p>{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "roadmap" && (
              <motion.div
                key="roadmap"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Immediate, Short, and Long term milestones */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Immediate Actions */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-rose-500" />
                        Immediate Updates
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-rose-50 border border-rose-100 text-rose-700">Today</span>
                    </h3>
                    <div className="space-y-3">
                      {analysis.action_plan?.immediate_actions?.map((item: any, i: number) => (
                        <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <div className="flex justify-between items-center text-[9px] font-extrabold uppercase text-slate-400">
                            <span>Time: <strong className="text-slate-600">{item.time_estimate}</strong></span>
                            <span className="text-rose-600">{item.priority}</span>
                          </div>
                          <p className="text-xs font-bold text-slate-700 leading-relaxed">{item.action}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Short Term */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-blue-500" />
                        Short-term Objectives
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-blue-50 border border-blue-100 text-blue-700">1-2 Days</span>
                    </h3>
                    <div className="space-y-3">
                      {analysis.action_plan?.short_term?.map((item: any, i: number) => (
                        <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Estimate: {item.time_estimate}</span>
                          <p className="text-xs font-bold text-slate-700 leading-relaxed">{item.action}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Long Term */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="flex items-center gap-1">
                        <Layers className="w-4 h-4 text-emerald-500" />
                        Long-term Objectives
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-emerald-50 border border-emerald-100 text-emerald-700">1 Week</span>
                    </h3>
                    <div className="space-y-3">
                      {analysis.action_plan?.long_term?.map((item: any, i: number) => (
                        <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Estimate: {item.time_estimate}</span>
                          <p className="text-xs font-bold text-slate-700 leading-relaxed">{item.action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Interactive checklist checklist */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                        <ListChecks className="w-5 h-5 text-indigo-500" />
                        Action Optimization Checklist
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">Click items to mark completed as you optimize your resume file.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {analysis.action_plan?.checklist?.map((actionText: string, idx: number) => {
                      const isChecked = !!checkedActions[actionText];
                      return (
                        <div
                          key={idx}
                          onClick={() => toggleAction(actionText)}
                          className={cn(
                            "p-3.5 border rounded-xl flex items-center gap-3 cursor-pointer transition-all hover:bg-slate-50 select-none",
                            isChecked ? "bg-emerald-50/20 border-emerald-200 text-slate-500" : "bg-white border-slate-200 text-slate-700 font-bold"
                          )}
                        >
                          <div className={cn(
                            "w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors",
                            isChecked ? "bg-emerald-500 border-emerald-600 text-white" : "border-slate-300"
                          )}>
                            {isChecked && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <span className={cn("text-xs leading-relaxed font-semibold", isChecked && "line-through")}>
                            {actionText}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
