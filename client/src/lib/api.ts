import {
  ApiResponse,
  HealthStatus,
  PortfolioData,
  Achievement,
  Tag,
  Resource,
  Announcement,
  Publication,
  Inquiry,
  AnalyticsData,
} from "../types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

export function resolveAssetUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/api/")) return `${BACKEND_ORIGIN}${url}`;
  return url;
}

async function handleJsonResponse<T>(response: Response): Promise<T> {
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(json?.message || response.statusText || "Request failed");
  }
  return json as T;
}

export async function fetchHealth(): Promise<ApiResponse<HealthStatus>> {
  const res = await fetch(`${API_BASE_URL}/health`, { cache: "no-store" });
  return handleJsonResponse(res);
}

// Portfolio
export async function fetchPortfolio(): Promise<ApiResponse<PortfolioData>> {
  const res = await fetch(`${API_BASE_URL}/portfolio`, { cache: "no-store" });
  return handleJsonResponse(res);
}

export async function updatePortfolio(
  token: string,
  data: Partial<PortfolioData>
): Promise<ApiResponse<PortfolioData>> {
  const res = await fetch(`${API_BASE_URL}/portfolio`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return handleJsonResponse(res);
}

export async function uploadPortrait(
  token: string,
  formData: FormData
): Promise<ApiResponse<PortfolioData>> {
  const res = await fetch(`${API_BASE_URL}/portfolio/portrait`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return handleJsonResponse(res);
}

export async function uploadCv(
  token: string,
  formData: FormData
): Promise<ApiResponse<PortfolioData>> {
  const res = await fetch(`${API_BASE_URL}/portfolio/cv`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return handleJsonResponse(res);
}

// Auth
export async function adminLogin(
  username: string,
  password: string
): Promise<ApiResponse<{ token: string; username: string }>> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return handleJsonResponse(res);
}

export async function verifyAdminToken(
  token: string
): Promise<ApiResponse<{ username: string }>> {
  const res = await fetch(`${API_BASE_URL}/auth/verify`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  return handleJsonResponse(res);
}

// Achievements
export async function fetchAchievements(): Promise<ApiResponse<Achievement[]>> {
  const res = await fetch(`${API_BASE_URL}/achievements`, { cache: "no-store" });
  return handleJsonResponse(res);
}

export async function createAchievement(
  token: string,
  formData: FormData
): Promise<ApiResponse<Achievement>> {
  const res = await fetch(`${API_BASE_URL}/achievements`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return handleJsonResponse(res);
}

export async function deleteAchievement(
  token: string,
  id: string
): Promise<ApiResponse<Achievement>> {
  const res = await fetch(`${API_BASE_URL}/achievements/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJsonResponse(res);
}

// Tags
export async function fetchTags(): Promise<ApiResponse<Tag[]>> {
  const res = await fetch(`${API_BASE_URL}/tags`, { cache: "no-store" });
  return handleJsonResponse(res);
}

export async function createTag(
  token: string,
  name: string
): Promise<ApiResponse<Tag>> {
  const res = await fetch(`${API_BASE_URL}/tags`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });
  return handleJsonResponse(res);
}

export async function deleteTag(
  token: string,
  id: string
): Promise<ApiResponse<Tag>> {
  const res = await fetch(`${API_BASE_URL}/tags/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJsonResponse(res);
}

// Resources
export async function fetchResources(
  tag?: string,
  search?: string
): Promise<ApiResponse<Resource[]>> {
  const params = new URLSearchParams();
  if (tag && tag !== "all") params.set("tag", tag);
  if (search) params.set("search", search);
  const qs = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_BASE_URL}/resources${qs}`, { cache: "no-store" });
  return handleJsonResponse(res);
}

export async function createResource(
  token: string,
  formData: FormData
): Promise<ApiResponse<Resource>> {
  const res = await fetch(`${API_BASE_URL}/resources`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return handleJsonResponse(res);
}

export async function deleteResource(
  token: string,
  id: string
): Promise<ApiResponse<Resource>> {
  const res = await fetch(`${API_BASE_URL}/resources/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJsonResponse(res);
}

export async function recordResourceDownload(
  id: string,
  payload: { studentName: string; studentEmail: string; rollNumber?: string }
): Promise<
  ApiResponse<{ fileUrl: string; fileName: string; downloadsCount: number }>
> {
  const res = await fetch(`${API_BASE_URL}/resources/${id}/download`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleJsonResponse(res);
}

// Announcements
export async function fetchAnnouncements(): Promise<ApiResponse<Announcement[]>> {
  const res = await fetch(`${API_BASE_URL}/announcements`, { cache: "no-store" });
  return handleJsonResponse(res);
}

export async function createAnnouncement(
  token: string,
  payload: { title: string; message: string; tag: string; isPinned: boolean }
): Promise<ApiResponse<Announcement>> {
  const res = await fetch(`${API_BASE_URL}/announcements`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleJsonResponse(res);
}

export async function deleteAnnouncement(
  token: string,
  id: string
): Promise<ApiResponse<Announcement>> {
  const res = await fetch(`${API_BASE_URL}/announcements/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJsonResponse(res);
}

// Publications
export async function fetchPublications(): Promise<ApiResponse<Publication[]>> {
  const res = await fetch(`${API_BASE_URL}/publications`, { cache: "no-store" });
  return handleJsonResponse(res);
}

export async function createPublication(
  token: string,
  payload: Omit<Publication, "id" | "createdAt">
): Promise<ApiResponse<Publication>> {
  const res = await fetch(`${API_BASE_URL}/publications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleJsonResponse(res);
}

export async function deletePublication(
  token: string,
  id: string
): Promise<ApiResponse<Publication>> {
  const res = await fetch(`${API_BASE_URL}/publications/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJsonResponse(res);
}

// Inquiries (Contact, Office Hours, Resource Requests)
export async function submitInquiry(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
  type: "contact" | "resource_request" | "office_hours";
  preferredSlot?: string;
}): Promise<ApiResponse<Inquiry>> {
  const res = await fetch(`${API_BASE_URL}/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleJsonResponse(res);
}

export async function fetchInquiries(
  token: string
): Promise<ApiResponse<Inquiry[]>> {
  const res = await fetch(`${API_BASE_URL}/inquiries`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  return handleJsonResponse(res);
}

export async function updateInquiryStatus(
  token: string,
  id: string,
  status: "new" | "reviewed"
): Promise<ApiResponse<Inquiry>> {
  const res = await fetch(`${API_BASE_URL}/inquiries/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  return handleJsonResponse(res);
}

export async function deleteInquiry(
  token: string,
  id: string
): Promise<ApiResponse<Inquiry>> {
  const res = await fetch(`${API_BASE_URL}/inquiries/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJsonResponse(res);
}

// Analytics
export async function trackVisit(page: string): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/analytics/visit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        page,
        referrer: typeof document !== "undefined" ? document.referrer || "Direct" : "Direct",
      }),
    });
  } catch {
    // Silent fail
  }
}

export async function fetchAnalytics(
  token: string
): Promise<ApiResponse<AnalyticsData>> {
  const res = await fetch(`${API_BASE_URL}/analytics`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  return handleJsonResponse(res);
}
