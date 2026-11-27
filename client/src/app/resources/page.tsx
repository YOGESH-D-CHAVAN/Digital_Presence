"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  fetchResources,
  fetchTags,
  recordResourceDownload,
  submitInquiry,
  resolveAssetUrl,
} from "../../lib/api";
import { Resource, Tag } from "../../types";

function ResourcesContent() {
  const searchParams = useSearchParams();
  const initialTag = searchParams.get("tag") || "all";
  const initialSearch = searchParams.get("search") || "";

  const [resources, setResources] = useState<Resource[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTag, setSelectedTag] = useState<string>(initialTag);
  const [search, setSearch] = useState<string>(initialSearch);
  const [loading, setLoading] = useState(true);

  // Download Modal State
  const [downloadTarget, setDownloadTarget] = useState<Resource | null>(null);
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  // In-browser Preview Modal
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);

  // Request Missing Notes Modal
  const [requestOpen, setRequestOpen] = useState(false);
  const [reqName, setReqName] = useState("");
  const [reqEmail, setReqEmail] = useState("");
  const [reqTopic, setReqTopic] = useState("");
  const [reqDetails, setReqDetails] = useState("");
  const [reqSending, setReqSending] = useState(false);
  const [reqSuccess, setReqSuccess] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("prof_student_info");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.studentName) {
          setStudentName(parsed.studentName);
          setReqName(parsed.studentName);
        }
        if (parsed.studentEmail) {
          setStudentEmail(parsed.studentEmail);
          setReqEmail(parsed.studentEmail);
        }
        if (parsed.rollNumber) setRollNumber(parsed.rollNumber);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const loadData = async (tagVal: string, searchVal: string) => {
    setLoading(true);
    try {
      const [resList, tagList] = await Promise.all([
        fetchResources(tagVal, searchVal),
        fetchTags(),
      ]);
      if (resList?.data) setResources(resList.data);
      if (tagList?.data) setTags(tagList.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData(selectedTag, search);
    }, 200);
    return () => clearTimeout(timer);
  }, [selectedTag, search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData(selectedTag, search);
  };

  const handleDownloadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!downloadTarget) return;
    setDownloadError("");
    setDownloading(true);
    try {
      localStorage.setItem(
        "prof_student_info",
        JSON.stringify({ studentName, studentEmail, rollNumber })
      );

      const res = await recordResourceDownload(downloadTarget.id, {
        studentName,
        studentEmail,
        rollNumber,
      });

      const fileUrl = resolveAssetUrl(res.data?.fileUrl || downloadTarget.fileUrl);
      window.open(fileUrl, "_blank", "noopener,noreferrer");

      setResources((prev) =>
        prev.map((r) =>
          r.id === downloadTarget.id
            ? { ...r, downloadsCount: res.data?.downloadsCount ?? r.downloadsCount + 1 }
            : r
        )
      );
      setDownloadTarget(null);
    } catch (err: unknown) {
      setDownloadError(
        err instanceof Error ? err.message : "Failed to record download"
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqSending(true);
    try {
      await submitInquiry({
        name: reqName,
        email: reqEmail,
        subject: `Notes Request: ${reqTopic}`,
        message: reqDetails || `Requesting notes/resources for: ${reqTopic}`,
        type: "resource_request",
      });
      setReqSuccess("Your request has been sent to Mr. Rushikesh Bhalerao!");
      setReqTopic("");
      setReqDetails("");
      setTimeout(() => {
        setReqSuccess("");
        setRequestOpen(false);
      }, 2000);
    } finally {
      setReqSending(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return "Document";
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="w-full bg-white min-h-screen font-sans relative">
      {/* Teal Hero Banner */}
      <section className="bg-[#074643] text-white pt-12 pb-6 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="stroke-text text-2xl sm:text-3xl font-extrabold tracking-widest uppercase">
              ACADEMIC RESOURCES
            </h2>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2 tracking-tight">
              Student Notes &amp; Documents
            </h1>
            <p className="text-zinc-200/90 text-sm sm:text-base mt-3 max-w-xl">
              Search lecture notes, placement aptitude kits, and interview guides instantly.
            </p>
          </div>

          <button
            onClick={() => setRequestOpen(true)}
            className="bg-white text-[#074643] hover:bg-[#00d68f] hover:text-black text-xs font-extrabold uppercase tracking-wider px-6 py-3 rounded-full shadow-xl transition cursor-pointer w-fit"
          >
            + Request Missing Notes
          </button>
        </div>

        <div className="w-full overflow-hidden leading-none relative z-10 mt-8 pointer-events-none">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto block"
            preserveAspectRatio="none"
          >
            <path
              d="M0,70 C340,120 720,120 1100,55 C1280,25 1380,10 1440,0 L1440,120 L0,120 Z"
              fill="#ffffff"
            />
          </svg>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-10 relative">
        <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-3 bg-[#074643]"></div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Unified Search Bar + Optional Category Dropdown (No Tabs) */}
          <form
            onSubmit={handleSearchSubmit}
            className="rounded-[2rem] border-2 border-[#7e6d97]/70 p-4 sm:p-5 bg-white shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center"
          >
            <div className="relative flex-1">
              <svg
                className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.2}
                  d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes, subjects, tags, or keywords..."
                className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] pl-11 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#074643]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500 hover:text-black cursor-pointer"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            {tags.length > 0 && (
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                aria-label="Filter by Tag"
                className="rounded-full border border-zinc-300 bg-[#f9fafb] px-5 py-3 text-sm font-semibold text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#074643]"
              >
                <option value="all">All Categories</option>
                {tags.map((tag) => (
                  <option key={tag.id} value={tag.name}>
                    {tag.name}
                  </option>
                ))}
              </select>
            )}

            <button
              type="submit"
              className="bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider px-7 py-3.5 rounded-full transition cursor-pointer shrink-0"
            >
              Search
            </button>
          </form>

          {/* Resources Grid */}
          {loading ? (
            <div className="text-center py-16 text-zinc-500 text-sm font-medium">
              Searching study resources...
            </div>
          ) : resources.length === 0 ? (
            <div className="rounded-[2rem] border-2 border-zinc-200 p-12 text-center space-y-3">
              <p className="text-zinc-600 font-semibold">
                No resources matched your search.
              </p>
              {(search || selectedTag !== "all") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setSelectedTag("all");
                  }}
                  className="px-5 py-2 rounded-full bg-[#074643] text-white text-xs font-bold uppercase cursor-pointer"
                >
                  Reset Search
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((res) => (
                <div
                  key={res.id}
                  className="rounded-[2rem] border-2 border-[#0c6862]/80 bg-white p-6 shadow-sm hover:shadow-lg transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-3 py-1 rounded-full bg-[#074643] text-white text-[11px] font-bold uppercase">
                        {res.fileType} • {formatBytes(res.fileSize)}
                      </span>
                      <span className="text-xs font-bold text-[#0c6862]">
                        {res.downloadsCount} Downloads
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold text-black leading-snug">
                      {res.title}
                    </h3>
                    <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                      {res.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {res.tags.map((t) => (
                        <span
                          key={t}
                          className="px-3 py-0.5 rounded-full bg-[#f9fafb] border border-zinc-300 text-[11px] font-bold text-zinc-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-2">
                    <button
                      onClick={() => setPreviewResource(res)}
                      className="px-4 py-3 rounded-full border border-zinc-300 bg-[#f9fafb] hover:border-[#074643] text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Preview
                    </button>
                    <button
                      onClick={() => {
                        setDownloadError("");
                        setDownloadTarget(res);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider px-4 py-3 rounded-full transition cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        />
                      </svg>
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* In-Browser Document Preview Modal */}
      {previewResource && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewResource(null)}
        >
          <div
            className="bg-white rounded-[2rem] max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden shadow-2xl border-2 border-[#7e6d97]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#074643] text-white flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase text-[#00d68f]">
                  {previewResource.fileType} Document Preview
                </span>
                <h3 className="text-base sm:text-lg font-extrabold truncate">
                  {previewResource.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    const target = previewResource;
                    setPreviewResource(null);
                    setDownloadTarget(target);
                  }}
                  className="px-4 py-2 rounded-full bg-white text-[#074643] text-xs font-extrabold uppercase cursor-pointer"
                >
                  Download
                </button>
                <button
                  onClick={() => setPreviewResource(null)}
                  className="w-8 h-8 rounded-full bg-white/15 text-white font-bold flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="flex-1 bg-zinc-100">
              <iframe
                src={resolveAssetUrl(previewResource.fileUrl)}
                title={previewResource.title}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* Student Identification Modal before Download */}
      {downloadTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDownloadTarget(null)}
        >
          <div
            className="bg-white rounded-[2rem] max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 border-[#7e6d97]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0c6862]">
                  Student Resource Access
                </span>
                <h3 className="text-xl font-extrabold text-black mt-1">
                  {downloadTarget.title}
                </h3>
              </div>
              <button
                onClick={() => setDownloadTarget(null)}
                className="w-8 h-8 rounded-full border border-zinc-300 text-zinc-700 font-bold flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-zinc-600 mb-5">
              Confirm your details below to download{" "}
              <span className="font-bold text-zinc-900">{downloadTarget.fileName}</span>.
            </p>

            {downloadError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {downloadError}
              </div>
            )}

            <form onSubmit={handleDownloadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#074643]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1">
                  College Email *
                </label>
                <input
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="e.g. aarav@college.edu"
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#074643]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-800 mb-1">
                  Roll Number / Class (Optional)
                </label>
                <input
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="e.g. CS-2026-042"
                  className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#074643]"
                />
              </div>

              <button
                type="submit"
                disabled={downloading}
                className="w-full bg-[#074643] hover:bg-[#053533] text-white text-xs font-bold uppercase tracking-wider py-3.5 rounded-full transition shadow-md cursor-pointer disabled:opacity-60"
              >
                {downloading ? "Preparing Document..." : "Download Document Now"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Request Missing Notes Modal */}
      {requestOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setRequestOpen(false)}
        >
          <div
            className="bg-white rounded-[2rem] max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 border-[#7e6d97]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0c6862]">
                  Student Request
                </span>
                <h3 className="text-xl font-extrabold text-black mt-1">
                  Request Missing Notes
                </h3>
              </div>
              <button
                onClick={() => setRequestOpen(false)}
                className="w-8 h-8 rounded-full border border-zinc-300 text-zinc-700 font-bold flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            {reqSuccess ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-bold text-center">
                ✓ {reqSuccess}
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">College Email *</label>
                  <input
                    type="email"
                    required
                    value={reqEmail}
                    onChange={(e) => setReqEmail(e.target.value)}
                    className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Subject / Topic Needed *</label>
                  <input
                    type="text"
                    required
                    value={reqTopic}
                    onChange={(e) => setReqTopic(e.target.value)}
                    placeholder="e.g. TCS NQT Aptitude Practice Set"
                    className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Additional Details</label>
                  <textarea
                    rows={3}
                    value={reqDetails}
                    onChange={(e) => setReqDetails(e.target.value)}
                    placeholder="Any specific drive or chapter details..."
                    className="w-full rounded-2xl border border-zinc-300 bg-[#f9fafb] px-4 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={reqSending}
                  className="w-full bg-[#074643] text-white text-xs font-bold uppercase tracking-wider py-3.5 rounded-full cursor-pointer"
                >
                  {reqSending ? "Sending Request..." : "Submit Request"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResourcesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-zinc-500 text-sm">
          Loading resources...
        </div>
      }
    >
      <ResourcesContent />
    </Suspense>
  );
}
