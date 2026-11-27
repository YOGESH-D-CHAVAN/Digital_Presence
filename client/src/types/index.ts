export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PortfolioData {
  hero: {
    greeting: string;
    name: string;
    description: string;
    consultingText: string;
    subtext: string;
    badgeValue: string;
    badgeLabel: string;
    heroImageUrl?: string;
  };
  about: {
    title: string;
    subtitle: string;
    description: string;
    signatureName: string;
    cvUrl: string;
    socials: {
      twitter: string;
      instagram: string;
      facebook: string;
    };
    attributes: Array<{
      label: string;
      value: string;
      isPill: boolean;
    }>;
    metrics: Array<{
      percentage: number;
      label: string;
    }>;
  };
}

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

export interface AnalyticsData {
  summary: {
    totalVisits: number;
    uniqueVisitors: number;
    totalDownloads: number;
    totalResources: number;
    totalAchievements: number;
    totalTags: number;
    cloudinaryConfigured: boolean;
  };
  downloadLogs: DownloadLog[];
  visitLogs: VisitLog[];
}

export interface HealthStatus {
  status: string;
  uptime: number;
  timestamp: string;
  environment: string;
}
