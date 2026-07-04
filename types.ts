export type UserRole = "STUDENT" | "FACULTY" | "ADMIN";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  rollNo?: string;
  department?: string;
  batch?: string;
  photoURL?: string;
  bio?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  designation?: string;
  socials?: {
    linkedin?: string;
    github?: string;
    portfolio?: string;
  };
  expertise?: string[];
  academic?: {
    cgpa: number;
    arrears: number;
    year: number;
    resumeUrl?: string;
    skills: string[];
  };
  stats?: {
    codingScore: number;
    aptitudeScore: number;
    attendance: number;
    githubActivity: number;
    placementProbability: number;
    problemsSolved: number;
    streak: number;
    rank?: number;
    isFlagged?: boolean;
    flaggedAt?: any;
    status?: string;
  };
  updatedAt?: any;
  createdAt?: any;
}

export interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  baseCode: {
    c?: string;
    java?: string;
    python?: string;
  };
  testCases: {
    input: string;
    expectedOutput: string;
  }[];
}

export interface TestQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index 0-3
}

export interface SubjectTest {
  id: string;
  title: string;
  facultyId: string;
  facultyName: string;
  subject: string;
  questions: TestQuestion[];
  createdAt: any;
}

export interface FacultyResource {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string;
  type: "PDF" | "Video" | "Article" | "Doc";
  facultyId: string;
  facultyName: string;
  createdAt: any;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  contactPerson: string;
  email: string;
  website: string;
  hiringHistory: string;
  logo: string;
  logoUrl?: string;
  createdAt: any;
}

export interface JobPosting {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  description: string;
  requirements: string[];
  package: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
  type: "DREAM" | "NORMAL";
  createdAt: any;
}

export interface PlacementSchedule {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  date: any;
  type: "Assessment" | "Technical Interview" | "HR Interview" | "Campus Drive";
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
  rounds: string[];
  createdAt: any;
}

export interface PlacementDrive {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  jdUrl?: string;
  description: string;
  package: number; // in LPA
  eligibility: {
    minCGPA: number;
    maxArrears: number;
    allowedDepartments: string[];
  };
  status: "DRAFT" | "OPEN" | "CLOSED" | "COMPLETED";
  registeredStudents: string[]; // UIDs
  date: any;
  createdAt: any;
}

export interface SystemConfig {
  id: "ai_logic";
  weights: {
    coding: number;
    aptitude: number;
    academic: number;
    attendance: number;
  };
  resumeKeywords: string[];
  dreamOfferMinPackage: number;
  isSystemLocked: boolean;
  lockedMessage?: string;
  updatedAt: any;
}
