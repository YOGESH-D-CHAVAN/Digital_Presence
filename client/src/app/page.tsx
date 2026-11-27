"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MetricCard } from "../components/ui/MetricCard";
import {
  fetchPortfolio,
  fetchAchievements,
  fetchResources,
  fetchAnnouncements,
  submitInquiry,
  resolveAssetUrl,
} from "../lib/api";
import { PortfolioData, Achievement, Resource, Announcement } from "../types";

const fallbackData: PortfolioData = {
  hero: {
    greeting: "HELLO || AM",
    name: "Mr. Rushikesh Bhalerao",
    description:
      "Training & Placement Officer empowering students with industry readiness, career mentorship, and premier campus placement opportunities.",
    consultingText: "CAREER RESOURCES",
    subtext: "Training & Placement Officer",
    badgeValue: "10K",
    badgeLabel: "Students Mentored & Placed",
    heroImageUrl: "/images/hero-portrait-circle.png",
  },
  about: {
    title: "About Me",
    subtitle: "Training & Placement Officer • Industry-Academia Mentor",
    description:
      "Dedicated Training and Placement Officer bridging the gap between college talent and leading global industries. Focused on holistic student growth through aptitude training, technical workshops, mock interviews, and strong corporate partnerships.",
    signatureName: "Rushikesh Bhalerao",
    cvUrl: "#",
    socials: {
      twitter: "https://twitter.com",
      instagram: "https://instagram.com",
      facebook: "https://facebook.com",
    },
    attributes: [
      { label: "Designation:", value: "Training & Placement Officer", isPill: true },
      { label: "Department:", value: "Training & Placement Cell", isPill: false },
      { label: "Location:", value: "Maharashtra, India", isPill: true },
      { label: "E-mail:", value: "rushikesh.bhalerao@college.edu", isPill: false },
      { label: "Phone:", value: "+91 98765 43210", isPill: true },
      { label: "Mentoring:", value: "Available for Students", isPill: false },
    ],
    metrics: [
      { percentage: 95, label: "Placement Support" },
      { percentage: 88, label: "Corporate Tie-ups" },
      { percentage: 92, label: "Aptitude & Skills" },
      { percentage: 85, label: "Mock Interviews" },
    ],
  },
};

export default function Home() {
  const [data, setData] = useState<PortfolioData>(fallbackData);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [activeAchIndex, setActiveAchIndex] = useState(0);
  const [resources, setResources] = useState<Resource[]>([]);
  const [resourceSearch, setResourceSearch] = useState("");
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  // Contact / Office Hours Form
  const [inqType, setInqType] = useState<"contact" | "office_hours">("office_hours");
  const [inqName, setInqName] = useState("");
  const [inqEmail, setInqEmail] = useState("");
  const [inqSubject, setInqSubject] = useState("");
  const [inqSlot, setInqSlot] = useState("Monday 3:00 PM – 4:00 PM");
  const [inqMessage, setInqMessage] = useState("");
  const [inqSending, setInqSending] = useState(false);
  const [inqSuccess, setInqSuccess] = useState("");

  useEffect(() => {
    Promise.all([
      fetchPortfolio().catch(() => null),
      fetchAchievements().catch(() => null),
      fetchResources().catch(() => null),
      fetchAnnouncements().catch(() => null),
    ]).then(([portRes, achRes, resRes, annRes]) => {
      if (portRes?.data) setData(portRes.data);
      if (achRes?.data) setAchievements(achRes.data.slice(0, 5));
      if (resRes?.data) setResources(resRes.data);
      if (annRes?.data) setAnnouncements(annRes.data.slice(0, 3));
    });
  }, []);

  const filteredHomeResources = resources
    .filter((r) => {
      const q = resourceSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .slice(0, 3);

  const activeAchievement = achievements[activeAchIndex] || achievements[0] || null;
  const heroPortrait = resolveAssetUrl(data.hero.heroImageUrl || "/images/hero-portrait-circle.png");
  const hasRealCv = data.about.cvUrl && data.about.cvUrl !== "#";
  const resolvedCv = hasRealCv ? resolveAssetUrl(data.about.cvUrl) : "#contact";

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqSending(true);
    try {
      await submitInquiry({
        name: inqName,
        email: inqEmail,
        subject:
          inqType === "office_hours"
            ? inqSubject || "Office Hours Mentoring Request"
            : inqSubject || "General Academic Inquiry",
        message: inqMessage,
        type: inqType,
        preferredSlot: inqType === "office_hours" ? inqSlot : "",
      });
      setInqSuccess("Your message has been delivered to the professor's inbox!");
      setInqName("");
      setInqEmail("");
      setInqSubject("");
      setInqMessage("");
      setTimeout(() => setInqSuccess(""), 5000);
    } finally {
      setInqSending(false);
    }
  };

  return (
    <div className="w-full bg-white relative overflow-x-hidden font-sans">
      {/* =========================================================================
          HERO SECTION
          ========================================================================= */}
      <section id="home" className="relative bg-[#074643] text-white pt-10 sm:pt-14 pb-24 sm:pb-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <h2 className="stroke-text text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-widest uppercase">
                  {data.hero.greeting}
                </h2>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mt-2 leading-tight">
                  {data.hero.name}
                </h1>
              </div>

              <p className="text-zinc-200/90 text-base sm:text-lg max-w-md leading-relaxed font-normal">
                {data.hero.description}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-5 sm:gap-6">
                <Link
                  href="/resources"
                  className="bg-[#101918] hover:bg-black text-white font-bold text-xs uppercase tracking-wider px-7 py-3.5 rounded-full transition shadow-lg"
                >
                  {data.hero.consultingText}
                </Link>

                <div className="flex items-center gap-2.5 text-white text-sm font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00d68f] inline-block shadow-sm"></span>
                  <span>{data.hero.subtext}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative flex justify-center lg:justify-end items-center">
              <div className="relative">
                <div className="w-[290px] h-[290px] sm:w-[370px] sm:h-[370px] lg:w-[410px] lg:h-[410px] rounded-full overflow-hidden shadow-2xl relative z-20 bg-teal-900">
                  <img
                    src={heroPortrait}
                    alt="Professor Portrait"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="absolute bottom-2 left-0 sm:bottom-6 sm:-left-8 lg:bottom-10 lg:-left-12 z-30 bg-white text-zinc-950 p-5 sm:p-6 rounded-[1.75rem] shadow-2xl min-w-[145px] border border-zinc-100">
                  <span className="text-4xl sm:text-5xl font-extrabold text-black tracking-tight leading-none block">
                    {data.hero.badgeValue}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-black mt-2 leading-tight max-w-[100px]">
                    {data.hero.badgeLabel}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none z-10 pointer-events-none">
          <svg
            viewBox="0 0 1440 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-20 sm:h-28 lg:h-36 block"
            preserveAspectRatio="none"
          >
            <path
              d="M0,95 C320,160 700,155 1060,80 C1240,42 1360,16 1440,0 L1440,160 L0,160 Z"
              fill="#ffffff"
            />
          </svg>
        </div>
      </section>

      {/* =========================================================================
          ABOUT ME SECTION
          ========================================================================= */}
      <section id="about" className="relative bg-white text-zinc-900 pt-6 pb-20">
        <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-3 bg-[#074643]"></div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-10">
            <div className="lg:col-span-6">
              <h2 className="text-4xl sm:text-5xl font-extrabold text-black tracking-tight">
                {data.about.title}
              </h2>
              <p className="text-zinc-700 text-sm sm:text-base font-medium mt-2">
                {data.about.subtitle}
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-col lg:items-end">
              <div className="w-full max-w-md">
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-normal">
                  {data.about.description}
                </p>

                <div className="mt-4">
                  <span className="font-signature text-3xl sm:text-4xl font-semibold text-zinc-900 tracking-wide block">
                    {data.about.signatureName || "Rushikesh Bhalerao"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={resolvedCv}
                  target={hasRealCv ? "_blank" : undefined}
                  rel={hasRealCv ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-2 bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider px-6 py-2.5 rounded-full transition shadow-sm"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                  <span>DOWNLOAD CV</span>
                </a>

                <a
                  href={data.about.socials.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#1DA1F2] text-white flex items-center justify-center hover:opacity-90 transition shadow-sm"
                  aria-label="Twitter"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.936 9.936 0 0024 4.59z" />
                  </svg>
                </a>

                <a
                  href={data.about.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white flex items-center justify-center hover:opacity-90 transition shadow-sm"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>

                <a
                  href={data.about.socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:opacity-90 transition shadow-sm"
                  aria-label="Facebook"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              </div>

              <div className="space-y-2 max-w-md pt-2">
                {data.about.attributes.map((attr, idx) => (
                  <div
                    key={idx}
                    className={
                      attr.isPill
                        ? "rounded-full border border-zinc-300 bg-[#f9fafb] px-6 py-2.5 grid grid-cols-[110px_1fr] items-center text-sm"
                        : "px-6 py-2.5 grid grid-cols-[110px_1fr] items-center text-sm"
                    }
                  >
                    <span className="font-semibold text-zinc-700">{attr.label}</span>
                    <span className="font-bold text-zinc-950 truncate">{attr.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="rounded-[2.2rem] border-2 border-[#7e6d97] p-5 sm:p-6 bg-white shadow-sm w-full max-w-md">
                <div className="grid grid-cols-2 gap-4">
                  {data.about.metrics.map((metric, idx) => (
                    <MetricCard
                      key={idx}
                      percentage={metric.percentage}
                      label={metric.label}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          NOTICE BOARD / ANNOUNCEMENTS
          ========================================================================= */}
      {announcements.length > 0 && (
        <section className="bg-[#f9fafb] border-y border-zinc-200 py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00d68f]" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-black">
                  Academic Notice Board
                </h2>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0c6862]">
                Latest Updates
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="rounded-2xl border border-zinc-300 bg-white p-5 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-3 py-0.5 rounded-full bg-[#074643] text-white text-[11px] font-bold uppercase">
                        {ann.tag}
                      </span>
                      {ann.isPinned && (
                        <span className="text-[11px] font-extrabold text-[#0c6862] uppercase">
                          Pinned
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-sm sm:text-base text-black">
                      {ann.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 mt-1.5 leading-relaxed">
                      {ann.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          FELICITATIONS & ACHIEVEMENTS — EDITORIAL SPOTLIGHT + TIMELINE RAIL
          ========================================================================= */}
      <section className="relative bg-[#074643] text-white py-20 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#00d68f]">
                <span className="w-2 h-2 rounded-full bg-[#00d68f]"></span>
                Recognition & Academic Honors
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white mt-2 tracking-tight">
                Felicitations & Achievements
              </h2>
            </div>
            <Link
              href="/achievements"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/70 text-white text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-[#074643] transition w-fit"
            >
              Explore Full Gallery →
            </Link>
          </div>

          {activeAchievement && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-7 relative">
                <div className="relative h-[340px] sm:h-[430px] rounded-[2.2rem] overflow-hidden border-2 border-white/20 shadow-2xl bg-[#042d2b]">
                  <img
                    src={resolveAssetUrl(activeAchievement.imageUrl)}
                    alt={activeAchievement.title}
                    className="w-full h-full object-cover transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#042d2b] via-[#042d2b]/35 to-transparent" />

                  <div className="absolute top-5 left-5 bg-white text-zinc-950 px-5 py-2.5 rounded-2xl shadow-xl flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00d68f]" />
                    <span className="text-xs font-extrabold uppercase tracking-wider">
                      {activeAchievement.category}
                    </span>
                    <span className="text-xs font-semibold text-zinc-500 border-l border-zinc-300 pl-3">
                      {activeAchievement.date}
                    </span>
                  </div>

                  <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8">
                    <span className="stroke-text text-3xl sm:text-4xl font-extrabold tracking-widest block mb-1">
                      0{activeAchIndex + 1}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                      {activeAchievement.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-200 mt-2 leading-relaxed line-clamp-3">
                      {activeAchievement.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-center">
                <div className="relative pl-6 border-l-2 border-white/20 space-y-4">
                  {achievements.map((item, idx) => {
                    const isActive = idx === activeAchIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveAchIndex(idx)}
                        className={`w-full text-left relative rounded-2xl p-4 sm:p-5 transition-all cursor-pointer border ${
                          isActive
                            ? "bg-white text-zinc-950 border-white shadow-xl translate-x-1"
                            : "bg-white/5 text-white border-white/10 hover:bg-white/10"
                        }`}
                      >
                        <span
                          className={`absolute -left-[31px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-[#074643] transition ${
                            isActive ? "bg-[#00d68f] scale-125" : "bg-white/40"
                          }`}
                        />

                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className={`text-[11px] font-extrabold uppercase tracking-wider ${
                              isActive ? "text-[#0c6862]" : "text-[#00d68f]"
                            }`}
                          >
                            {item.category}
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              isActive ? "text-zinc-500" : "text-white/60"
                            }`}
                          >
                            {item.date}
                          </span>
                        </div>
                        <h4 className="text-sm sm:text-base font-extrabold leading-snug">
                          {item.title}
                        </h4>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          STUDENT NOTES & RESOURCES PREVIEW
          ========================================================================= */}
      <section className="relative bg-white text-zinc-900 py-16">
        <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-3 bg-[#074643]"></div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0c6862]">
                <span className="w-2 h-2 rounded-full bg-[#00d68f]"></span>
                Academic Repository
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-black mt-2 tracking-tight">
                Student Notes & Resources
              </h2>
            </div>
            <Link
              href="/resources"
              className="inline-flex items-center gap-2 bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-full transition shadow-sm w-fit"
            >
              Browse All Resources →
            </Link>
          </div>

          {/* Search Bar instead of Tag Tabs */}
          <div className="mb-8 flex flex-col sm:flex-row gap-3">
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
                value={resourceSearch}
                onChange={(e) => setResourceSearch(e.target.value)}
                placeholder="Search notes, aptitude kits, interview guides, or subjects..."
                className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] pl-11 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#074643]"
              />
              {resourceSearch && (
                <button
                  type="button"
                  onClick={() => setResourceSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500 hover:text-black cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
            <Link
              href={`/resources${resourceSearch ? `?search=${encodeURIComponent(resourceSearch)}` : ""}`}
              className="inline-flex items-center justify-center bg-[#074643] hover:bg-[#053533] text-white text-xs font-bold uppercase tracking-wider px-7 py-3 rounded-full transition shrink-0"
            >
              Search Repository
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredHomeResources.map((res) => (
              <div
                key={res.id}
                className="rounded-[1.75rem] border-2 border-[#7e6d97]/70 p-6 bg-white shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-[#074643] text-white text-[11px] font-bold uppercase">
                      {res.fileType}
                    </span>
                    <span className="text-xs font-semibold text-zinc-500">
                      {res.downloadsCount} downloads
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-black leading-snug">
                    {res.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 mt-2 line-clamp-3">
                    {res.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {res.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-[11px] font-semibold text-zinc-700"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/resources?tag=${encodeURIComponent(res.tags[0] || "all")}`}
                  className="mt-5 inline-flex items-center justify-center gap-2 bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full transition"
                >
                  Open in Repository
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          CONTACT & OFFICE HOURS SLOT BOOKING
          ========================================================================= */}
      <section id="contact" className="relative bg-[#f9fafb] border-t border-zinc-200 py-16">
        <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-3 bg-[#074643]"></div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0c6862]">
                <span className="w-2 h-2 rounded-full bg-[#00d68f]"></span>
                Student Mentoring & Queries
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-black tracking-tight">
                Office Hours & Contact
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Students can book a 15-minute mentoring slot for project guidance or send academic inquiries directly to the professor&apos;s inbox.
              </p>
              <div className="rounded-2xl border border-zinc-300 bg-white p-5 space-y-2 text-xs sm:text-sm">
                <p className="font-bold text-black">Weekly Mentoring Schedule:</p>
                <p className="text-zinc-600">• Monday: 3:00 PM – 5:00 PM (Room 304)</p>
                <p className="text-zinc-600">• Thursday: 3:00 PM – 5:00 PM (Research Lab)</p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[2rem] border-2 border-[#7e6d97] bg-white p-6 sm:p-8 shadow-sm">
                <div className="flex gap-2 mb-6">
                  <button
                    type="button"
                    onClick={() => setInqType("office_hours")}
                    className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition ${
                      inqType === "office_hours"
                        ? "bg-[#074643] text-white"
                        : "bg-[#f9fafb] border border-zinc-300 text-zinc-700"
                    }`}
                  >
                    Book Office Hours
                  </button>
                  <button
                    type="button"
                    onClick={() => setInqType("contact")}
                    className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition ${
                      inqType === "contact"
                        ? "bg-[#074643] text-white"
                        : "bg-[#f9fafb] border border-zinc-300 text-zinc-700"
                    }`}
                  >
                    General Message
                  </button>
                </div>

                {inqSuccess && (
                  <div className="mb-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-bold">
                    ✓ {inqSuccess}
                  </div>
                )}

                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={inqName}
                      onChange={(e) => setInqName(e.target.value)}
                      placeholder="Your Full Name *"
                      className="rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm"
                    />
                    <input
                      type="email"
                      required
                      value={inqEmail}
                      onChange={(e) => setInqEmail(e.target.value)}
                      placeholder="Your College Email *"
                      className="rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm"
                    />
                  </div>

                  {inqType === "office_hours" && (
                    <select
                      value={inqSlot}
                      onChange={(e) => setInqSlot(e.target.value)}
                      className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm"
                    >
                      <option value="Monday 3:00 PM – 4:00 PM">Monday 3:00 PM – 4:00 PM</option>
                      <option value="Monday 4:00 PM – 5:00 PM">Monday 4:00 PM – 5:00 PM</option>
                      <option value="Thursday 3:00 PM – 4:00 PM">Thursday 3:00 PM – 4:00 PM</option>
                      <option value="Thursday 4:00 PM – 5:00 PM">Thursday 4:00 PM – 5:00 PM</option>
                    </select>
                  )}

                  <input
                    type="text"
                    value={inqSubject}
                    onChange={(e) => setInqSubject(e.target.value)}
                    placeholder={
                      inqType === "office_hours"
                        ? "Topic (e.g. Final Year Project Review)"
                        : "Subject"
                    }
                    className="w-full rounded-full border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm"
                  />

                  <textarea
                    rows={3}
                    required
                    value={inqMessage}
                    onChange={(e) => setInqMessage(e.target.value)}
                    placeholder="Write your message or discussion points..."
                    className="w-full rounded-2xl border border-zinc-300 bg-[#f9fafb] px-4 py-2.5 text-sm"
                  />

                  <button
                    type="submit"
                    disabled={inqSending}
                    className="bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider px-7 py-3.5 rounded-full transition cursor-pointer"
                  >
                    {inqSending
                      ? "Sending..."
                      : inqType === "office_hours"
                      ? "Request Mentoring Slot"
                      : "Send Message"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
