import React, { useState, useEffect } from "react";
import { 
  Library, 
  Search, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  Play, 
  ArrowLeft,
  X,
  AlertTriangle
} from "lucide-react";
import { collection, getDocs, orderBy, query, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { SubjectTest } from "../types";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { logActivity, LogType } from "../lib/logger";

export default function SubjectTests() {
  const [tests, setTests] = useState<SubjectTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTest, setActiveTest] = useState<SubjectTest | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [isTestFinished, setIsTestFinished] = useState(false);
  const [testScore, setTestScore] = useState(0);

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const q = query(collection(db, "subject_tests"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as SubjectTest);
        setTests(fetched);
      } catch (err) {
        console.error("Error fetching subject tests:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, []);

  const startTest = (test: SubjectTest) => {
    setActiveTest(test);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setIsTestFinished(false);
    setTestScore(0);
  };

  const handleAnswerSelect = (optionIndex: number) => {
    if (!activeTest) return;
    const currentQ = activeTest.questions[currentQuestionIndex];
    setUserAnswers(prev => ({ ...prev, [currentQ.id]: optionIndex }));
  };

  const nextQuestion = () => {
    if (!activeTest) return;
    if (currentQuestionIndex < activeTest.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishTest();
    }
  };

  const finishTest = async () => {
    if (!activeTest) return;
    
    let correctCount = 0;
    activeTest.questions.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const finalScore = Math.round((correctCount / activeTest.questions.length) * 100);
    setTestScore(finalScore);
    setIsTestFinished(true);

    try {
      const user = auth.currentUser;
      if (user) {
        await addDoc(collection(db, "test_results"), {
          userId: user.uid,
          userName: user.displayName,
          testId: activeTest.id,
          testTitle: activeTest.title,
          score: finalScore,
          totalQuestions: activeTest.questions.length,
          correctAnswers: correctCount,
          timestamp: serverTimestamp()
        });
        await logActivity(LogType.SYSTEM, `Completed subject test: ${activeTest.title} (Score: ${finalScore}%)`, "Student");
      }
    } catch (err) {
      console.error("Error saving test result:", err);
    }
  };

  const filteredTests = tests.filter(t => 
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Loading assessments...</p>
      </div>
    );
  }

  if (activeTest) {
    const currentQ = activeTest.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / activeTest.questions.length) * 100;

    return (
      <motion.div 
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto"
      >
        {!isTestFinished ? (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
               <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800 capitalize">{activeTest.title}</h2>
                    <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mt-0.5">{activeTest.subject}</p>
                  </div>
                  <button 
                    onClick={() => setActiveTest(null)}
                    className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-400"
                  >
                    <X className="w-5 h-5" />
                  </button>
               </div>
               <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-blue-600"
                  />
               </div>
               <div className="flex items-center justify-between mt-3">
                  <span className="text-xs font-bold text-slate-400">Question {currentQuestionIndex + 1} of {activeTest.questions.length}</span>
                  <span className="text-xs font-bold text-blue-600">{Math.round(progress)}% Complete</span>
               </div>
            </div>

            <div className="p-6 space-y-6">
               <div className="min-h-[80px]">
                 <h3 className="text-base font-bold text-slate-800 leading-relaxed">{currentQ.question}</h3>
               </div>

               <div className="grid grid-cols-1 gap-3">
                  {currentQ.options.map((option, idx) => (
                    <button 
                      key={idx}
                      onClick={() => handleAnswerSelect(idx)}
                      className={cn(
                        "p-4 rounded-lg border text-left transition-all relative group",
                        userAnswers[currentQ.id] === idx 
                          ? "bg-blue-50/50 border-blue-500 shadow-sm" 
                          : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-8 h-8 rounded-md border flex items-center justify-center font-bold text-sm",
                          userAnswers[currentQ.id] === idx ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-slate-50 text-slate-500"
                        )}>
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <span className={cn(
                          "text-sm font-semibold transition-colors duration-150",
                          userAnswers[currentQ.id] === idx ? "text-blue-700 font-bold" : "text-slate-600"
                        )}>{option}</span>
                      </div>
                    </button>
                  ))}
               </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
               <button 
                 disabled={currentQuestionIndex === 0}
                 onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                 className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors disabled:opacity-30"
               >
                 <ArrowLeft className="w-4 h-4" />
                 Previous
               </button>
               <button 
                 onClick={nextQuestion}
                 disabled={userAnswers[currentQ.id] === undefined}
                 className="flex items-center gap-1.5 px-6 py-2.5 bg-[#0a3a91] text-white rounded-lg text-xs font-bold hover:bg-[#082e75] transition-colors disabled:opacity-50"
               >
                 <span>{currentQuestionIndex === activeTest.questions.length - 1 ? "Finish Test" : "Next Question"}</span>
                 <ChevronRight className="w-4 h-4" />
               </button>
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-sm space-y-6"
          >
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
               <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-800">Assessment Complete!</h2>
              <p className="text-sm text-slate-500">You have successfully completed the {activeTest.title}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
               <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Final Score</p>
                  <p className="text-2xl font-extrabold text-slate-800">{testScore}%</p>
               </div>
               <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                  <p className={cn(
                    "text-sm font-bold uppercase",
                    testScore >= 70 ? "text-emerald-600" : testScore >= 40 ? "text-blue-600" : "text-rose-600"
                  )}>
                    {testScore >= 70 ? "Qualified" : testScore >= 40 ? "Average" : "Needs Review"}
                  </p>
               </div>
            </div>

            <button 
              onClick={() => setActiveTest(null)}
              className="px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Back to Tests
            </button>
          </motion.div>
        )}
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-9 h-9 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center text-blue-600">
              <Library className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-800">Subject Assessments</h1>
          </div>
          <p className="text-slate-500 text-xs font-medium">Faculty-uploaded interview preparations and syllabus assessments</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search subject or test name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors text-xs font-medium"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTests.length === 0 ? (
          <div className="col-span-full py-16 text-center space-y-4 bg-white rounded-xl border border-slate-200 border-dashed">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto border border-slate-100">
              <AlertTriangle className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-slate-400 text-xs font-semibold italic">No interactive subject tests found. Check back later!</p>
          </div>
        ) : filteredTests.map((test, i) => (
          <motion.div 
            key={test.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group relative bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 p-4">
               <div className="bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border border-blue-100">
                  {test.questions.length} Questions
               </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-800 capitalize leading-snug group-hover:text-blue-600 transition-colors">{test.title}</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{test.subject}</p>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-50">
                <div className="flex items-center gap-2">
                   <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-extrabold text-slate-500 border border-slate-200">
                      {test.facultyName.charAt(0)}
                   </div>
                   <span className="text-[10px] font-bold text-slate-500">Prof. {test.facultyName}</span>
                </div>

                <button 
                  onClick={() => startTest(test)}
                  className="w-full py-2.5 bg-[#0a3a91] hover:bg-[#082e75] text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 uppercase tracking-wide transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Assessment</span>
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
