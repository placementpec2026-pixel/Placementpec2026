import React, { useState, useRef, useEffect } from "react";
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  MessageSquare, 
  Play, 
  X,
  Sparkles,
  ChevronRight,
  BrainCircuit,
  Smile,
  ShieldCheck,
  Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

export default function InterviewBot() {
  const [isStarted, setIsStarted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [isAiJudging, setIsAiJudging] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [analysisPerQuestion, setAnalysisPerQuestion] = useState<{ q: string, f: string }[]>([]);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startInterview = async () => {
    setIsStarted(true);
    try {
      const res = await fetch("/api/gemini/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const data = await res.json();
      const qs = JSON.parse(data.text || "[]");
      setQuestions(qs);
    } catch (err) {
      console.error("Failed to generate questions:", err);
      setQuestions([
        "Tell me about a challenging software project you worked on and how you handled difficulties.",
        "How do you ensure code quality and handle code reviews with your peers?",
        "Describe a time when you had to learn a new technology quickly to solve a problem.",
        "How do you prioritize your tasks when working under tight deadlines?",
        "Explain a complex technical concept to someone with a non-technical background."
      ]);
    }
    startCamera();
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
      setIsCameraOn(true);
      setIsMicOn(true);
    } catch (err: any) {
      console.error("Camera error:", err);
      setCameraError(
        err.name === "NotAllowedError" || err.name === "PermissionDeniedError" || err.message?.includes("denied")
          ? "Camera/Microphone permissions were denied. Please grant permissions in your browser settings to enable video recording. You can still type your answers below!"
          : "We couldn't access your camera or microphone. Please make sure they are connected, or continue with the text-only interview simulator!"
      );
      setIsCameraOn(false);
      setIsMicOn(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOn(false);
    setIsMicOn(false);
  };

  const handleNext = async () => {
    if (!userAnswer.trim()) return;
    
    setIsAiJudging(true);
    try {
      const res = await fetch("/api/gemini/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userAnswer,
          question: questions[currentQIdx]
        })
      });
      const data = await res.json();
      
      const newFeedback = data.text || "Good answer, keep going!";
      setAnalysisPerQuestion(prev => [...prev, { q: questions[currentQIdx], f: newFeedback }]);
      setUserAnswer("");

      if (currentQIdx < questions.length - 1) {
        setCurrentQIdx(prev => prev + 1);
      } else {
        setFeedback("Interview complete. You showed great technical breadth. Focus on optimizing your time complexity explanations.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiJudging(false);
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16 animate-in fade-in slide-in-from-bottom-3 duration-300">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100 text-xs font-semibold">
            <Video className="w-3.5 h-3.5" />
            <span>Interactive Placement Simulator</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-800">Mock AI Interview</h1>
          <p className="text-slate-500 text-xs font-medium">Test oral responses, analyze technical reasoning parameters, and receive feedback with generative grading reports.</p>
        </div>
        
        {isStarted && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 text-xs font-bold shrink-0">
            <ShieldCheck className="w-4 h-4" />
            <span>Interview Mode Active</span>
          </div>
        )}
      </div>

      {!isStarted ? (
        <div className="p-8 md:p-12 bg-white rounded-xl border border-slate-200 shadow-sm text-center space-y-8 max-w-3xl mx-auto">
          <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8 text-blue-600" />
          </div>
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-xl font-extrabold text-slate-800">Ready to initiate your mock round?</h2>
            <p className="text-sm text-slate-500">The evaluation engine will conduct an interactive technical round, analyzing response coherence and structures.</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-lg mx-auto pt-4">
            {[
              { label: "Confidence", icon: Smile },
              { label: "Technical Range", icon: BrainCircuit },
              { label: "Syllabus Grammar", icon: MessageSquare },
              { label: "Scoring Report", icon: Award }
            ].map((feature, i) => (
              <div key={i} className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col items-center gap-2 shadow-inner">
                <feature.icon className="w-5 h-5 text-slate-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 text-center">{feature.label}</span>
              </div>
            ))}
          </div>

          <button 
            onClick={startInterview}
            className="px-8 py-3.5 bg-[#0a3a91] hover:bg-[#082e75] text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors shadow-sm inline-flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            <span>Begin Mock Assessment</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Camera Feed */}
          <div className="lg:col-span-5 relative bg-slate-950 rounded-xl overflow-hidden shadow-md aspect-video lg:aspect-square flex flex-col justify-between p-6">
            {isCameraOn && !cameraError ? (
              <video 
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-slate-950 text-slate-300 text-center">
                <VideoOff className="w-12 h-12 text-slate-500 mb-3 animate-pulse" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Video Feed Unavailable</h4>
                {cameraError ? (
                  <p className="text-[11px] text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                    {cameraError}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500 mt-1">
                    Your camera is currently turned off.
                  </p>
                )}
                <button 
                  onClick={startCamera}
                  className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors shadow-sm"
                >
                  {cameraError ? "Retry Permissions" : "Turn Camera On"}
                </button>
              </div>
            )}
            
            {/* Feedback Overlay */}
            <div className="relative z-10 self-start p-2.5 bg-black/60 backdrop-blur-md rounded-lg border border-white/10 flex items-center gap-2">
               <div className={cn("w-2 h-2 rounded-full animate-pulse", isCameraOn ? "bg-emerald-500" : "bg-amber-500")} />
               <span className="text-white text-[10px] font-bold uppercase tracking-wider">
                 {isCameraOn ? "Status: Coherent" : "Status: Text-Only Simulator"}
               </span>
            </div>

            <div className="relative z-10 self-center flex items-center gap-3 bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/10">
              <button 
                onClick={() => {
                  if (isCameraOn) {
                    stopCamera();
                  } else {
                    startCamera();
                  }
                }}
                className={cn("p-2 rounded-lg transition-colors", isCameraOn ? "text-white hover:bg-white/10" : "bg-rose-600 text-white")}
                title={isCameraOn ? "Turn Camera Off" : "Turn Camera On"}
              >
                {isCameraOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>
              <button 
                onClick={() => setIsMicOn(!isMicOn)}
                className={cn("p-2 rounded-lg transition-colors", isMicOn ? "text-white hover:bg-white/10" : "bg-rose-600 text-white")}
                title={isMicOn ? "Mute Microphone" : "Unmute Microphone"}
              >
                {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Right: AI Interaction */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col shadow-sm relative overflow-hidden space-y-6">
               <div>
                 <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Question {currentQIdx + 1}</p>
                 <AnimatePresence mode="wait">
                   <motion.h3 
                     key={currentQIdx}
                     initial={{ opacity: 0, y: 5 }}
                     animate={{ opacity: 1, y: 0 }}
                     className="text-base font-bold text-slate-800 leading-relaxed mt-1"
                   >
                     {questions.length > 0 ? questions[currentQIdx] : "Initializing evaluation round, please wait..."}
                   </motion.h3>
                 </AnimatePresence>

                 {questions.length > 0 && !feedback && (
                   <div className="mt-6 space-y-2">
                     <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Technical Answer</label>
                     <textarea 
                       value={userAnswer}
                       onChange={(e) => setUserAnswer(e.target.value)}
                       placeholder="Respond aloud or draft your response structure here..."
                       className="w-full bg-slate-50 border border-slate-200 rounded-lg p-4 min-h-[120px] focus:outline-none focus:border-blue-500 transition-colors text-sm font-medium text-slate-700 shadow-inner"
                     />
                   </div>
                 )}
               </div>

               {feedback ? (
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.98 }}
                   animate={{ opacity: 1, scale: 1 }}
                   className="p-5 bg-blue-50 border border-blue-100 rounded-lg overflow-y-auto max-h-[300px] space-y-4"
                 >
                   <p className="text-blue-800 font-bold text-sm flex items-center gap-1.5">
                     <Award className="w-4 h-4" />
                     Final AI Report
                   </p>
                   <div className="space-y-4">
                     {analysisPerQuestion.map((item, i) => (
                       <div key={i} className="space-y-1 pb-3 border-b border-blue-100 last:border-0 last:pb-0">
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-relaxed">Q: {item.q}</p>
                         <p className="text-xs text-slate-600 font-medium leading-relaxed">{item.f}</p>
                       </div>
                     ))}
                   </div>
                 </motion.div>
               ) : (
                 <div className="flex items-center gap-2 text-slate-400">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" />
                    <span className="text-xs font-medium italic">Active listening enabled. Prepare to submit response.</span>
                 </div>
               )}

               <div className="flex gap-4">
                 <button 
                  onClick={handleNext}
                  disabled={!userAnswer.trim()}
                  className={cn(
                    "flex-1 py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-sm",
                    userAnswer.trim() ? "bg-[#0a3a91] hover:bg-[#082e75] text-white" : "bg-slate-100 text-slate-300 border border-slate-200 cursor-not-allowed"
                  )}
                 >
                   <span>{currentQIdx === questions.length - 1 ? "End Interview" : "Next Question"}</span>
                   <ChevronRight className="w-4 h-4" />
                 </button>
               </div>
            </div>

            {isAiJudging && (
              <div className="p-4 bg-blue-50 text-blue-800 border border-blue-200 rounded-xl flex items-center justify-center gap-3 animate-pulse">
                <BrainCircuit className="w-4 h-4" />
                <span className="font-bold text-xs uppercase tracking-wider">Evaluating response parameters...</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
