"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  adminLogin,
  verifyAdminToken,
  fetchHealth,
  fetchAnalytics,
  fetchAchievements,
  createAchievement,
  deleteAchievement,
  fetchTags,
  createTag,
  deleteTag,
  fetchResources,
  createResource,
  deleteResource,
  fetchPortfolio,
  updatePortfolio,
  uploadPortrait,
  uploadCv,
  fetchAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  fetchPublications,
  createPublication,
  deletePublication,
  fetchInquiries,
  updateInquiryStatus,
  deleteInquiry,
  resolveAssetUrl,
} from "../../lib/api";
import {
  AnalyticsData,
  Achievement,
  Tag,
  Resource,
  PortfolioData,
  Announcement,
  Publication,
  Inquiry,
} from "../../types";

type AdminTab =
  | "analytics"
  | "inbox"
  | "achievements"
  | "resources"
  | "tags"
  | "notices"
  | "profile";

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  const [statusMsg, setStatusMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);

  // Achievement Form
  const [achTitle, setAchTitle] = useState("");
  const [achDesc, setAchDesc] = useState("");
  const [achCategory, setAchCategory] = useState("Felicitation");
  const [achDate, setAchDate] = useState(new Date().toISOString().split("T")[0]);
  const [achFile, setAchFile] = useState<File | null>(null);
  const [achSubmitting, setAchSubmitting] = useState(false);

  // Resource Form
  const [resTitle, setResTitle] = useState("");
  const [resDesc, setResDesc] = useState("");
  const [resTags, setResTags] = useState<string[]>([]);
  const [resFile, setResFile] = useState<File | null>(null);
  const [resSubmitting, setResSubmitting] = useState(false);

  // Tag Form
  const [newTagName, setNewTagName] = useState("");
  const [tagSubmitting, setTagSubmitting] = useState(false);

  // Announcement Form
  const [annTitle, setAnnTitle] = useState("");
  const [annMsg, setAnnMsg] = useState("");
  const [annTag, setAnnTag] = useState("Placement Notice");
  const [annPinned, setAnnPinned] = useState(true);
  const [annSubmitting, setAnnSubmitting] = useState(false);

  // Publication Form
  const [pubTitle, setPubTitle] = useState("");
  const [pubAuthors, setPubAuthors] = useState("");
  const [pubJournal, setPubJournal] = useState("");
  const [pubYear, setPubYear] = useState("2026");
  const [pubDoi, setPubDoi] = useState("");
  const [pubAbstract, setPubAbstract] = useState("");
  const [pubSubmitting, setPubSubmitting] = useState(false);

  // Profile Media Uploads
  const [portraitFile, setPortraitFile] = useState<File | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);

  const notify = (msg: string) => {
    setErrorMsg("");
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 4000);
  };

  const showError = (err: unknown, fallback = "Backend request failed") => {
    setStatusMsg("");
    setErrorMsg(err instanceof Error ? err.message : fallback);
  };

  const checkBackend = async () => {
    try {
      await fetchHealth();
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  };

  const loadAdminData = async (authToken: string) => {
    setRefreshing(true);
    try {
      await checkBackend();
      const [ana, ach, tagList, resList, port, ann, pub, inq] = await Promise.all([
        fetchAnalytics(authToken),
        fetchAchievements(),
        fetchTags(),
        fetchResources(),
        fetchPortfolio(),
        fetchAnnouncements(),
        fetchPublications(),
        fetchInquiries(authToken),
      ]);
      if (ana?.data) setAnalytics(ana.data);
      if (ach?.data) setAchievements(ach.data);
      if (tagList?.data) setTags(tagList.data);
      if (resList?.data) setResources(resList.data);
      if (port?.data) setPortfolio(port.data);
      if (ann?.data) setAnnouncements(ann.data);
      if (pub?.data) setPublications(pub.data);
      if (inq?.data) setInquiries(inq.data);
    } catch (err) {
      showError(err, "Could not load data from Node.js backend (http://localhost:5000).");
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    checkBackend();
    const saved = localStorage.getItem("prof_admin_token");
    if (!saved) {
      setCheckingAuth(false);
      return;
    }
    verifyAdminToken(saved)
      .then(() => {
        setToken(saved);
        return loadAdminData(saved);
      })
      .catch(() => {
        localStorage.removeItem("prof_admin_token");
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await adminLogin(username, password);
      if (res.data?.token) {
        localStorage.setItem("prof_admin_token", res.data.token);
        setToken(res.data.token);
        await loadAdminData(res.data.token);
      }
    } catch (err: unknown) {
      setLoginError(
        err instanceof Error
          ? err.message
          : "Login failed. Ensure backend is running on port 5000."
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("prof_admin_token");
    setToken(null);
  };

  const exportCsv = (
    filename: string,
    headers: string[],
    rows: (string | number | undefined)[][]
  ) => {
    const escapeCell = (val: string | number | undefined) => {
      const str = String(val ?? "").replace(/"/g, '""');
      return `"${str}"`;
    };
    const csvContent = [
      headers.map(escapeCell).join(","),
      ...rows.map((r) => r.map(escapeCell).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !achFile) return;
    setAchSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", achTitle);
      fd.append("description", achDesc);
      fd.append("category", achCategory);
      fd.append("date", achDate);
      fd.append("image", achFile);
      await createAchievement(token, fd);
      setAchTitle("");
      setAchDesc("");
      setAchFile(null);
      await loadAdminData(token);
      notify("Achievement & photo uploaded to backend!");
    } catch (err) {
      showError(err, "Failed to upload achievement");
    } finally {
      setAchSubmitting(false);
    }
  };

  const handleUploadResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !resFile) return;
    setResSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", resTitle);
      fd.append("description", resDesc);
      fd.append("tags", JSON.stringify(resTags));
      fd.append("file", resFile);
      await createResource(token, fd);
      setResTitle("");
      setResDesc("");
      setResTags([]);
      setResFile(null);
      await loadAdminData(token);
      notify("Student document uploaded to backend!");
    } catch (err) {
      showError(err, "Failed to upload resource");
    } finally {
      setResSubmitting(false);
    }
  };

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newTagName.trim()) return;
    setTagSubmitting(true);
    try {
      await createTag(token, newTagName.trim());
      setNewTagName("");
      await loadAdminData(token);
      notify("Filter tag created!");
    } catch (err) {
      showError(err, "Failed to create tag");
    } finally {
      setTagSubmitting(false);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setAnnSubmitting(true);
    try {
      await createAnnouncement(token, {
        title: annTitle,
        message: annMsg,
        tag: annTag,
        isPinned: annPinned,
      });
      setAnnTitle("");
      setAnnMsg("");
      await loadAdminData(token);
      notify("Academic notice posted!");
    } catch (err) {
      showError(err, "Failed to post notice");
    } finally {
      setAnnSubmitting(false);
    }
  };

  const handleCreatePublication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setPubSubmitting(true);
    try {
      await createPublication(token, {
        title: pubTitle,
        authors: pubAuthors,
        journal: pubJournal,
        year: pubYear,
        doiUrl: pubDoi,
        abstract: pubAbstract,
      });
      setPubTitle("");
      setPubAuthors("");
      setPubJournal("");
      setPubDoi("");
      setPubAbstract("");
      await loadAdminData(token);
      notify("Publication added!");
    } catch (err) {
      showError(err, "Failed to add publication");
    } finally {
      setPubSubmitting(false);
    }
  };

  const handleSavePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !portfolio) return;
    setProfileSaving(true);
    try {
      await updatePortfolio(token, portfolio);
      await loadAdminData(token);
      notify("Profile info saved to backend!");
    } catch (err) {
      showError(err, "Failed to save profile info");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleUploadPortrait = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !portraitFile) return;
    setProfileSaving(true);
    try {
      const fd = new FormData();
      fd.append("image", portraitFile);
      await uploadPortrait(token, fd);
      setPortraitFile(null);
      await loadAdminData(token);
      notify("Hero portrait uploaded!");
    } catch (err) {
      showError(err, "Failed to upload portrait");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleUploadCv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !cvFile) return;
    setProfileSaving(true);
    try {
      const fd = new FormData();
      fd.append("file", cvFile);
      await uploadCv(token, fd);
      setCvFile(null);
      await loadAdminData(token);
      notify("CV PDF uploaded!");
    } catch (err) {
      showError(err, "Failed to upload CV");
    } finally {
      setProfileSaving(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#074643] text-white text-sm font-semibold">
        Verifying admin session...
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-[85vh] bg-[#074643] flex items-center justify-center p-4">
        <div className="bg-white rounded-[2.2rem] border-2 border-[#7e6d97] max-w-md w-full p-8 shadow-2xl">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#0c6862]">
              T&P Admin Portal
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                backendOnline === true
                  ? "bg-emerald-50 text-emerald-700"
                  : backendOnline === false
                  ? "bg-red-50 text-red-700"
                  : "bg-zinc-100 text-zinc-600"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  backendOnline === true
                    ? "bg-emerald-500"
                    : backendOnline === false
                    ? "bg-red-500"
                    : "bg-zinc-400"
                }`}
              />
              {backendOnline === true
                ? "Backend Connected"
                : backendOnline === false
                ? "Backend Offline"
                : "Checking..."}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold text-black mt-2">Admin Login</h1>
          <p className="text-xs text-zinc-600 mt-1 mb-6">
            Mr. Rushikesh Bhalerao • Training &amp; Placement Officer
          </p>

          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#074643]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-800 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Default: professor123"
                required
                className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#074643]"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider py-3.5 rounded-full transition cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? "Signing In..." : "Sign In to Admin Panel"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const unreadInquiriesCount = inquiries.filter((i) => i.status === "new").length;

  const sidebarItems: Array<{
    key: AdminTab;
    label: string;
    badge?: number;
    icon: string;
  }> = [
    { key: "analytics", label: "Visitors & Downloads", icon: "📊" },
    { key: "achievements", label: "Felicitations & Achievements", icon: "🏆" },
    { key: "resources", label: "Notes & Resources", icon: "📄" },
    { key: "tags", label: "Filter Tags", icon: "🏷️" },
    { key: "profile", label: "Profile Info", icon: "👤" },
    { key: "inbox", label: "Student Inbox", badge: unreadInquiriesCount, icon: "📥" },
    { key: "notices", label: "Notices & Papers", icon: "📢" },
  ];

  const activeItem = sidebarItems.find((i) => i.key === activeTab);

  return (
    <div className="min-h-screen bg-[#f9fafb] text-zinc-900 font-sans flex flex-col lg:flex-row">
      {/* Mobile Top Bar for Sidebar Toggle */}
      <div className="lg:hidden bg-[#074643] text-white px-4 py-3 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#00d68f] block">
            Admin Panel
          </span>
          <span className="text-sm font-extrabold">{activeItem?.label}</span>
        </div>
        <button
          onClick={() => setSidebarOpen((p) => !p)}
          className="px-4 py-1.5 rounded-full border border-white/50 text-xs font-bold uppercase"
        >
          {sidebarOpen ? "Close Menu" : "Menu ☰"}
        </button>
      </div>

      {/* =====================================================================
          LEFT SIDEBAR NAVIGATION (#074643)
          ===================================================================== */}
      <aside
        className={`${
          sidebarOpen ? "block" : "hidden"
        } lg:flex lg:flex-col w-full lg:w-72 shrink-0 bg-[#074643] text-white border-r border-white/10`}
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-white/10">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#00d68f]">
            T&amp;P Control Center
          </span>
          <h1 className="text-xl font-extrabold text-white mt-1 leading-tight">
            {portfolio?.hero.name || "Mr. Rushikesh Bhalerao"}
          </h1>
          <p className="text-xs text-white/70 mt-0.5">Training &amp; Placement Officer</p>

          {/* Backend & Cloudinary Status Pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                backendOnline
                  ? "bg-[#00d68f]/20 text-[#00d68f]"
                  : "bg-red-500/20 text-red-200"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  backendOnline ? "bg-[#00d68f]" : "bg-red-400"
                }`}
              />
              {backendOnline ? "API Connected" : "API Offline"}
            </span>

            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                analytics?.summary.cloudinaryConfigured
                  ? "bg-white/15 text-white"
                  : "bg-amber-400/20 text-amber-200"
              }`}
            >
              {analytics?.summary.cloudinaryConfigured ? "Cloudinary Active" : "Local Storage"}
            </span>
          </div>
        </div>

        {/* Sidebar Menu Items */}
        <nav className="flex-1 p-4 space-y-1.5">
          {sidebarItems.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-left text-xs sm:text-sm font-bold transition cursor-pointer ${
                  isActive
                    ? "bg-white text-[#074643] shadow-lg"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isActive ? "bg-[#074643] text-white" : "bg-[#00d68f] text-black"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Actions */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="w-full block text-center px-4 py-2.5 rounded-full border border-white/40 text-xs font-bold uppercase tracking-wider hover:bg-white/10 transition"
          >
            View Public Site ↗
          </Link>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2.5 rounded-full bg-[#101918] hover:bg-black text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* =====================================================================
          MAIN CONTENT AREA
          ===================================================================== */}
      <main className="flex-1 min-w-0 p-4 sm:p-8 lg:p-10 space-y-6">
        {/* Top Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#0c6862]">
              Admin Management
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-black mt-0.5">
              {activeItem?.label}
            </h2>
          </div>

          <button
            onClick={() => loadAdminData(token)}
            disabled={refreshing}
            className="self-start sm:self-auto px-5 py-2.5 rounded-full border border-zinc-300 bg-white hover:border-[#074643] text-xs font-bold uppercase tracking-wider transition cursor-pointer"
          >
            {refreshing ? "Syncing..." : "↻ Sync with Backend"}
          </button>
        </div>

        {/* Status & Error Banners */}
        {statusMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-bold">
            ✓ {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-300 text-red-900 text-sm font-bold">
            ⚠ {errorMsg}
          </div>
        )}

        {/* TAB 1: VISITORS & DOWNLOADS */}
        {activeTab === "analytics" && analytics && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                ["Total Website Visits", analytics.summary.totalVisits],
                ["Unique Visitor IPs", analytics.summary.uniqueVisitors],
                ["Total Resource Downloads", analytics.summary.totalDownloads],
                ["Published Resources", analytics.summary.totalResources],
              ].map(([label, val]) => (
                <div
                  key={String(label)}
                  className="rounded-2xl border-2 border-[#0c6862] p-5 bg-white text-center shadow-sm"
                >
                  <span className="text-3xl font-extrabold text-black block">{val}</span>
                  <span className="text-xs font-bold text-zinc-600 mt-1 block">{label}</span>
                </div>
              ))}
            </div>

            <div className="rounded-[2rem] border-2 border-[#7e6d97]/70 p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="text-xl font-extrabold text-black">
                  Resource Download Logs
                </h3>
                <button
                  onClick={() =>
                    exportCsv(
                      "resource-downloads.csv",
                      ["Student Name", "Email", "Roll No", "Resource", "IP", "Downloaded At"],
                      analytics.downloadLogs.map((l) => [
                        l.studentName,
                        l.studentEmail,
                        l.rollNumber,
                        l.resourceTitle,
                        l.ipAddress,
                        l.downloadedAt,
                      ])
                    )
                  }
                  className="px-4 py-2 rounded-full bg-[#172322] text-white text-xs font-bold uppercase cursor-pointer"
                >
                  Export CSV ↓
                </button>
              </div>
              {analytics.downloadLogs.length === 0 ? (
                <p className="text-sm text-zinc-500 py-4">No student downloads recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-xs">
                        <th className="py-3 pr-4">Student Name</th>
                        <th className="py-3 pr-4">Email</th>
                        <th className="py-3 pr-4">Roll No</th>
                        <th className="py-3 pr-4">Resource</th>
                        <th className="py-3 pr-4">IP Address</th>
                        <th className="py-3">Downloaded At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {analytics.downloadLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="py-3 pr-4 font-bold text-black">{log.studentName}</td>
                          <td className="py-3 pr-4 text-zinc-700">{log.studentEmail}</td>
                          <td className="py-3 pr-4 text-zinc-600">{log.rollNumber || "—"}</td>
                          <td className="py-3 pr-4 font-semibold text-[#074643]">
                            {log.resourceTitle}
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-zinc-500">
                            {log.ipAddress}
                          </td>
                          <td className="py-3 text-xs text-zinc-500">
                            {new Date(log.downloadedAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-[2rem] border-2 border-[#7e6d97]/70 p-6 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="text-xl font-extrabold text-black">Website Visitor Logs</h3>
                <button
                  onClick={() =>
                    exportCsv(
                      "website-visitors.csv",
                      ["Page", "IP Address", "Referrer", "Device", "Visited At"],
                      analytics.visitLogs.map((v) => [
                        v.page,
                        v.ipAddress,
                        v.referrer,
                        v.userAgent,
                        v.visitedAt,
                      ])
                    )
                  }
                  className="px-4 py-2 rounded-full bg-[#172322] text-white text-xs font-bold uppercase cursor-pointer"
                >
                  Export CSV ↓
                </button>
              </div>
              {analytics.visitLogs.length === 0 ? (
                <p className="text-sm text-zinc-500 py-4">No website visits recorded yet.</p>
              ) : (
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-xs">
                        <th className="py-3 pr-4">Page</th>
                        <th className="py-3 pr-4">IP Address</th>
                        <th className="py-3 pr-4">Referrer</th>
                        <th className="py-3 pr-4">Device / Browser</th>
                        <th className="py-3">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {analytics.visitLogs.map((v) => (
                        <tr key={v.id}>
                          <td className="py-2.5 pr-4 font-bold text-[#074643]">{v.page}</td>
                          <td className="py-2.5 pr-4 font-mono text-xs text-zinc-700">
                            {v.ipAddress}
                          </td>
                          <td className="py-2.5 pr-4 text-zinc-600">{v.referrer}</td>
                          <td className="py-2.5 pr-4 text-xs text-zinc-500 max-w-xs truncate">
                            {v.userAgent}
                          </td>
                          <td className="py-2.5 text-xs text-zinc-500">
                            {new Date(v.visitedAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: FELICITATIONS & ACHIEVEMENTS */}
        {activeTab === "achievements" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            <form
              onSubmit={handleUploadAchievement}
              className="xl:col-span-5 rounded-[2rem] border-2 border-[#7e6d97] bg-white p-6 space-y-4 h-fit shadow-sm"
            >
              <h3 className="text-xl font-extrabold text-black">
                Add Felicitation / Achievement
              </h3>
              <input
                type="text"
                required
                value={achTitle}
                onChange={(e) => setAchTitle(e.target.value)}
                placeholder="Title *"
                className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={achCategory}
                  onChange={(e) => setAchCategory(e.target.value)}
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                >
                  <option value="Felicitation">Felicitation</option>
                  <option value="Achievement">Achievement</option>
                  <option value="Keynote">Keynote</option>
                  <option value="Placement Milestone">Placement Milestone</option>
                </select>
                <input
                  type="date"
                  value={achDate}
                  onChange={(e) => setAchDate(e.target.value)}
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
              </div>
              <textarea
                rows={3}
                required
                value={achDesc}
                onChange={(e) => setAchDesc(e.target.value)}
                placeholder="Description *"
                className="w-full rounded-2xl border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm"
              />
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Photo (Uploads to Cloudinary) *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setAchFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={achSubmitting}
                className="w-full bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider py-3 rounded-full cursor-pointer disabled:opacity-60"
              >
                {achSubmitting ? "Uploading..." : "Upload Achievement"}
              </button>
            </form>

            <div className="xl:col-span-7 space-y-4">
              {achievements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-2xl border border-zinc-200 p-4 flex items-center gap-4 bg-white shadow-sm"
                >
                  <img
                    src={resolveAssetUrl(a.imageUrl)}
                    alt={a.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold uppercase text-[#0c6862]">
                      {a.category} • {a.date}
                    </span>
                    <h4 className="font-extrabold text-sm text-black truncate">{a.title}</h4>
                    <p className="text-xs text-zinc-600 line-clamp-2 mt-0.5">{a.description}</p>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await deleteAchievement(token, a.id);
                        await loadAdminData(token);
                        notify("Achievement deleted.");
                      } catch (err) {
                        showError(err);
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: NOTES & RESOURCES */}
        {activeTab === "resources" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            <form
              onSubmit={handleUploadResource}
              className="xl:col-span-5 rounded-[2rem] border-2 border-[#7e6d97] bg-white p-6 space-y-4 h-fit shadow-sm"
            >
              <h3 className="text-xl font-extrabold text-black">
                Upload Student Notes / Document
              </h3>
              <input
                type="text"
                required
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="Document Title *"
                className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
              />
              <textarea
                rows={3}
                required
                value={resDesc}
                onChange={(e) => setResDesc(e.target.value)}
                placeholder="Description *"
                className="w-full rounded-2xl border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm"
              />
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Assign Filter Tags
                </label>
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => {
                    const selected = resTags.includes(t.name);
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() =>
                          setResTags((prev) =>
                            selected ? prev.filter((x) => x !== t.name) : [...prev, t.name]
                          )
                        }
                        className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                          selected
                            ? "bg-[#074643] text-white"
                            : "border border-zinc-300 bg-[#f9fafb] text-zinc-700"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Document File (PDF, DOCX, PPTX → Cloudinary) *
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip"
                  required
                  onChange={(e) => setResFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={resSubmitting}
                className="w-full bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider py-3 rounded-full cursor-pointer disabled:opacity-60"
              >
                {resSubmitting ? "Uploading..." : "Upload Document"}
              </button>
            </form>

            <div className="xl:col-span-7 space-y-4">
              {resources.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-zinc-200 p-4 flex items-center justify-between gap-4 bg-white shadow-sm"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase text-[#0c6862]">
                      {r.fileType} • {r.downloadsCount} Downloads
                    </span>
                    <h4 className="font-extrabold text-sm text-black truncate">{r.title}</h4>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {r.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-full bg-[#f9fafb] border border-zinc-300 text-[10px] font-bold"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await deleteResource(token, r.id);
                        await loadAdminData(token);
                        notify("Resource deleted.");
                      } catch (err) {
                        showError(err);
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-red-600 text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: FILTER TAGS */}
        {activeTab === "tags" && (
          <div className="max-w-2xl rounded-[2rem] border-2 border-[#7e6d97] bg-white p-6 space-y-6 shadow-sm">
            <form onSubmit={handleCreateTag} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="New filter tag (e.g. Aptitude Prep, TCS NQT)"
                className="flex-1 rounded-full border border-zinc-300 bg-[#f9fafb] px-5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={tagSubmitting}
                className="bg-[#074643] text-white text-xs font-bold uppercase tracking-wider px-6 py-2.5 rounded-full cursor-pointer disabled:opacity-60"
              >
                {tagSubmitting ? "Adding..." : "+ Add Tag"}
              </button>
            </form>

            <div className="flex flex-wrap gap-3">
              {tags.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-2 rounded-full border-2 border-[#0c6862] bg-[#f9fafb] px-4 py-2 text-sm font-bold"
                >
                  <span># {t.name}</span>
                  <button
                    onClick={async () => {
                      try {
                        await deleteTag(token, t.id);
                        await loadAdminData(token);
                        notify("Tag removed.");
                      } catch (err) {
                        showError(err);
                      }
                    }}
                    className="text-red-600 hover:text-red-800 text-xs font-extrabold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: PROFILE INFO + PORTRAIT & CV UPLOAD */}
        {activeTab === "profile" && portfolio && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            <form
              onSubmit={handleSavePortfolio}
              className="xl:col-span-7 rounded-[2rem] border-2 border-[#7e6d97] bg-white p-6 space-y-4 shadow-sm"
            >
              <h3 className="text-xl font-extrabold text-black">Edit Hero & About Details</h3>
              <div>
                <label className="block text-xs font-bold mb-1">Professor Name (Hero)</label>
                <input
                  type="text"
                  value={portfolio.hero.name}
                  onChange={(e) =>
                    setPortfolio({
                      ...portfolio,
                      hero: { ...portfolio.hero, name: e.target.value },
                    })
                  }
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Role / Subtext</label>
                <input
                  type="text"
                  value={portfolio.hero.subtext}
                  onChange={(e) =>
                    setPortfolio({
                      ...portfolio,
                      hero: { ...portfolio.hero, subtext: e.target.value },
                    })
                  }
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Hero Description</label>
                <input
                  type="text"
                  value={portfolio.hero.description}
                  onChange={(e) =>
                    setPortfolio({
                      ...portfolio,
                      hero: { ...portfolio.hero, description: e.target.value },
                    })
                  }
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">About Subtitle</label>
                <input
                  type="text"
                  value={portfolio.about.subtitle}
                  onChange={(e) =>
                    setPortfolio({
                      ...portfolio,
                      about: { ...portfolio.about, subtitle: e.target.value },
                    })
                  }
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">About Bio</label>
                <textarea
                  rows={4}
                  value={portfolio.about.description}
                  onChange={(e) =>
                    setPortfolio({
                      ...portfolio,
                      about: { ...portfolio.about, description: e.target.value },
                    })
                  }
                  className="w-full rounded-2xl border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={profileSaving}
                className="bg-[#074643] hover:bg-[#053533] text-white text-xs font-bold uppercase tracking-wider px-7 py-3 rounded-full cursor-pointer disabled:opacity-60"
              >
                {profileSaving ? "Saving..." : "Save Profile Changes"}
              </button>
            </form>

            <div className="xl:col-span-5 space-y-6">
              <form
                onSubmit={handleUploadPortrait}
                className="rounded-[2rem] border-2 border-[#0c6862] bg-white p-6 space-y-3 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-black">
                  Update Hero Portrait (Cloudinary)
                </h3>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setPortraitFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="bg-[#172322] text-white text-xs font-bold uppercase px-6 py-2.5 rounded-full cursor-pointer"
                >
                  Upload Portrait Photo
                </button>
              </form>

              <form
                onSubmit={handleUploadCv}
                className="rounded-[2rem] border-2 border-[#0c6862] bg-white p-6 space-y-3 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-black">
                  Upload CV PDF (Cloudinary)
                </h3>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  required
                  onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="bg-[#172322] text-white text-xs font-bold uppercase px-6 py-2.5 rounded-full cursor-pointer"
                >
                  Upload CV Document
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 6: STUDENT INBOX */}
        {activeTab === "inbox" && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
                Inbox is currently empty.
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className={`rounded-2xl border-2 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white shadow-sm ${
                      inq.status === "new" ? "border-[#0c6862]" : "border-zinc-200"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#074643] text-white text-[10px] font-bold uppercase">
                          {inq.type.replace("_", " ")}
                        </span>
                        <span className="text-xs font-bold text-zinc-500">
                          {new Date(inq.createdAt).toLocaleString()}
                        </span>
                        {inq.preferredSlot && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-bold">
                            Slot: {inq.preferredSlot}
                          </span>
                        )}
                      </div>
                      <h4 className="font-extrabold text-black text-base">{inq.subject}</h4>
                      <p className="text-xs font-bold text-[#0c6862]">
                        {inq.name} ({inq.email})
                      </p>
                      <p className="text-sm text-zinc-700">{inq.message}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={async () => {
                          try {
                            await updateInquiryStatus(
                              token,
                              inq.id,
                              inq.status === "new" ? "reviewed" : "new"
                            );
                            await loadAdminData(token);
                          } catch (err) {
                            showError(err);
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-full border border-zinc-300 bg-[#f9fafb] text-xs font-bold cursor-pointer"
                      >
                        {inq.status === "new" ? "Mark Reviewed" : "Reviewed ✓"}
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await deleteInquiry(token, inq.id);
                            await loadAdminData(token);
                            notify("Inquiry deleted.");
                          } catch (err) {
                            showError(err);
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 7: NOTICES & RESEARCH PUBLICATIONS */}
        {activeTab === "notices" && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div className="space-y-4">
              <form
                onSubmit={handleCreateAnnouncement}
                className="rounded-[2rem] border-2 border-[#7e6d97] bg-white p-6 space-y-3 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-black">Post Academic Notice</h3>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Notice Title *"
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={annTag}
                    onChange={(e) => setAnnTag(e.target.value)}
                    placeholder="Badge (e.g. Placement Notice)"
                    className="flex-1 rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                  />
                  <label className="flex items-center gap-1.5 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={annPinned}
                      onChange={(e) => setAnnPinned(e.target.checked)}
                    />
                    Pin
                  </label>
                </div>
                <textarea
                  rows={2}
                  required
                  value={annMsg}
                  onChange={(e) => setAnnMsg(e.target.value)}
                  placeholder="Announcement message *"
                  className="w-full rounded-2xl border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={annSubmitting}
                  className="bg-[#074643] text-white text-xs font-bold uppercase px-6 py-2.5 rounded-full cursor-pointer disabled:opacity-60"
                >
                  {annSubmitting ? "Posting..." : "Post Notice"}
                </button>
              </form>

              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-2xl border border-zinc-200 p-4 flex items-center justify-between gap-3 bg-white shadow-sm"
                >
                  <div>
                    <span className="text-[11px] font-bold text-[#0c6862] uppercase">
                      {a.tag}
                    </span>
                    <h4 className="font-bold text-sm text-black">{a.title}</h4>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await deleteAnnouncement(token, a.id);
                        await loadAdminData(token);
                        notify("Notice deleted.");
                      } catch (err) {
                        showError(err);
                      }
                    }}
                    className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <form
                onSubmit={handleCreatePublication}
                className="rounded-[2rem] border-2 border-[#0c6862] bg-white p-6 space-y-3 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-black">Add Research Publication</h3>
                <input
                  type="text"
                  required
                  value={pubTitle}
                  onChange={(e) => setPubTitle(e.target.value)}
                  placeholder="Paper Title *"
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={pubAuthors}
                  onChange={(e) => setPubAuthors(e.target.value)}
                  placeholder="Authors *"
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={pubJournal}
                    onChange={(e) => setPubJournal(e.target.value)}
                    placeholder="Journal / Conf *"
                    className="col-span-2 rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={pubYear}
                    onChange={(e) => setPubYear(e.target.value)}
                    placeholder="Year *"
                    className="rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                  />
                </div>
                <input
                  type="url"
                  value={pubDoi}
                  onChange={(e) => setPubDoi(e.target.value)}
                  placeholder="DOI / Paper URL (optional)"
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={pubAbstract}
                  onChange={(e) => setPubAbstract(e.target.value)}
                  placeholder="Abstract (optional)"
                  className="w-full rounded-2xl border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={pubSubmitting}
                  className="bg-[#172322] text-white text-xs font-bold uppercase px-6 py-2.5 rounded-full cursor-pointer disabled:opacity-60"
                >
                  {pubSubmitting ? "Adding..." : "Add Publication"}
                </button>
              </form>

              {publications.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-zinc-200 p-4 flex items-center justify-between gap-3 bg-white shadow-sm"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[#0c6862]">
                      {p.year} • {p.journal}
                    </span>
                    <h4 className="font-bold text-sm text-black truncate">{p.title}</h4>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await deletePublication(token, p.id);
                        await loadAdminData(token);
                        notify("Publication deleted.");
                      } catch (err) {
                        showError(err);
                      }
                    }}
                    className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
