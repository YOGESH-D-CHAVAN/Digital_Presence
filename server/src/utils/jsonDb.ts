import fs from "fs";
import path from "path";
import { PortfolioData, initialPortfolioData } from "../models/portfolio.model";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  imageUrl: string;
  cloudinaryPublicId?: string;
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  tags: string[];
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  cloudinaryPublicId?: string;
  downloadsCount: number;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  tag: string;
  isPinned: boolean;
  createdAt: string;
}

export interface Publication {
  id: string;
  title: string;
  authors: string;
  journal: string;
  year: string;
  doiUrl: string;
  abstract: string;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  type: "contact" | "resource_request" | "office_hours";
  preferredSlot?: string;
  status: "new" | "reviewed";
  createdAt: string;
}

export interface DownloadLog {
  id: string;
  resourceId: string;
  resourceTitle: string;
  studentName: string;
  studentEmail: string;
  rollNumber?: string;
  ipAddress: string;
  userAgent: string;
  downloadedAt: string;
}

export interface VisitLog {
  id: string;
  page: string;
  ipAddress: string;
  userAgent: string;
  referrer: string;
  visitedAt: string;
}

export interface DatabaseSchema {
  portfolio: PortfolioData;
  achievements: Achievement[];
  tags: Tag[];
  resources: Resource[];
  announcements: Announcement[];
  publications: Publication[];
  inquiries: Inquiry[];
  downloadLogs: DownloadLog[];
  visitLogs: VisitLog[];
}

const DATA_DIR = path.resolve(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const defaultData: DatabaseSchema = {
  portfolio: initialPortfolioData,
  achievements: [
    {
      id: "ach-1",
      title: "Outstanding Training & Placement Leadership Award",
      description:
        "Felicitated at the Annual Industry-Academia Summit for achieving record campus placement drives and mentoring students into top multinational companies.",
      category: "Felicitation",
      date: "2026-08-15",
      imageUrl: "/images/hero-portrait-circle.png",
      createdAt: new Date().toISOString(),
    },
    {
      id: "ach-2",
      title: "Keynote Speaker – Campus-to-Corporate Readiness Conclave",
      description:
        "Invited to address 500+ engineering and management students on resume engineering, technical interview strategies, and emerging industry skillsets.",
      category: "Achievement",
      date: "2026-05-22",
      imageUrl: "/images/hero-portrait-circle.png",
      createdAt: new Date().toISOString(),
    },
  ],
  tags: [
    { id: "tag-1", name: "Aptitude Prep", slug: "aptitude-prep", createdAt: new Date().toISOString() },
    { id: "tag-2", name: "DSA & Coding", slug: "dsa-coding", createdAt: new Date().toISOString() },
    { id: "tag-3", name: "Interview Guide", slug: "interview-guide", createdAt: new Date().toISOString() },
    { id: "tag-4", name: "Resume Templates", slug: "resume-templates", createdAt: new Date().toISOString() },
    { id: "tag-5", name: "Company Drives", slug: "company-drives", createdAt: new Date().toISOString() },
  ],
  resources: [
    {
      id: "res-1",
      title: "Campus Placement Quantitative Aptitude & Logical Reasoning Kit",
      description:
        "Complete placement preparation notes covering percentages, permutations, probability, and company-specific aptitude patterns.",
      tags: ["Aptitude Prep", "Company Drives"],
      fileUrl: "/api/resources/sample/aptitude-kit.pdf",
      fileName: "Placement_Aptitude_Prep_Kit.pdf",
      fileType: "PDF",
      fileSize: 2457600,
      downloadsCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: "res-2",
      title: "HR & Technical Interview Questions + ATS Resume Guide",
      description:
        "Curated 100+ most-asked HR and technical interview questions along with ATS-friendly resume guidelines for final-year students.",
      tags: ["Interview Guide", "Resume Templates"],
      fileUrl: "/api/resources/sample/interview-resume-guide.pdf",
      fileName: "HR_Technical_Interview_Guide.pdf",
      fileType: "PDF",
      fileSize: 1843200,
      downloadsCount: 0,
      createdAt: new Date().toISOString(),
    },
  ],
  announcements: [
    {
      id: "ann-1",
      title: "2026 Campus Placement Drive Preparation Batch Starts Monday",
      message:
        "Final-year and pre-final-year students are advised to download the updated Aptitude Kit and ATS Resume Guide from the Resources section.",
      tag: "Placement Notice",
      isPinned: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "ann-2",
      title: "One-on-One Mock Interviews & Resume Review (Mon & Thu)",
      message:
        "Book a 15-minute T&P mentoring slot using the Office Hours form below for personalized resume feedback and mock interview practice.",
      tag: "Mentoring",
      isPinned: false,
      createdAt: new Date().toISOString(),
    },
  ],
  publications: [
    {
      id: "pub-1",
      title: "Bridging the Industry-Academia Skill Gap through Structured Campus Training",
      authors: "Mr. Rushikesh Bhalerao, Dr. A. Kulkarni",
      journal: "Journal of Engineering Education & Career Readiness",
      year: "2026",
      doiUrl: "https://doi.org/10.1109/example.2026.001",
      abstract:
        "A comprehensive framework evaluating how structured aptitude bootcamps, mock interviews, and industry-aligned capstone projects boost undergraduate placement outcomes.",
      createdAt: new Date().toISOString(),
    },
    {
      id: "pub-2",
      title: "Data-Driven Employability Assessment Models for Technical Graduates",
      authors: "Mr. Rushikesh Bhalerao, S. Deshmukh",
      journal: "International Conference on Talent & Workforce Analytics",
      year: "2025",
      doiUrl: "https://doi.org/10.1145/example.2025.042",
      abstract:
        "An empirical study analyzing placement readiness indicators across 1,200+ engineering graduates to personalize pre-placement training.",
      createdAt: new Date().toISOString(),
    },
  ],
  inquiries: [],
  downloadLogs: [],
  visitLogs: [],
};

function ensureDbExists(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), "utf-8");
  }
}

export function readDb(): DatabaseSchema {
  ensureDbExists();
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
  return {
    ...defaultData,
    ...parsed,
    announcements: parsed.announcements ?? defaultData.announcements,
    publications: parsed.publications ?? defaultData.publications,
    inquiries: parsed.inquiries ?? [],
    downloadLogs: parsed.downloadLogs ?? [],
    visitLogs: parsed.visitLogs ?? [],
  };
}

export function writeDb(data: DatabaseSchema): void {
  ensureDbExists();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}
