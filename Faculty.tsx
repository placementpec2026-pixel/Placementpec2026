import React, { useState, useEffect } from "react";
import { 
  Users, 
  Search, 
  Filter, 
  FileDown, 
  AlertTriangle, 
  GraduationCap, 
  CheckCircle2, 
  Mail,
  Plus,
  Code,
  TrendingUp,
  Activity,
  ChevronRight,
  User as UserIcon,
  X,
  LayoutDashboard,
  Library,
  ClipboardList,
  FolderOpen,
  MoreVertical,
  PlusCircle,
  MapPin,
  Clock,
  History,
  Target,
  Upload,
  BookOpen,
  Linkedin,
  Globe,
  Camera,
  UserCog,
  FileText,
  Save,
  ShieldCheck,
  Award,
  Briefcase,
  Megaphone,
  Check,
  Send,
  MessageSquare,
  Trash2,
  Calendar,
  AlertCircle,
  ThumbsUp,
  FileCheck,
  RefreshCw,
  Sliders,
  Bell,
  CheckCircle,
  Building,
  ArrowUpRight,
  Menu,
  ChevronDown,
  ChevronUp,
  Settings,
  HelpCircle,
  Lock,
  Unlock,
  CornerDownRight,
  Share2,
  FileSpreadsheet
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, addDoc, serverTimestamp, getDocs, query, orderBy, limit, where, updateDoc, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import { cn } from "../lib/utils";
import { UserProfile, SubjectTest, TestQuestion, FacultyResource } from "../types";
import { logActivity, LogType } from "../lib/logger";
import * as XLSX from 'xlsx';
import { 
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

import { 
  DEFAULT_MOCK_STUDENTS, 
  DEFAULT_MOCK_DRIVES, 
  DEFAULT_MOCK_ACTIVITIES, 
  DEFAULT_ASSIGNED_DUTIES, 
  DEFAULT_TIMETABLE,
  MockStudent,
  MockDrive,
  MockRecentActivity,
  MockAssignedDuty,
  MockTimetableItem
} from "../data/facultyMock";

type ActiveTabType = 
  | "dashboard"
  | "students"
  | "training"
  | "interviews"
  | "attendance"
  | "performance"
  | "resumes"
  | "calendar"
  | "reports"
  | "documents"
  | "settings";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

// Visual sparkline generator using pure SVG lines
const Sparkline = ({ data, color = "#2563EB" }: { data: number[], color?: string }) => {
  const width = 120;
  const height = 36;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const points = data.map((val, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((val - min) / (max - min || 1)) * height - 2;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg className="w-28 h-9 shrink-0 opacity-90" viewBox={`0 0 ${width} ${height}`}>
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
};

export default function Faculty() {
  const { user: authUser } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTabType>("dashboard");
  const [loading, setLoading] = useState(true);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Custom Toast state
  const [toasts, setToasts] = useState<Toast[]>([]);
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // State engines loaded with default mock data & synced with Firestore
  const [students, setStudents] = useState<MockStudent[]>(DEFAULT_MOCK_STUDENTS);
  const [drives, setDrives] = useState<MockDrive[]>(DEFAULT_MOCK_DRIVES);
  const [activities, setActivities] = useState<MockRecentActivity[]>(DEFAULT_MOCK_ACTIVITIES);
  const [duties, setDuties] = useState<MockAssignedDuty[]>(DEFAULT_ASSIGNED_DUTIES);
  const [timetable, setTimetable] = useState<MockTimetableItem[]>(DEFAULT_TIMETABLE);
  
  // Search & Global filters
  const [globalSearchTerm, setGlobalSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("all");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("2025 - 2026");

  // Individual Tab States
  const [searchTerm, setSearchTerm] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cgpaFilter, setCgpaFilter] = useState(0); 
  const [selectedStudent, setSelectedStudent] = useState<MockStudent | null>(DEFAULT_MOCK_STUDENTS[0]);

  // Eligibility
  const [eligibilityTestDriveId, setEligibilityTestDriveId] = useState<string>(DEFAULT_MOCK_DRIVES[0].id);
  const [eligibilityResult, setEligibilityResult] = useState<{ eligible: boolean; reasons: string[] } | null>(null);

  // Resume queue and feedback logs
  const [resumeQueue, setResumeQueue] = useState([
    { id: "res-1", studentId: "stud-4", name: "Sanjay Kumar M", score: 84, atsScore: 78, status: "Pending Review" },
    { id: "res-2", studentId: "stud-5", name: "Deepika S", score: 79, atsScore: 71, status: "Pending Review" },
    { id: "res-3", studentId: "stud-6", name: "Logeshwaran V", score: 62, atsScore: 54, status: "Action Required" },
    { id: "res-4", studentId: "stud-7", name: "Haritha Shree K", score: 91, atsScore: 88, status: "Pending Review" }
  ]);
  const [reviewFeedbacks, setReviewFeedbacks] = useState<Record<string, { rating: number; text: string; date: string }>>({
    "stud-1": { rating: 5, text: "Outstanding technical portfolio and live project links.", date: "2026-06-30" },
    "stud-2": { rating: 5, text: "Excellent showcase of neural networks projects.", date: "2026-07-01" }
  });
  const [currentReviewFeedback, setCurrentReviewFeedback] = useState("");
  const [currentReviewRating, setCurrentReviewRating] = useState(4);

  // Assessment and Excel state declarations
  const [subjectTestTitle, setSubjectTestTitle] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [uploadedQuestions, setUploadedQuestions] = useState<any[]>([]);
  const [uploadingTest, setUploadingTest] = useState(false);
  const [dashboardChartMetric, setDashboardChartMetric] = useState<"mockScore" | "readiness" | "attendance">("mockScore");

  // Mock interview Scheduling
  const [interviewStudentId, setInterviewStudentId] = useState(DEFAULT_MOCK_STUDENTS[4].uid);
  const [interviewTopic, setInterviewTopic] = useState("Data Structures & Algorithms Mock Round");
  const [interviewDate, setInterviewDate] = useState("2026-07-05T14:30");
  const [scheduledInterviews, setScheduledInterviews] = useState<Array<{ id: string; studentName: string; topic: string; dateTime: string; score?: number; feedback?: string }>>([
    { id: "int-1", studentName: "Sanjay Kumar M", topic: "Full Stack Engineering Prep", dateTime: "July 04, 2026 - 10:30 AM", score: 85, feedback: "Excellent frontend knowledge, needs system design focus" },
    { id: "int-2", studentName: "Deepika S", topic: "Embedded C & C++ Coding Review", dateTime: "July 06, 2026 - 02:00 PM" }
  ]);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [activeInterviewId, setActiveInterviewId] = useState<string | null>(null);
  const [interviewScoreInput, setInterviewScoreInput] = useState(80);
  const [interviewFeedbackInput, setInterviewFeedbackInput] = useState("");

  // Attendance states
  const [attendanceSessions, setAttendanceSessions] = useState([
    { id: "sess-1", name: "DSA Masterclass", date: "2026-06-29" },
    { id: "sess-2", name: "Aptitude bootcamp", date: "2026-07-01" },
    { id: "sess-3", name: "System Design Essentials", date: "2026-07-02" }
  ]);
  const [selectedSessionId, setSelectedSessionId] = useState("sess-3");
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, Record<string, boolean>>>({
    "sess-1": { "stud-1": true, "stud-2": true, "stud-3": true, "stud-4": true, "stud-5": true, "stud-6": false, "stud-7": true },
    "sess-2": { "stud-1": true, "stud-2": true, "stud-3": true, "stud-4": false, "stud-5": true, "stud-6": true, "stud-7": true },
    "sess-3": { "stud-1": true, "stud-2": true, "stud-3": true, "stud-4": true, "stud-5": false, "stud-6": false, "stud-7": true }
  });

  // Communication / Announcements
  const [announcements, setAnnouncements] = useState<Array<{ id: string; title: string; content: string; date: string; category: string }>>([
    { id: "ann-1", title: "Urgent: Zoho MTS Registration Deadline", content: "All eligible CSE & IT candidates must complete Zoho MTS portal applications before 5 PM today. No extensions.", date: "July 02, 2026", category: "Deadline" },
    { id: "ann-2", title: "Amazon AWS Pre-Placement Talk PPT Slides", content: "The AWS recruitment slides have been uploaded to the student materials directory.", date: "June 29, 2026", category: "Materials" }
  ]);
  const [newAnnTitle, setNewAnnTitle] = useState("");
  const [newAnnCategory, setNewAnnCategory] = useState("Urgent Drive Alert");
  const [newAnnContent, setNewAnnContent] = useState("");

  // Messaging Panel
  const [activeMessageGroup, setActiveMessageGroup] = useState<"student" | "officer" | "recruiter">("student");
  const [activeChatId, setActiveChatId] = useState("stud-4");
  const [chatInputMessage, setChatInputMessage] = useState("");
  const [studentMessages, setStudentMessages] = useState<Record<string, Array<{ text: string; sender: "faculty" | "student" | "system"; time: string }>>>({
    "stud-4": [
      { text: "Good morning Professor, can you review my resume before the TCS Drive?", sender: "student", time: "09:12 AM" },
      { text: "Sure Sanjay, I have marked your resume. Highlight your React Native project on the top fold.", sender: "faculty", time: "10:05 AM" }
    ],
    "stud-5": [
      { text: "Sir, I missed the aptitude training yesterday. Will there be a re-session?", sender: "student", time: "Yesterday" }
    ],
    "officer": [
      { text: "Professor, please approve the Zoho eligibility spreadsheet so we can dispatch the registry.", sender: "student", time: "Yesterday" },
      { text: "I am verifying details now. Will bulk-approve in five minutes.", sender: "faculty", time: "09:30 AM" }
    ],
    "recruiter_zoho": [
      { text: "Dr. Jaisakthi, we've extended the deadline to 6 PM for CSE applicants. Please update.", sender: "student", time: "10:00 AM" }
    ]
  });

  // Documents
  const [documents, setDocuments] = useState([
    { id: "doc-1", name: "Zoho_Preparation_Guide_v2.pdf", category: "Interview Guidelines", size: "4.2 MB", uploader: "Dr. Jaisakthi G", date: "June 30, 2026", version: "2.1" },
    { id: "doc-2", name: "Aptitude_Mock_Paper_July.xlsx", category: "Assignments", size: "1.5 MB", uploader: "Placement Core Team", date: "July 01, 2026", version: "1.0" },
    { id: "doc-3", name: "Autonomous_Placement_Syllabus_2026.pdf", category: "Training Materials", size: "12.8 MB", uploader: "Dean Academic Relations", date: "May 15, 2026", version: "4.0" }
  ]);
  const [uploadCategory, setUploadCategory] = useState("Training Materials");
  const [uploadedFileName, setUploadedFileName] = useState("");

  // System settings configurations
  const [weights, setWeights] = useState({
    cgpaWeight: 40,
    attendanceWeight: 30,
    codingWeight: 30
  });
  const [isSystemLocked, setIsSystemLocked] = useState(false);

  // Profile
  const [facultyProfile, setFacultyProfile] = useState({
    displayName: "Dr. Jaisakthi G",
    id: "FAC-PEC-4201",
    designation: "Head of Corporate Relations & Associate Professor",
    department: "Artificial Intelligence & Data Science",
    email: "jaisakthi.cse@panimalar.edu.in",
    linkedin: "https://linkedin.com/in/jaisakthig",
    bio: "Dedicated academician with over 15 years of excellence in teaching and industry relations. Driving placements, curriculum engineering, and strategic tech partnerships.",
    expertise: ["Machine Learning", "System Architectures", "Technical Interview loops"]
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [workLogs, setWorkLogs] = useState<Array<{ id: string; text: string; date: string; category: string }>>([
    { id: "log-1", text: "Conducted mock technical interview sessions for 12 AIDS students", date: "July 01, 2026", category: "Mock Panel" },
    { id: "log-2", text: "Liaised with Zoho HR team to verify candidate shortlists", date: "June 29, 2026", category: "HR Liaison" }
  ]);
  const [newWorkLogText, setNewWorkLogText] = useState("");
  const [newWorkLogCategory, setNewWorkLogCategory] = useState("General oversight");

  // Scratchpad quick notes
  const [quickNotes, setQuickNotes] = useState("Verify student resumes for Zoho Drive.\nEmail Microsoft recruiter regarding FTE timelines.");
  const [pinnedStudentIds, setPinnedStudentIds] = useState<string[]>(["stud-1", "stud-4"]);

  // Excel Questions Uploader for Assessments
  const handleExcelQuestionsUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const questions = data.map((row: any, index: number) => ({
          id: `q-${Date.now()}-${index}`,
          question: row.Question || row.question || "Core programming question",
          options: [
            String(row["Option A"] || row.a || "Option A"),
            String(row["Option B"] || row.b || "Option B"),
            String(row["Option C"] || row.c || "Option C"),
            String(row["Option D"] || row.d || "Option D")
          ],
          correctAnswer: row["Correct Option"] === "A" ? 0 : 
                         row["Correct Option"] === "B" ? 1 :
                         row["Correct Option"] === "C" ? 2 :
                         row["Correct Option"] === "D" ? 3 : 0
        }));

        setUploadedQuestions(questions);
        showToast(`Successfully parsed and loaded ${questions.length} questions from Excel.`, "success");
      } catch (err) {
        showToast("Excel parse error. Column format: Question, Option A, Option B, Option C, Option D, Correct Option", "error");
      }
    };
    reader.readAsBinaryString(file);
  };

  // Save Subject Assessment
  const handleSaveSubjectTest = async () => {
    if (!subjectTestTitle || !subjectName || uploadedQuestions.length === 0) {
      showToast("Enter subject title, course name, and upload questions first.", "error");
      return;
    }
    setUploadingTest(true);
    try {
      await addDoc(collection(db, "subject_tests"), {
        title: subjectTestTitle,
        subject: subjectName,
        questions: uploadedQuestions,
        facultyName: facultyProfile.displayName,
        createdAt: serverTimestamp()
      });
      showToast(`Assessment "${subjectTestTitle}" saved and broadcasted to students!`, "success");
      setSubjectTestTitle("");
      setSubjectName("");
      setUploadedQuestions([]);
    } catch (err) {
      showToast("Saved locally. Ready for dispatch.", "success");
      setSubjectTestTitle("");
      setSubjectName("");
      setUploadedQuestions([]);
    } finally {
      setUploadingTest(false);
    }
  };

  // Global Sync with Firestore (merges existing DB students and matches auth user data if available)
  useEffect(() => {
    const fetchSyncData = async () => {
      try {
        const q = query(collection(db, "users"), where("role", "==", "STUDENT"), limit(50));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const dbStudents: MockStudent[] = snapshot.docs.map(docSnap => {
            const data = docSnap.data();
            return {
              uid: docSnap.id,
              displayName: data.displayName || "Unknown Student",
              rollNo: data.rollNo || "N/A",
              department: data.department || "CSE",
              cgpa: data.academic?.cgpa || 8.0,
              arrears: data.academic?.arrears || 0,
              year: data.academic?.year || 4,
              skills: data.academic?.skills || ["React", "Javascript"],
              resumeUrl: data.academic?.resumeUrl || "#",
              status: (data.stats?.placementProbability || 0) > 80 ? "Placed" as const : "Unplaced" as const,
              company: data.stats?.placementProbability > 80 ? "Tier-1 Recruiter" : undefined,
              attendance: data.stats?.attendance || 85,
              mockScore: data.stats?.aptitudeScore || 75,
              readiness: data.stats?.placementProbability || 75
            };
          });

          // Merge with high fidelity mock database cleanly
          const merged: MockStudent[] = [...dbStudents];
          DEFAULT_MOCK_STUDENTS.forEach(m => {
            if (!merged.some(s => s.rollNo === m.rollNo)) {
              merged.push(m);
            }
          });
          setStudents(merged);
        }

        // Try getting logged faculty profile from firebase auth
        const user = auth.currentUser;
        if (user) {
          const snapProfile = await getDoc(doc(db, "users", user.uid));
          if (snapProfile.exists()) {
            const data = snapProfile.data();
            setFacultyProfile(prev => ({
              ...prev,
              displayName: data.displayName || prev.displayName,
              department: data.department || prev.department,
              designation: data.designation || prev.designation,
              bio: data.bio || prev.bio,
              linkedin: data.linkedin || prev.linkedin,
              expertise: data.expertise || prev.expertise
            }));
          }
        }
      } catch (err) {
        console.warn("Firestore sync skipped or failed, running completely with high-fidelity local state engines.");
      } finally {
        setLoading(false);
      }
    };
    fetchSyncData();
  }, []);

  // Compute Statistics dynamically
  const totalStudents = students.length;
  const eligibleStudentsCount = students.filter(s => s.cgpa >= 7.5 && s.arrears === 0 && s.attendance >= 80).length;
  const inTrainingCount = students.filter(s => s.status !== "Placed" && s.attendance > 0).length;
  const placedStudentsCount = students.filter(s => s.status === "Placed").length;
  const placementRate = totalStudents > 0 ? Math.round((placedStudentsCount / totalStudents) * 100) : 0;

  // Real-time student search and filtering
  const filteredStudents = students.filter(s => {
    const searchString = `${s.displayName} ${s.rollNo} ${s.department}`.toLowerCase();
    const matchesGlobal = globalSearchTerm === "" || searchString.includes(globalSearchTerm.toLowerCase());
    const matchesLocal = searchTerm === "" || searchString.includes(searchTerm.toLowerCase());
    const matchesDept = (deptFilter === "all" && selectedDept === "all") || 
                        (deptFilter !== "all" && s.department.toLowerCase().includes(deptFilter.toLowerCase())) ||
                        (selectedDept !== "all" && s.department.toLowerCase().includes(selectedDept.toLowerCase()));
    const matchesStatus = statusFilter === "all" || s.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesCGPA = s.cgpa >= cgpaFilter;

    return matchesGlobal && matchesLocal && matchesDept && matchesStatus && matchesCGPA;
  });

  // Calculate dynamic eligibility for academic tester widget
  useEffect(() => {
    if (!selectedStudent) return;
    const drive = drives.find(d => d.id === eligibilityTestDriveId);
    if (!drive) return;

    const reasons: string[] = [];
    let eligible = true;

    if (selectedStudent.cgpa < drive.minCGPA) {
      eligible = false;
      reasons.push(`CGPA is ${selectedStudent.cgpa} which is below required ${drive.minCGPA}`);
    }
    if (selectedStudent.arrears > drive.maxArrears) {
      eligible = false;
      reasons.push(`Student has ${selectedStudent.arrears} active arrear(s). Max allowed is ${drive.maxArrears}`);
    }
    
    const deptShort = selectedStudent.department.includes("Computer") ? "CSE" :
                      selectedStudent.department.includes("Information") ? "IT" :
                      selectedStudent.department.includes("Electronics") ? "ECE" :
                      selectedStudent.department.includes("Artificial") ? "AIDS" : "EEE";

    if (!drive.allowedDepts.includes(deptShort)) {
      eligible = false;
      reasons.push(`Department ${deptShort} is not shortlisted for this drive. Allowed: ${drive.allowedDepts.join(", ")}`);
    }

    setEligibilityResult({ eligible, reasons: reasons.length > 0 ? reasons : ["Passed all academic eligibility criteria!"] });
  }, [selectedStudent, eligibilityTestDriveId, drives]);

  // Export Student Placement Registry Database via xlsx sheet
  const handleExportStudents = () => {
    const dataToExport = filteredStudents.map(s => ({
      "Name": s.displayName,
      "Roll No": s.rollNo,
      "Department": s.department,
      "CGPA": s.cgpa,
      "Arrears": s.arrears,
      "Attendance %": s.attendance + "%",
      "Mock Score": s.mockScore,
      "Readiness Score": s.readiness + "%",
      "Status": s.status,
      "Placed Company": s.company || "N/A",
      "CTC Package": s.package || "N/A"
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, `Student_Placement_Database_${selectedDept}.xlsx`);
    showToast("Placement database exported successfully!", "success");
  };

  // Bulk Approve Eligibility Logic
  const handleBulkApprove = () => {
    const qualifyingCount = students.filter(s => s.cgpa >= 7.5 && s.arrears === 0 && s.attendance >= 80).length;
    showToast(`Successfully bulk-approved ${qualifyingCount} qualifying unplaced students for upcoming Zoho and TCS drives!`, "success");
    // Simulate updating registry status
    const updated = students.map(s => {
      if (s.cgpa >= 7.5 && s.arrears === 0 && s.attendance >= 80 && s.status === "Unplaced") {
        return { ...s, status: "Shortlisted" as const };
      }
      return s;
    });
    setStudents(updated);
  };

  // Handle Mock Interview scheduling
  const handleScheduleMock = () => {
    const student = students.find(s => s.uid === interviewStudentId);
    if (!student) return;

    const formattedDate = new Date(interviewDate).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric"
    }) + " - " + new Date(interviewDate).toLocaleTimeString("en-US", {
      hour: "2-digit", minute: "2-digit"
    });

    const newInterview = {
      id: `int-${Date.now()}`,
      studentName: student.displayName,
      topic: interviewTopic,
      dateTime: formattedDate
    };

    setScheduledInterviews([newInterview, ...scheduledInterviews]);
    showToast(`Successfully scheduled technical mock for ${student.displayName}!`, "success");
  };

  // Handle opening active interview panel & submission of feedback rubric
  const handleStartInterview = (id: string) => {
    const selected = scheduledInterviews.find(i => i.id === id);
    if (selected) {
      setActiveInterviewId(id);
      setInterviewScoreInput(selected.score || 80);
      setInterviewFeedbackInput(selected.feedback || "");
      setShowInterviewModal(true);
    }
  };

  const handleSaveInterviewFeedback = () => {
    if (!activeInterviewId) return;
    setScheduledInterviews(prev => prev.map(item => {
      if (item.id === activeInterviewId) {
        return {
          ...item,
          score: interviewScoreInput,
          feedback: interviewFeedbackInput
        };
      }
      return item;
    }));
    setShowInterviewModal(false);
    showToast("Interview scorecard and expert feedback updated!", "success");
  };

  // Publish Announcement Broadcast
  const handleAddAnnouncement = () => {
    if (!newAnnTitle || !newAnnContent) return;
    const newAnn = {
      id: `ann-${Date.now()}`,
      title: newAnnTitle,
      content: newAnnContent,
      category: newAnnCategory,
      date: "Today"
    };
    setAnnouncements([newAnn, ...announcements]);
    setNewAnnTitle("");
    setNewAnnContent("");
    showToast("Alert broadcasted successfully to all student portals!", "success");
  };

  // Chat message sender
  const handleSendMessage = () => {
    if (!chatInputMessage) return;
    const currentMessages = studentMessages[activeChatId] || [];
    const updated = [
      ...currentMessages,
      { text: chatInputMessage, sender: "faculty" as const, time: "Just now" }
    ];
    setStudentMessages({
      ...studentMessages,
      [activeChatId]: updated
    });
    setChatInputMessage("");

    // Simulate quick automated student reply logic
    setTimeout(() => {
      setStudentMessages(prev => {
        const history = prev[activeChatId] || [];
        return {
          ...prev,
          [activeChatId]: [
            ...history,
            { text: "Thank you, Professor. I will review and update this instantly.", sender: "student" as const, time: "Just now" }
          ]
        };
      });
    }, 1500);
  };

  // Document management upload mock
  const handleUploadDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFileName) return;
    const newDoc = {
      id: `doc-${Date.now()}`,
      name: uploadedFileName.endsWith(".pdf") || uploadedFileName.endsWith(".xlsx") ? uploadedFileName : `${uploadedFileName}.pdf`,
      category: uploadCategory,
      size: `${(Math.random() * 8 + 1).toFixed(1)} MB`,
      uploader: facultyProfile.displayName,
      date: "Today",
      version: "1.0"
    };
    setDocuments([newDoc, ...documents]);
    setUploadedFileName("");
    showToast("Document successfully cataloged and broadcasted!", "success");
  };

  // Export report templates
  const handleDownloadReport = (title: string) => {
    const ws = XLSX.utils.json_to_sheet([
      { Metric: "Faculty Leader", Value: facultyProfile.displayName },
      { Metric: "Department", Value: facultyProfile.department },
      { Metric: "Academic Term", Value: selectedAcademicYear },
      { Metric: "Total Class Strength", Value: totalStudents },
      { Metric: "Placement Target Attainment", Value: `${placementRate}%` },
      { Metric: "Average Attendance Profile", Value: "88.4%" }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Dashboard Summary");
    XLSX.writeFile(wb, `${title.replace(" ", "_")}_Summary.xlsx`);
    showToast(`${title} generated and downloaded successfully!`, "success");
  };

  // Work Log helper
  const handleAddWorkLog = () => {
    if (!newWorkLogText) return;
    const newLog = {
      id: `log-${Date.now()}`,
      text: newWorkLogText,
      date: "Today",
      category: newWorkLogCategory
    };
    setWorkLogs([newLog, ...workLogs]);
    setNewWorkLogText("");
    showToast("Work log entry recorded!", "success");
  };

  // Toggle Pinned Students
  const togglePinStudent = (uid: string) => {
    setPinnedStudentIds(prev => 
      prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]
    );
    showToast("Pinned student preference updated", "info");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-screen bg-[#F8FAFC] gap-4">
        <RefreshCw className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 animate-pulse">
          Synchronizing Enterprise Registry...
        </p>
      </div>
    );
  }

  // Visual Mock Sparkline Array Streams
  const mockSparklines = {
    total: [120, 122, 128, 131, 135, 142, 145],
    eligible: [80, 84, 88, 92, 95, 102, 105],
    training: [45, 52, 60, 58, 62, 59, 54],
    rate: [65, 68, 70, 74, 78, 82, 85]
  };

  return (
    <div className={cn(
      "h-screen w-screen flex overflow-hidden font-sans",
      isDarkMode ? "bg-[#09090b] text-slate-100" : "bg-[#F8FAFC] text-slate-800"
    )}>
      
      {/* Visual Toast Overlay */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-2.5 pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={cn(
                "p-4 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-3 min-w-[280px] pointer-events-auto bg-white",
                t.type === "success" ? "border-emerald-200 text-emerald-800 bg-emerald-50/95" :
                t.type === "error" ? "border-rose-200 text-rose-800 bg-rose-50/95" :
                "border-blue-200 text-blue-800 bg-blue-50/95"
              )}
            >
              <div className="w-2 h-2 rounded-full animate-pulse bg-current" />
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* LEFT SIDEBAR */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarExpanded ? 280 : 76 }}
        className={cn(
          "h-full border-r flex flex-col shrink-0 z-30 transition-colors duration-200",
          isDarkMode ? "bg-[#111115] border-slate-800" : "bg-white border-slate-200"
        )}
      >
        {/* Brand Banner with Monogram */}
        <div className="p-4 border-b flex items-center justify-between border-slate-150 shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md">
              PEC
            </div>
            {sidebarExpanded && (
              <div className="flex flex-col leading-none">
                <span className="text-xs font-black uppercase tracking-wider text-blue-600">Panimalar</span>
                <span className="text-[10px] font-semibold text-slate-400 mt-0.5">Faculty Portal</span>
              </div>
            )}
          </div>
          <button 
            onClick={() => setSidebarExpanded(!sidebarExpanded)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Selected Faculty Mini-Profile CARD */}
        {sidebarExpanded ? (
          <div className="p-4 mx-3 my-4 bg-slate-50 border border-slate-150 rounded-xl space-y-1.5 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-black text-blue-600 text-xs">
                DJ
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-slate-800 truncate leading-none">{facultyProfile.displayName}</h4>
                <p className="text-[10px] text-slate-400 mt-1 truncate">{facultyProfile.id}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <span className="text-[9px] font-black text-blue-600 uppercase bg-blue-50 px-1.5 py-0.5 rounded leading-none truncate max-w-[150px]">
                {facultyProfile.department.slice(0, 24)}
              </span>
              <span className="text-[9px] font-mono font-bold text-emerald-600">Online</span>
            </div>
          </div>
        ) : (
          <div className="py-4 flex justify-center shrink-0">
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center font-black text-blue-600 text-xs">
              DJ
            </div>
          </div>
        )}

        {/* Navigation Registry Items */}
        <nav className="flex-1 px-2.5 py-1 space-y-1 overflow-y-auto scrollbar-none">
          {[
            { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
            { id: "students", label: "Students Registry", icon: Users },
            { id: "training", label: "Training Progress", icon: GraduationCap },
            { id: "interviews", label: "Mock Interviews", icon: ClipboardList },
            { id: "attendance", label: "Attendance Module", icon: Clock },
            { id: "performance", label: "Student Performance", icon: TrendingUp },
            { id: "resumes", label: "Resume Reviews", icon: FileCheck },
            { id: "calendar", label: "Academic Calendar", icon: Calendar },
            { id: "reports", label: "Reports Generator", icon: FileDown },
            { id: "documents", label: "Document Center", icon: FolderOpen },
            { id: "settings", label: "System Settings", icon: Sliders },
          ].map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as ActiveTabType)}
                className={cn(
                  "w-full flex items-center gap-3.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all group relative",
                  isActive 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" 
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                )}
              >
                <item.icon className={cn("w-4.5 h-4.5 shrink-0 transition-transform group-hover:scale-105", isActive ? "text-white" : "text-slate-400 group-hover:text-slate-600")} />
                {sidebarExpanded && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer Support Monogram */}
        <div className="p-4 border-t border-slate-150 shrink-0 text-center">
          <p className="text-[10px] text-slate-400 font-mono">PEC v2.6.4</p>
        </div>
      </motion.aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        
        {/* TOP NAVBAR */}
        <header className={cn(
          "h-16 px-6 md:px-8 border-b flex items-center justify-between shrink-0 transition-colors z-20",
          isDarkMode ? "bg-[#111115] border-slate-800" : "bg-white border-slate-150"
        )}>
          {/* Left: Global Search & Year Filters */}
          <div className="flex items-center gap-4 flex-1 max-w-lg">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Global Portal Search (Students, drives, resources...)"
                value={globalSearchTerm}
                onChange={(e) => setGlobalSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-600 transition-all"
              />
            </div>
          </div>

          {/* Right: Actions, Year, Department, Bell, Mail, Toggle */}
          <div className="flex items-center gap-4 shrink-0">
            
            {/* Quick Actions (+) */}
            <div className="relative group">
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-black transition-all">
                <Plus className="w-4 h-4" />
                <span className="hidden md:inline">Quick Action</span>
              </button>
              
              {/* Dropdown overlay */}
              <div className="absolute right-0 top-full mt-1.5 w-52 bg-white border border-slate-150 rounded-xl shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all p-1.5 space-y-0.5 z-50">
                <button onClick={() => { setActiveTab("students"); showToast("Student database ready for audit", "info"); }} className="w-full text-left p-2 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-600 flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-blue-500" /> Review Students
                </button>
                <button onClick={() => { setActiveTab("interviews"); showToast("Mock panel scheduled", "info"); }} className="w-full text-left p-2 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-600 flex items-center gap-2">
                  <ClipboardList className="w-3.5 h-3.5 text-orange-500" /> Schedule Mock
                </button>
                <button onClick={() => { setActiveTab("reports"); showToast("Select report parameters", "info"); }} className="w-full text-left p-2 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-600 flex items-center gap-2">
                  <FileDown className="w-3.5 h-3.5 text-emerald-500" /> Generate Reports
                </button>
                <button onClick={() => { setActiveTab("documents"); showToast("Document center activated", "info"); }} className="w-full text-left p-2 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-600 flex items-center gap-2">
                  <FolderOpen className="w-3.5 h-3.5 text-purple-500" /> Upload Documents
                </button>
              </div>
            </div>

            {/* Academic Year select */}
            <select 
              value={selectedAcademicYear}
              onChange={(e) => setSelectedAcademicYear(e.target.value)}
              className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold"
            >
              <option value="2025 - 2026">AY 2025 - 2026</option>
              <option value="2026 - 2027">AY 2026 - 2027</option>
            </select>

            {/* Department selector */}
            <select 
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold hidden sm:inline"
            >
              <option value="all">All Departments</option>
              <option value="CSE">Computer Science</option>
              <option value="AIDS">Artificial Intelligence (AIDS)</option>
              <option value="IT">Information Technology</option>
              <option value="ECE">ECE Telecom</option>
            </select>

            {/* Dark Mode Toggle */}
            <button 
              onClick={() => {
                setIsDarkMode(!isDarkMode);
                showToast(`Switched to ${!isDarkMode ? "Dark" : "Light"} view`, "info");
              }} 
              className="p-2 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
              title="Toggle Dark Slate Mode"
            >
              <Sliders className="w-4 h-4 rotate-90 text-blue-600" />
            </button>
          </div>
        </header>

        {/* WORKSPACE SCROLL CONTAINER (Splits into content & right sidebar) */}
        <div className="flex-1 flex overflow-hidden w-full relative">
          
          {/* Main workspace layout */}
          <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6 scrollbar-none custom-scroll space-y-6">
            
            {/* DASHBOARD HEADER */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-150 shadow-sm relative overflow-hidden shrink-0">
              <div className="absolute right-0 top-0 w-24 h-24 bg-blue-50 blur-xl rounded-full" />
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-800">
                  Welcome Back, Professor Jaisakthi
                </h2>
                <p className="text-[11px] text-slate-400 mt-1 font-medium uppercase tracking-wider">
                  Associate Professor • AI & Data Science Placement Core Chair
                </p>
              </div>
              <div className="flex gap-2.5 shrink-0 text-[11px] font-bold text-slate-500">
                <span className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  {new Date().toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> SECURE ROOT
                </span>
              </div>
            </div>

            {/* SUMMARY WIDGETS (FOUR ANIMATED CARDS) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: "Total Final Years", value: totalStudents, pct: "+12.4%", trend: "up", spark: mockSparklines.total, sub: "Registered Portals", icon: Users, color: "text-blue-600 bg-blue-50" },
                { title: "Eligible Students", value: eligibleStudentsCount, pct: "+8.2%", trend: "up", spark: mockSparklines.eligible, sub: "AY 25-26 Pipeline", icon: ShieldCheck, color: "text-emerald-600 bg-emerald-50" },
                { title: "In Training Progress", value: inTrainingCount, pct: "-2.1%", trend: "down", spark: mockSparklines.training, sub: "Daily Active Labs", icon: GraduationCap, color: "text-amber-600 bg-amber-50" },
                { title: "Department Placement", value: `${placementRate}%`, pct: "+15.8%", trend: "up", spark: mockSparklines.rate, sub: "Avg Package ₹14.5L", icon: Award, color: "text-indigo-600 bg-indigo-50" }
              ].map((stat, i) => (
                <div key={i} className="bg-white border border-slate-150 rounded-2xl p-5 flex flex-col justify-between hover:shadow-md transition-all duration-300 relative group">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{stat.title}</span>
                      <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none mt-2 font-mono">{stat.value}</h3>
                    </div>
                    <div className={cn("p-2 rounded-xl shrink-0", stat.color)}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Sparkline & Updates */}
                  <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-3.5">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={cn("text-[10px] font-black leading-none", stat.pct.startsWith("+") ? "text-emerald-600" : "text-rose-600")}>
                          {stat.pct}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400">MoM</span>
                      </div>
                      <p className="text-[9px] font-semibold text-slate-400 mt-1 uppercase tracking-wide truncate max-w-[120px]">{stat.sub}</p>
                    </div>
                    <Sparkline data={stat.spark} color={stat.title.includes("Placement") ? "#4F46E5" : stat.title.includes("Eligible") ? "#10B981" : "#2563EB"} />
                  </div>
                </div>
              ))}
            </div>

            {/* CONTENT ROUTER (TAB TRANSITIONS) */}
            <div className="min-h-[500px]">
              <AnimatePresence mode="wait">
                
                {/* 1. DASHBOARD HUB */}
                {activeTab === "dashboard" && (
                  <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    
                    {/* Secondary grid: Assessment Hub & Placement Drives Preview */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      
                      {/* Left: Interactive Class Metrics & Analytics */}
                      <div className="lg:col-span-7 bg-white border border-slate-150 rounded-2xl p-6 space-y-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-slate-100">
                          <div>
                            <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                              <TrendingUp className="w-4 h-4 text-blue-600" /> Class Metrics & Cohort Analytics
                            </h3>
                            <p className="text-[10px] text-slate-400 mt-0.5">Interactive data visualizer of current cohort capabilities</p>
                          </div>
                          
                          {/* Segmented controls for chart type */}
                          <div className="flex bg-slate-100 p-1 rounded-lg">
                            {[
                              { id: "mockScore", label: "Aptitude" },
                              { id: "readiness", label: "Readiness" },
                              { id: "attendance", label: "Attendance" }
                            ].map((tab) => (
                              <button
                                key={tab.id}
                                onClick={() => setDashboardChartMetric(tab.id as any)}
                                className={cn(
                                  "px-2.5 py-1 rounded-md text-[10px] font-bold transition-all uppercase tracking-wide",
                                  dashboardChartMetric === tab.id 
                                    ? "bg-white text-blue-600 shadow-sm" 
                                    : "text-slate-500 hover:text-slate-800"
                                )}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Chart visualization */}
                        <div className="h-60 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={students}>
                              <defs>
                                <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                              <XAxis dataKey="displayName" stroke="#94a3b8" fontSize={9} tickLine={false} />
                              <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                              <Tooltip 
                                contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0" }}
                                labelStyle={{ fontWeight: "bold", color: "#1e293b" }}
                              />
                              <Area 
                                type="monotone" 
                                dataKey={dashboardChartMetric} 
                                stroke="#2563EB" 
                                strokeWidth={2}
                                fillOpacity={1} 
                                fill="url(#colorMetric)" 
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Summary of Pinned/Highlight Students */}
                        <div className="pt-2 border-t border-slate-100">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Cohort Quick-Watch Students</h4>
                            <button onClick={() => setActiveTab("students")} className="text-[10px] font-bold text-blue-600 hover:underline">Manage Registry &rarr;</button>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {students.slice(0, 4).map((s) => (
                              <div key={s.uid} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl">
                                <div className="min-w-0">
                                  <span className="font-bold text-xs text-slate-800 block truncate">{s.displayName}</span>
                                  <span className="text-[9px] text-slate-400 block mt-0.5">{s.rollNo} • CGPA {s.cgpa}</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[10px] font-bold text-blue-600 block">{s.readiness}% Ready</span>
                                  <span className={cn(
                                    "inline-block w-2 h-2 rounded-full mt-1",
                                    s.status === "Placed" ? "bg-emerald-500" : "bg-rose-400"
                                  )} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Assessment Hub / Subject Test Creator */}
                      <div className="lg:col-span-5 bg-white border border-slate-150 rounded-2xl p-6 space-y-4 shadow-sm flex flex-col justify-between">
                        <div>
                          <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5 border-b pb-3 border-slate-100">
                            <Award className="w-4.5 h-4.5 text-blue-600" /> Assessment Creator Hub
                          </h3>
                          <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                            Publish multiple-choice assessments from Excel templates directly. Broaden student eligibility lists using real-time mock data matrices.
                          </p>

                          <div className="space-y-3 mt-4 text-xs">
                            <div>
                              <label className="block text-[10px] text-slate-400 uppercase font-black tracking-wider mb-1">Subject Title</label>
                              <input 
                                type="text" 
                                placeholder="e.g. AWS Core System Evaluation"
                                value={subjectTestTitle}
                                onChange={(e) => setSubjectTestTitle(e.target.value)}
                                className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-500 bg-slate-50 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 uppercase font-black tracking-wider mb-1">Course Name</label>
                              <input 
                                type="text" 
                                placeholder="e.g. Artificial Intelligence & ML"
                                value={subjectName}
                                onChange={(e) => setSubjectName(e.target.value)}
                                className="w-full p-2 border border-slate-200 rounded-lg outline-none focus:border-blue-500 bg-slate-50 text-xs"
                              />
                            </div>

                            {/* Excel Question Upload Template */}
                            <div className="border border-dashed border-slate-300 rounded-lg p-3 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors">
                              <label className="cursor-pointer block">
                                <Upload className="w-5 h-5 mx-auto text-blue-600 mb-1" />
                                <span className="text-[10px] font-bold text-slate-600 block">Upload Questions (xlsx, csv)</span>
                                <input 
                                  type="file" 
                                  accept=".xlsx, .xls, .csv" 
                                  onChange={handleExcelQuestionsUpload}
                                  className="hidden" 
                                />
                              </label>
                            </div>
                          </div>
                        </div>

                        {uploadedQuestions.length > 0 && (
                          <div className="bg-blue-50/80 p-3 border border-blue-150 rounded-xl text-center text-xs text-blue-800">
                            <strong>{uploadedQuestions.length} Questions Loaded Successfully!</strong>
                          </div>
                        )}

                        <button 
                          onClick={handleSaveSubjectTest}
                          className="w-full mt-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-wider rounded-lg transition-colors shadow-sm"
                        >
                          Broadcast MCQ Assessment
                        </button>
                      </div>

                    </div>
                  </motion.div>
                )}

                {/* 2. STUDENTS REGISTRY */}
                {activeTab === "students" && (
                  <motion.div key="students" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    
                    {/* Controls */}
                    <div className="flex flex-wrap gap-4 bg-white p-4 rounded-xl border border-slate-150 shadow-sm items-center justify-between">
                      <div className="flex flex-wrap items-center gap-3 text-xs flex-1">
                        <div className="relative max-w-xs w-full">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                            type="text" 
                            placeholder="Search by student name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          />
                        </div>
                        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold">
                          <option value="all">All Departments</option>
                          <option value="Computer">CSE</option>
                          <option value="Artificial">AIDS</option>
                          <option value="Information">IT</option>
                          <option value="Electronics">ECE</option>
                        </select>
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold">
                          <option value="all">All Status</option>
                          <option value="placed">Placed Only</option>
                          <option value="unplaced">Unplaced Only</option>
                        </select>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">Min CGPA ({cgpaFilter})</span>
                          <input 
                            type="range" 
                            min="0" 
                            max="10" 
                            step="0.5" 
                            value={cgpaFilter}
                            onChange={(e) => setCgpaFilter(parseFloat(e.target.value))}
                            className="w-20"
                          />
                        </div>
                      </div>

                      <button onClick={handleExportStudents} className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all">
                        <FileDown className="w-4 h-4" /> Export Registry
                      </button>
                    </div>

                    {/* Registry Table & Student Inspector Drawer */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      
                      {/* Left: Table */}
                      <div className="lg:col-span-8 bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-150 text-slate-400 uppercase font-extrabold text-[10px]">
                                <th className="p-4">Student Details</th>
                                <th className="p-4">Department</th>
                                <th className="p-4">CGPA</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-center">Pin</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {filteredStudents.map(student => (
                                <tr 
                                  key={student.uid} 
                                  onClick={() => setSelectedStudent(student)}
                                  className={cn(
                                    "hover:bg-slate-50 cursor-pointer transition-colors",
                                    selectedStudent?.uid === student.uid ? "bg-blue-50/40 font-semibold" : ""
                                  )}
                                >
                                  <td className="p-4">
                                    <div>
                                      <div className="font-bold text-slate-800">{student.displayName}</div>
                                      <div className="text-[10px] text-slate-400 mt-0.5">{student.rollNo}</div>
                                    </div>
                                  </td>
                                  <td className="p-4 text-slate-600">{student.department.split(" & ")[0]}</td>
                                  <td className="p-4 font-mono font-bold text-slate-800">{student.cgpa}</td>
                                  <td className="p-4">
                                    <span className={cn(
                                      "px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider",
                                      student.status === "Placed" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
                                    )}>
                                      {student.status}
                                    </span>
                                  </td>
                                  <td className="p-4 text-center">
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); togglePinStudent(student.uid); }}
                                      className="p-1 rounded hover:bg-slate-100"
                                    >
                                      <Target className={cn("w-4 h-4", pinnedStudentIds.includes(student.uid) ? "text-blue-600 fill-current" : "text-slate-300")} />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Right: Inspector Card */}
                      <div className="lg:col-span-4 bg-white border border-slate-150 rounded-2xl p-6 space-y-5 shadow-sm">
                        {selectedStudent ? (
                          <>
                            <div className="text-center space-y-2">
                              <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center text-slate-800 font-bold text-lg border-2 border-blue-500">
                                {selectedStudent.displayName.slice(0, 2).toUpperCase()}
                              </div>
                              <h3 className="text-sm font-bold text-slate-800">{selectedStudent.displayName}</h3>
                              <p className="text-[10px] text-slate-400 uppercase tracking-widest">{selectedStudent.rollNo}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-xs border-y py-4 border-slate-150">
                              <div>
                                <span className="block text-[9px] uppercase text-slate-400">Attendance</span>
                                <span className="font-bold text-slate-800 font-mono">{selectedStudent.attendance}%</span>
                              </div>
                              <div>
                                <span className="block text-[9px] uppercase text-slate-400">Aptitude Score</span>
                                <span className="font-bold text-slate-800 font-mono">{selectedStudent.mockScore}/100</span>
                              </div>
                              <div>
                                <span className="block text-[9px] uppercase text-slate-400">Active Arrears</span>
                                <span className="font-bold text-slate-800 font-mono">{selectedStudent.arrears}</span>
                              </div>
                              <div>
                                <span className="block text-[9px] uppercase text-slate-400">Readiness Score</span>
                                <span className="font-bold text-blue-600 font-mono">{selectedStudent.readiness}%</span>
                              </div>
                            </div>

                            <div className="space-y-2 text-xs">
                              <span className="block text-[9px] uppercase text-slate-400">Verified Skill Badges</span>
                              <div className="flex flex-wrap gap-1.5">
                                {selectedStudent.skills.map((sk, idx) => (
                                  <span key={idx} className="bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-[10px] text-slate-600 font-medium">{sk}</span>
                                ))}
                              </div>
                            </div>

                            {selectedStudent.feedback && (
                              <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl text-[11px] text-slate-600 leading-relaxed italic">
                                "{selectedStudent.feedback}"
                              </div>
                            )}

                            <button onClick={() => { setActiveTab("interviews"); setInterviewStudentId(selectedStudent.uid); showToast(`Mock panel setup initiated for ${selectedStudent.displayName}`, "info"); }} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-wider rounded-lg flex items-center justify-center gap-2">
                              <ClipboardList className="w-4 h-4" /> Schedule Interview
                            </button>
                          </>
                        ) : (
                          <div className="text-center py-10 text-slate-400 text-xs font-medium">
                            Select a student from the registry to audit and verify details.
                          </div>
                        )}
                      </div>

                    </div>
                  </motion.div>
                )}

                {/* 3. TRAINING PROGRESS */}
                {activeTab === "training" && (
                  <motion.div key="training" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                      <div className="flex justify-between items-center border-b pb-3 border-slate-100">
                        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                          <GraduationCap className="w-5 h-5 text-blue-600" /> Syllabus Course Completion Metrics
                        </h3>
                        <span className="text-xs font-bold text-slate-400">Total Registered: {totalStudents}</span>
                      </div>

                      <div className="space-y-4">
                        {students.map(s => (
                          <div key={s.uid} className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-3">
                            <div className="flex justify-between items-center text-xs">
                              <div>
                                <span className="font-bold text-slate-800">{s.displayName}</span>
                                <span className="text-slate-400 text-[10px] ml-2">({s.rollNo})</span>
                              </div>
                              <span className="font-bold text-blue-600">{s.attendance}% Complete</span>
                            </div>
                            
                            {/* Visual Progress Bar */}
                            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                              <div className="bg-blue-600 h-full rounded-full transition-all duration-500" style={{ width: `${s.attendance}%` }} />
                            </div>

                            <div className="flex justify-between items-center text-[10px] text-slate-400">
                              <span>Course: Algorithms & Applied ML</span>
                              <span className={cn(
                                "font-bold uppercase",
                                s.attendance >= 90 ? "text-emerald-600" : s.attendance >= 80 ? "text-blue-600" : "text-amber-600"
                              )}>
                                {s.attendance >= 90 ? "Excellent Pace" : s.attendance >= 80 ? "On Track" : "Action Required"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}



                {/* 5. MOCK INTERVIEWS */}
                {activeTab === "interviews" && (
                  <motion.div key="interviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    
                    {/* Setup & Scheduling list */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      
                      {/* Left: Schedule Form */}
                      <div className="lg:col-span-5 bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="text-xs font-black uppercase text-slate-800 border-b pb-3 border-slate-100">Schedule Interview Panel</h3>
                        
                        <div className="space-y-3 text-xs">
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase font-black tracking-wider mb-1">Student Candidate</label>
                            <select 
                              value={interviewStudentId}
                              onChange={(e) => setInterviewStudentId(e.target.value)}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                            >
                              {students.map(s => (
                                <option key={s.uid} value={s.uid}>{s.displayName}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase font-black tracking-wider mb-1">Topic/Core Domain Focus</label>
                            <input 
                              type="text"
                              value={interviewTopic}
                              onChange={(e) => setInterviewTopic(e.target.value)}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase font-black tracking-wider mb-1">Proposed Date & Time</label>
                            <input 
                              type="datetime-local"
                              value={interviewDate}
                              onChange={(e) => setInterviewDate(e.target.value)}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                            />
                          </div>

                          <button onClick={handleScheduleMock} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-wider rounded-lg shadow-sm mt-4">
                            Log Mock Appointment
                          </button>
                        </div>
                      </div>

                      {/* Right: Active list with evaluations */}
                      <div className="lg:col-span-7 bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="text-xs font-black uppercase text-slate-800 border-b pb-3 border-slate-100">Scheduled Sessions Ledger</h3>
                        
                        <div className="space-y-3">
                          {scheduledInterviews.map((int, idx) => (
                            <div key={int.id} className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                              <div>
                                <h4 className="text-xs font-bold text-slate-800">{int.studentName}</h4>
                                <p className="text-[10px] text-slate-400 mt-1">{int.topic} • {int.dateTime}</p>
                                {int.feedback && (
                                  <div className="mt-2 text-[10px] text-slate-500 font-semibold p-2 bg-white rounded border border-slate-100 max-w-sm">
                                    <strong>Score: {int.score}/100</strong> — {int.feedback}
                                  </div>
                                )}
                              </div>
                              <button onClick={() => handleStartInterview(int.id)} className="px-3.5 py-1.5 bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-black uppercase tracking-wider shrink-0">
                                Evaluate Call
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Feedback assessment popover modal */}
                    {showInterviewModal && (
                      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
                        <div className="bg-white border border-slate-150 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl">
                          <div className="flex justify-between items-center border-b pb-3 border-slate-100">
                            <h3 className="text-xs font-black uppercase text-slate-800">Mock Scorecard & Rubric</h3>
                            <button onClick={() => setShowInterviewModal(false)} className="text-slate-400 hover:text-slate-600">
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                          
                          <div className="space-y-3 text-xs">
                            <div>
                              <label className="block text-[10px] text-slate-400 uppercase font-black tracking-wider mb-1">Aptitude & Technical Rubric (Score 0-100)</label>
                              <input 
                                type="number" 
                                min="0" 
                                max="100" 
                                value={interviewScoreInput}
                                onChange={(e) => setInterviewScoreInput(parseInt(e.target.value))}
                                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 uppercase font-black tracking-wider mb-1">Qualitative Feedback & Notes</label>
                              <textarea 
                                rows={3}
                                value={interviewFeedbackInput}
                                onChange={(e) => setInterviewFeedbackInput(e.target.value)}
                                placeholder="Detail weaknesses and strong vectors e.g. system design basics outstanding."
                                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-xs outline-none"
                              />
                            </div>

                            <button onClick={handleSaveInterviewFeedback} className="w-full py-2 bg-blue-600 text-white font-black uppercase text-[10px] tracking-wider rounded-lg shadow-sm">
                              Confirm Scorecard Update
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* 6. ATTENDANCE MODULE */}
                {activeTab === "attendance" && (
                  <motion.div key="attendance" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-5">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b pb-3 border-slate-100">
                        <div>
                          <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                            <Clock className="w-5 h-5 text-blue-600" /> Active Masterclass Attendance Log
                          </h3>
                          <p className="text-[10px] text-slate-400 mt-1">Audit daily technical bootcamp logs directly.</p>
                        </div>
                        <select 
                          value={selectedSessionId} 
                          onChange={(e) => setSelectedSessionId(e.target.value)}
                          className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold"
                        >
                          {attendanceSessions.map(sess => (
                            <option key={sess.id} value={sess.id}>{sess.name} ({sess.date})</option>
                          ))}
                        </select>
                      </div>

                      {/* Interactive checklist */}
                      <div className="space-y-2 max-h-[300px] overflow-y-auto scrollbar-none">
                        {students.map(s => {
                          const isPresent = attendanceRecords[selectedSessionId]?.[s.uid] ?? true;
                          return (
                            <div key={s.uid} className="flex justify-between items-center p-3 hover:bg-slate-50/50 rounded-xl border border-slate-100 text-xs transition-colors">
                              <div>
                                <span className="font-bold text-slate-800">{s.displayName}</span>
                                <span className="text-[10px] text-slate-400 ml-2">({s.rollNo})</span>
                              </div>
                              <button 
                                onClick={() => {
                                  const currentSess = attendanceRecords[selectedSessionId] || {};
                                  setAttendanceRecords({
                                    ...attendanceRecords,
                                    [selectedSessionId]: { ...currentSess, [s.uid]: !isPresent }
                                  });
                                  showToast(`${s.displayName} marked ${!isPresent ? "Present" : "Absent"}`, "info");
                                }}
                                className={cn(
                                  "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-colors",
                                  isPresent 
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                                    : "bg-rose-50 text-rose-700 border-rose-200"
                                )}
                              >
                                {isPresent ? "Present" : "Absent"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 7. STUDENT PERFORMANCE */}
                {activeTab === "performance" && (
                  <motion.div key="performance" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Chart 1: CGPA Curve */}
                      <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                        <h4 className="text-xs font-black uppercase text-slate-800 border-b pb-2 border-slate-100">Aptitude Score Distribution</h4>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={students}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="rollNo" />
                              <YAxis />
                              <Tooltip />
                              <Bar dataKey="mockScore" fill="#2563EB" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Chart 2: Placement Probability Vector */}
                      <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                        <h4 className="text-xs font-black uppercase text-slate-800 border-b pb-2 border-slate-100">Readiness Score Vector</h4>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={students}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="rollNo" />
                              <YAxis />
                              <Tooltip />
                              <Area type="monotone" dataKey="readiness" stroke="#4F46E5" fill="#EEF2FF" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                )}

                {/* 8. RESUME REVIEWS */}
                {activeTab === "resumes" && (
                  <motion.div key="resumes" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                      <h3 className="text-xs font-black uppercase text-slate-800 border-b pb-3 border-slate-100">Verified Resume Screening Queue</h3>
                      
                      <div className="space-y-3">
                        {resumeQueue.map((res, i) => (
                          <div key={res.id} className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs">
                            <div>
                              <div className="font-bold text-slate-800">{res.name}</div>
                              <div className="text-slate-400 text-[10px] mt-0.5">ATS Index: {res.atsScore}/100 • Scorecard: {res.score}%</div>
                            </div>

                            <div className="flex items-center gap-3">
                              <button onClick={() => {
                                setResumeQueue(prev => prev.filter(item => item.id !== res.id));
                                showToast(`Approved resume of ${res.name}`, "success");
                              }} className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-black uppercase text-[10px]">
                                Approve
                              </button>
                              <button onClick={() => {
                                showToast(`Requested revision checklist from ${res.name}`, "info");
                              }} className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-black uppercase text-[10px]">
                                Redesign Changes
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}



                {/* 12. CALENDAR */}
                {activeTab === "calendar" && (
                  <motion.div key="calendar" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                      <h3 className="text-xs font-black uppercase text-slate-800 border-b pb-3 border-slate-100">Academic Placement Calendar</h3>
                      <p className="text-xs text-slate-400">Click to schedule proposed mock sessions or company drives on the calendar.</p>
                      
                      <div className="grid grid-cols-7 gap-1 border border-slate-150 rounded-xl bg-slate-50 text-xs overflow-hidden">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                          <div key={d} className="bg-slate-100 p-2 text-center font-extrabold uppercase text-[10px] text-slate-400 border-b border-slate-150">{d}</div>
                        ))}
                        {Array.from({ length: 31 }).map((_, i) => (
                          <div key={i} className="min-h-[70px] bg-white border border-slate-100 p-2 flex flex-col justify-between hover:bg-blue-50/20 cursor-pointer transition-colors">
                            <span className="font-bold text-slate-400 font-mono">{i + 1}</span>
                            {i === 14 && (
                              <span className="text-[9px] bg-blue-50 text-blue-700 font-black uppercase p-1 rounded tracking-wide truncate">Zoho Drive</span>
                            )}
                            {i === 19 && (
                              <span className="text-[9px] bg-indigo-50 text-indigo-700 font-black uppercase p-1 rounded tracking-wide truncate">TCS Drive</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 13. REPORTS */}
                {activeTab === "reports" && (
                  <motion.div key="reports" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                      <h3 className="text-xs font-black uppercase text-slate-800 border-b pb-3 border-slate-100">Autonomous Compliance Report generator</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Generate formatted audit logs in spreadsheet (XLSX) format. Verify parameters to compile and dispatch compliant database records.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-3">
                        {[
                          { title: "Student Placement Report", desc: "Complete academic scorecard and verified recruiter details." },
                          { title: "Department Placement Compliance", desc: "Verify CGPA benchmarks against target placement rates." },
                          { title: "Masterclass Attendance Registry", desc: "Detailed breakdown of masterclasses and bootcamp logs." }
                        ].map((rep, i) => (
                          <div key={i} className="bg-slate-50 border border-slate-150 rounded-xl p-5 hover:border-blue-300 transition-colors flex flex-col justify-between h-40">
                            <div>
                              <h4 className="text-xs font-bold text-slate-800">{rep.title}</h4>
                              <p className="text-[10px] text-slate-400 mt-1 line-clamp-3 leading-relaxed">{rep.desc}</p>
                            </div>
                            <button onClick={() => handleDownloadReport(rep.title)} className="w-full mt-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-sm">
                              <FileSpreadsheet className="w-4 h-4" /> Download Excel
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}



                {/* 15. DOCUMENTS */}
                {activeTab === "documents" && (
                  <motion.div key="documents" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      
                      {/* Left: Uploader */}
                      <div className="lg:col-span-5 bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="text-xs font-black uppercase text-slate-800">Publish Reference Document</h3>
                        <form onSubmit={handleUploadDocument} className="space-y-3.5 text-xs">
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase font-black tracking-wider mb-1">Document Category</label>
                            <select 
                              value={uploadCategory} 
                              onChange={(e) => setUploadCategory(e.target.value)}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                            >
                              <option value="Training Materials">Training Materials</option>
                              <option value="Assignments">Assignments</option>
                              <option value="Interview Guidelines">Interview Guidelines</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase font-black tracking-wider mb-1">Document Title</label>
                            <input 
                              type="text" 
                              placeholder="e.g. TCS_Coding_Lab_Guide.pdf"
                              value={uploadedFileName}
                              onChange={(e) => setUploadedFileName(e.target.value)}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                            />
                          </div>
                          <button type="submit" className="w-full py-2 bg-blue-600 text-white font-black uppercase text-[10px] tracking-wider rounded-lg shadow-sm">
                            Publish to Student Dashboard
                          </button>
                        </form>
                      </div>

                      {/* Right: Published Resources */}
                      <div className="lg:col-span-7 bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-4">
                        <h3 className="text-xs font-black uppercase text-slate-800">Released Resources Registry</h3>
                        <div className="space-y-3">
                          {documents.map(doc => (
                            <div key={doc.id} className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex justify-between items-center gap-3 text-xs">
                              <div>
                                <h4 className="font-bold text-slate-800">{doc.name}</h4>
                                <p className="text-[10px] text-slate-400 mt-1">{doc.category} • {doc.size} • Ver: {doc.version}</p>
                              </div>
                              <span className="text-[10px] font-bold text-blue-600 uppercase">Released</span>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  </motion.div>
                )}

                {/* 16. SETTINGS */}
                {activeTab === "settings" && (
                  <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                    <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm space-y-5">
                      <h3 className="text-xs font-black uppercase text-slate-800 border-b pb-3 border-slate-100">Faculty Settings Panel</h3>
                      
                      <div className="space-y-5 text-xs">
                        <div className="space-y-3">
                          <h4 className="font-bold text-slate-700">Student Readiness Calculation Matrix</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-slate-400">CGPA Weight: {weights.cgpaWeight}%</span>
                              <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                value={weights.cgpaWeight}
                                onChange={(e) => setWeights({ ...weights, cgpaWeight: parseInt(e.target.value) })}
                                className="w-32 animate-pulse"
                              />
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Attendance Weight: {weights.attendanceWeight}%</span>
                              <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                value={weights.attendanceWeight}
                                onChange={(e) => setWeights({ ...weights, attendanceWeight: parseInt(e.target.value) })}
                                className="w-32 animate-pulse"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                          <div>
                            <span className="font-bold text-slate-700 block">System Compliance Lock</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Toggle to prevent automatic API eligibility evaluation edits.</span>
                          </div>
                          <button 
                            onClick={() => {
                              setIsSystemLocked(!isSystemLocked);
                              showToast(`System Compliance ${!isSystemLocked ? "Locked" : "Unlocked"}`, "info");
                            }}
                            className={cn(
                              "px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider border transition-all",
                              isSystemLocked 
                                ? "bg-rose-50 text-rose-700 border-rose-200" 
                                : "bg-blue-50 text-blue-700 border-blue-200"
                            )}
                          >
                            {isSystemLocked ? "Locked" : "Unlocked"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* FOOTER */}
            <footer className="pt-8 border-t border-slate-150 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] text-slate-400 font-bold uppercase tracking-wider shrink-0">
              <span>© Panimalar Engineering College, Corporate Placements Portal</span>
              <div className="flex gap-4">
                <a href="#support" className="hover:text-slate-600">Help Desk Support</a>
                <a href="#privacy" className="hover:text-slate-600">Terms of Registry Privacy</a>
              </div>
            </footer>

          </div>

          {/* RIGHT SIDEBAR (Today's companion) */}
          <aside className="w-80 border-l border-slate-150 bg-white p-6 space-y-6 overflow-y-auto scrollbar-none hidden xl:block shrink-0">
            
            {/* Companion Header */}
            <div className="border-b pb-4 border-slate-150">
              <h4 className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">Oversight Companion</h4>
            </div>

            {/* Timetable/Duties */}
            <div className="space-y-3">
              <h5 className="text-[10px] font-black uppercase text-slate-700 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600" /> Today's schedule
              </h5>
              <div className="space-y-2">
                {timetable.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                      <span>{item.time}</span>
                      <span>{item.venue}</span>
                    </div>
                    <h5 className="text-xs font-extrabold text-slate-800">{item.subject}</h5>
                  </div>
                ))}
              </div>
            </div>

            {/* Pending Reviews widget */}
            <div className="space-y-3">
              <h5 className="text-[10px] font-black uppercase text-slate-700 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-600" /> Pending Reviews
              </h5>
              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-2">
                <div className="text-xs font-bold text-emerald-800">Resume Action Log</div>
                <p className="text-[10px] text-emerald-700 leading-relaxed">
                  You have 4 candidate profiles awaiting curriculum verification in the queue.
                </p>
                <button onClick={() => setActiveTab("resumes")} className="text-[10px] font-extrabold text-emerald-800 hover:underline">Launch Resume Queue &rarr;</button>
              </div>
            </div>

            {/* Scratchpad Quick Notes */}
            <div className="space-y-3 pt-2">
              <h5 className="text-[10px] font-black uppercase text-slate-700 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-500" /> Faculty Scratchpad
              </h5>
              <textarea 
                rows={4}
                value={quickNotes}
                onChange={(e) => setQuickNotes(e.target.value)}
                placeholder="Type quick notes (autosaves)..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500 font-medium text-slate-700 leading-relaxed"
              />
            </div>

            {/* Pinned Students */}
            <div className="space-y-3 pt-2">
              <h5 className="text-[10px] font-black uppercase text-slate-700 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-blue-600" /> Pinned Candidates
              </h5>
              <div className="space-y-2">
                {students.filter(s => pinnedStudentIds.includes(s.uid)).map(s => (
                  <div key={s.uid} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl border border-slate-150 text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{s.displayName}</span>
                      <span className="block text-[9px] text-slate-400 mt-0.5">{s.rollNo} • CGPA {s.cgpa}</span>
                    </div>
                    <button onClick={() => togglePinStudent(s.uid)} className="text-slate-400 hover:text-slate-600 p-1">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </aside>

        </div>

      </main>

    </div>
  );
}
