import { UserProfile } from "../types";

export interface MockStudent {
  uid: string;
  displayName: string;
  rollNo: string;
  department: string;
  cgpa: number;
  arrears: number;
  year: number;
  skills: string[];
  resumeUrl: string;
  status: "Placed" | "Unplaced" | "Shortlisted";
  company?: string;
  package?: string;
  attendance: number;
  mockScore: number;
  readiness: number; // 0-100
  feedback?: string;
}

export const DEFAULT_MOCK_STUDENTS: MockStudent[] = [
  {
    uid: "stud-1",
    displayName: "Mageshwaran S S",
    rollNo: "21CSE105",
    department: "Computer Science & Engineering",
    cgpa: 9.12,
    arrears: 0,
    year: 4,
    skills: ["React", "Go", "Kubernetes", "Algorithms", "System Design"],
    resumeUrl: "https://example.com/resumes/mageshwaran.pdf",
    status: "Placed",
    company: "Amazon AWS",
    package: "₹32.0 LPA",
    attendance: 96,
    mockScore: 92,
    readiness: 95,
    feedback: "Exceptional system design skills. Very strong communication in coding loops."
  },
  {
    uid: "stud-2",
    displayName: "Divya Bharathi R",
    rollNo: "21AIDS045",
    department: "Artificial Intelligence & Data Science",
    cgpa: 9.35,
    arrears: 0,
    year: 4,
    skills: ["Python", "TensorFlow", "NLP", "Machine Learning"],
    resumeUrl: "https://example.com/resumes/divya.pdf",
    status: "Placed",
    company: "Microsoft India",
    package: "₹28.0 LPA",
    attendance: 98,
    mockScore: 95,
    readiness: 97,
    feedback: "Outstanding mathematical foundation. Easily cracked NLP design interviews."
  },
  {
    uid: "stud-3",
    displayName: "Aravindhan K",
    rollNo: "21CSE014",
    department: "Computer Science & Engineering",
    cgpa: 8.85,
    arrears: 0,
    year: 4,
    skills: ["Java", "Spring Boot", "MySQL", "Docker", "REST APIs"],
    resumeUrl: "https://example.com/resumes/aravindhan.pdf",
    status: "Placed",
    company: "Zoho Corporation",
    package: "₹12.0 LPA",
    attendance: 92,
    mockScore: 85,
    readiness: 89,
    feedback: "Solid backend concepts. Practical knowledge of Spring boot is highly commendable."
  },
  {
    uid: "stud-4",
    displayName: "Sanjay Kumar M",
    rollNo: "22IT112",
    department: "Information Technology",
    cgpa: 7.95,
    arrears: 0,
    year: 3,
    skills: ["JavaScript", "HTML/CSS", "Python", "React Native"],
    resumeUrl: "https://example.com/resumes/sanjay.pdf",
    status: "Shortlisted",
    company: "TCS Digital",
    package: "₹7.2 LPA",
    attendance: 88,
    mockScore: 78,
    readiness: 82,
    feedback: "Strong core JavaScript. Needs slight refinement in algorithms complexity analysis."
  },
  {
    uid: "stud-5",
    displayName: "Deepika S",
    rollNo: "21ECE089",
    department: "Electronics & Communication",
    cgpa: 8.21,
    arrears: 1,
    year: 4,
    skills: ["C++", "Embedded Systems", "Verilog", "Microcontrollers"],
    resumeUrl: "https://example.com/resumes/deepika.pdf",
    status: "Unplaced",
    attendance: 85,
    mockScore: 70,
    readiness: 72,
    feedback: "Embedded systems logic is great. Needs preparation for SQL and database concepts."
  },
  {
    uid: "stud-6",
    displayName: "Logeshwaran V",
    rollNo: "22CSE201",
    department: "Computer Science & Engineering",
    cgpa: 6.85,
    arrears: 2,
    year: 3,
    skills: ["Java", "HTML/CSS", "MySQL"],
    resumeUrl: "https://example.com/resumes/logeshwaran.pdf",
    status: "Unplaced",
    attendance: 75,
    mockScore: 55,
    readiness: 52,
    feedback: "Needs severe practice on data structures. Suggested to attend daily problem solving lab sessions."
  },
  {
    uid: "stud-7",
    displayName: "Haritha Shree K",
    rollNo: "21IT054",
    department: "Information Technology",
    cgpa: 8.45,
    arrears: 0,
    year: 4,
    skills: ["React.js", "Node.js", "Express", "MongoDB"],
    resumeUrl: "https://example.com/resumes/haritha.pdf",
    status: "Shortlisted",
    company: "Astraea Software",
    package: "₹6.5 LPA",
    attendance: 90,
    mockScore: 82,
    readiness: 85,
    feedback: "Polished full stack developer. Very proactive in presenting her portfolio projects."
  }
];

export interface MockDrive {
  id: string;
  companyName: string;
  role: string;
  ctc: string;
  minCGPA: number;
  maxArrears: number;
  allowedDepts: string[];
  status: "Upcoming" | "Past" | "Active";
  date: string;
  type: string; // "Dream Drive" | "Super Dream" | "Regular Premium"
  applicantsCount: number;
  shortlistedCount: number;
  hrContact: string;
}

export const DEFAULT_MOCK_DRIVES: MockDrive[] = [
  {
    id: "drive-1",
    companyName: "Zoho Corporation",
    role: "Software Developer (MTS)",
    ctc: "₹8.5 - 12.0 LPA",
    minCGPA: 7.5,
    maxArrears: 0,
    allowedDepts: ["CSE", "IT", "ECE", "AIDS"],
    status: "Active",
    date: "2026-07-15",
    type: "Super Dream",
    applicantsCount: 48,
    shortlistedCount: 12,
    hrContact: "Anitha R (anitha.r@zoho.com)"
  },
  {
    id: "drive-2",
    companyName: "TCS Digital",
    role: "Systems Engineer (Digital Premium)",
    ctc: "₹7.2 - 9.0 LPA",
    minCGPA: 8.0,
    maxArrears: 0,
    allowedDepts: ["CSE", "IT", "ECE", "AIDS", "EEE"],
    status: "Active",
    date: "2026-07-20",
    type: "Dream Drive",
    applicantsCount: 65,
    shortlistedCount: 15,
    hrContact: "Karthikeyan S (karthikeyan.s@tcs.com)"
  },
  {
    id: "drive-3",
    companyName: "Microsoft India",
    role: "Software Engineering Intern / FTE",
    ctc: "₹28.0 - 32.0 LPA",
    minCGPA: 8.5,
    maxArrears: 0,
    allowedDepts: ["CSE", "IT", "AIDS"],
    status: "Upcoming",
    date: "2026-08-02",
    type: "Super Dream",
    applicantsCount: 30,
    shortlistedCount: 0,
    hrContact: "Neha Sharma (neha.sharma@microsoft.com)"
  },
  {
    id: "drive-4",
    companyName: "Astraea Software",
    role: "Junior Web Architect",
    ctc: "₹6.5 LPA",
    minCGPA: 7.0,
    maxArrears: 1,
    allowedDepts: ["CSE", "IT", "ECE"],
    status: "Past",
    date: "2026-06-25",
    type: "Regular Premium",
    applicantsCount: 120,
    shortlistedCount: 32,
    hrContact: "Prakash Raj (prakash@astraea.io)"
  }
];

export interface MockRecentActivity {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "announcement" | "drive" | "student" | "coordination";
}

export const DEFAULT_MOCK_ACTIVITIES: MockRecentActivity[] = [
  {
    id: "act-1",
    title: "AWS Shortlist Released",
    description: "Amazon AWS released the official shortlist. 3 students from PEC secured offers.",
    time: "2 hours ago",
    type: "drive"
  },
  {
    id: "act-2",
    title: "New Mock Schedule Configured",
    description: "Faculty assigned Panel B for ECE student resume verification & interview loops.",
    time: "4 hours ago",
    type: "student"
  },
  {
    id: "act-3",
    title: "Zoho Drive Criteria Updated",
    description: "Zoho Corporation updated the minimum CGPA eligibility requirement from 7.0 to 7.5.",
    time: "1 day ago",
    type: "drive"
  },
  {
    id: "act-4",
    title: "Timetable Broadcast Sent",
    description: "Daily Aptitude & Coding Masterclass schedule sent to 4th year student channels.",
    time: "2 days ago",
    type: "announcement"
  }
];

export interface MockAssignedDuty {
  id: string;
  role: string;
  description: string;
  status: "Active" | "Completed";
  timeline: string;
}

export const DEFAULT_ASSIGNED_DUTIES: MockAssignedDuty[] = [
  {
    id: "duty-1",
    role: "Mock Interview Panel B Lead",
    description: "Conduct Mock Technical Interviews & assess DSA competence for CSE/AIDS students.",
    status: "Active",
    timeline: "Mon, Wed (01:30 PM - 03:30 PM)"
  },
  {
    id: "duty-2",
    role: "Resume Verification - ECE",
    description: "Verify credentials, CGPA, and project URLs for final year ECE placement registrants.",
    status: "Active",
    timeline: "Ongoing • Target: July 10"
  },
  {
    id: "duty-3",
    role: "Cognizant PPT Coordinator",
    description: "Manage pre-placement talk arrangements in Dr. Jaisakthi Auditorium.",
    status: "Completed",
    timeline: "June 28 • Dr. Jaisakthi Auditorium"
  }
];

export interface MockTimetableItem {
  id: string;
  day: string;
  time: string;
  subject: string;
  venue: string;
  type: "Training" | "Academic" | "Mock Session";
}

export const DEFAULT_TIMETABLE: MockTimetableItem[] = [
  { id: "t-1", day: "Monday", time: "09:00 AM - 11:00 AM", subject: "Data Structures & Algorithms Masterclass", venue: "Coding Lab Block 3", type: "Training" },
  { id: "t-2", day: "Monday", time: "01:30 PM - 03:30 PM", subject: "Mock Interview Panel Reviews", venue: "CSE Sem Hall 1", type: "Mock Session" },
  { id: "t-3", day: "Wednesday", time: "11:15 AM - 01:15 PM", subject: "Aptitude Diagnostics & Logic Puzzles", venue: "IT lab block 2", type: "Training" },
  { id: "t-4", day: "Thursday", time: "02:00 PM - 04:00 PM", subject: "Object Oriented Programming (Java/C++)", venue: "LH-402 Main block", type: "Academic" }
];
