import React, { useState, useEffect, useRef } from "react";
import { 
  Clock, 
  Volume2, 
  Mic, 
  Brain, 
  ChevronRight,
  RotateCcw,
  Trophy,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, query, getDocs, limit } from "firebase/firestore";
import { db } from "../lib/firebase";
import { cn } from "../lib/utils";

interface Question {
  id: string;
  type: "mcq" | "listening";
  category: string;
  question: string;
  options?: string[];
  answer?: number;
  text?: string;
}

const FALLBACK_QUESTIONS: Question[] = [
  {
    id: "1",
    type: "mcq",
    category: "Logical Reasoning",
    question: "If A + B means A is the brother of B; A - B means A is the sister of B and A * B means A is the father of B. Which of the following means that C is the son of M?",
    options: [
      "M - N * C + F",
      "F - C + N * M",
      "N + M - F * C",
      "M * N - C + F"
    ],
    answer: 3
  }
];

export default function AptitudeLab() {
  const [questions, setQuestions] = useState<Question[]>(FALLBACK_QUESTIONS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [userInput, setUserInput] = useState("");
  const [isFinished, setIsFinished] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const q = query(collection(db, "questions"), limit(10));
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Question);
        if (fetched.length > 0) {
          setQuestions(fetched);
        }
      } catch (err) {
        console.error("Error fetching questions:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  const question = questions[currentIdx];

  useEffect(() => {
    if (isFinished || loading) return;
    
    setTimeLeft(60);
    if (timerRef.current) clearInterval(timerRef.current);
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleNext();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIdx, isFinished, loading]);

  const handleNext = () => {
    // If the answer is correct, increment score
    if (question.type === "mcq" && selectedOption === question.answer) {
      setScore(prev => prev + 1);
    } else if (question.type === "listening" && userInput.trim().toLowerCase() === (question.text || "").trim().toLowerCase()) {
      setScore(prev => prev + 1);
    }

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setUserInput("");
    } else {
      setIsFinished(true);
    }
  };

  const handleSpeech = () => {
    if (!('speechSynthesis' in window) || !question.text) return;
    const utterance = new SpeechSynthesisUtterance(question.text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Loading assessment questions...</p>
      </div>
    );
  }

  if (isFinished) {
    const finalScorePercent = Math.round((score / questions.length) * 100);
    return (
      <div className="max-w-xl mx-auto mt-12 text-center space-y-8 p-8 bg-white border border-slate-200 rounded-xl shadow-sm">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center mx-auto"
        >
          <Trophy className="w-12 h-12 text-blue-600" />
        </motion.div>
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-slate-800">Assessment Completed</h1>
          <p className="text-sm text-slate-500">Your performance metrics have been compiled and sent to the department dashboard.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Answered</p>
            <p className="text-3xl font-extrabold text-slate-800">{questions.length}</p>
          </div>
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Accuracy Score</p>
            <p className="text-3xl font-extrabold text-blue-600">{finalScorePercent}%</p>
          </div>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-[#0a3a91] hover:bg-[#082e75] text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors shadow-sm inline-flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Restart Assessment
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24">
      {/* Header Info */}
      <div className="bento-item bg-white p-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mb-0.5">{question.category}</p>
            <h2 className="text-lg font-bold text-slate-800">
              Question {currentIdx + 1} of {questions.length}
            </h2>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-lg border border-slate-200 shadow-sm">
            <Clock className={cn("w-4 h-4", timeLeft <= 10 ? "text-rose-500 animate-pulse" : "text-blue-600")} />
            <span className={cn("font-bold text-sm tracking-tight leading-none", timeLeft <= 10 ? "text-rose-600 font-extrabold" : "text-slate-700")}>
              00:{timeLeft.toString().padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <motion.div 
        key={currentIdx}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="bento-item bg-white p-8 md:p-10 shadow-sm min-h-[360px] flex flex-col justify-center relative overflow-hidden"
      >
        <div className="space-y-8 relative z-10">
          <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-snug">
            {question.question}
          </h1>

          {question.type === "mcq" && question.options ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
              {question.options.map((option, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedOption(i)}
                  className={cn(
                    "p-4 text-left rounded-lg border transition-all flex items-center gap-4 group/option relative shadow-sm",
                    selectedOption === i 
                      ? "border-blue-500 bg-blue-50/50" 
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-md border flex items-center justify-center font-bold text-sm transition-colors",
                    selectedOption === i ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-500"
                  )}>
                    {String.fromCharCode(65 + i)}
                  </div>
                  <span className={cn(
                    "font-bold text-sm transition-colors duration-150",
                    selectedOption === i ? "text-blue-700" : "text-slate-600"
                  )}>
                    {option}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <button 
                  onClick={handleSpeech}
                  disabled={isSpeaking}
                  className={cn(
                    "px-5 py-3 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-600 hover:text-white transition-colors flex items-center gap-2 text-xs font-bold uppercase",
                    isSpeaking && "animate-pulse"
                  )}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{isSpeaking ? "Speaking..." : "Play Audio"}</span>
                </button>
                <div className="flex-1 p-3 border border-dashed border-slate-200 rounded-lg bg-slate-50">
                   <p className="text-slate-400 text-[11px] font-medium text-center">Use clear headphones. Dictation will execute immediately upon playback.</p>
                </div>
              </div>
              <div className="relative group">
                <textarea 
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Type what you hear carefully..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-4 min-h-[120px] focus:outline-none focus:border-blue-500 transition-colors text-slate-700 font-medium text-sm shadow-inner"
                />
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Action Bar */}
      <div className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-bold px-2">
          <span>Question status:</span>
          <span className="text-slate-600 uppercase">Active</span>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleNext()}
            className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 hover:text-slate-800 transition-colors"
          >
            Skip Question
          </button>
          <button 
            onClick={() => handleNext()}
            disabled={selectedOption === null && userInput === ""}
            className={cn(
              "px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors flex items-center gap-1.5",
              (selectedOption !== null || userInput !== "") 
                ? "bg-[#0a3a91] text-white hover:bg-[#082e75]" 
                : "bg-slate-100 text-slate-300 cursor-not-allowed"
            )}
          >
            <span>Next Question</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
