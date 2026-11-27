"use client";

import { useEffect, useState } from "react";
import { fetchPublications } from "../../lib/api";
import { Publication } from "../../types";

export default function PublicationsPage() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchPublications()
      .then((res) => {
        if (res?.data) setPublications(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const years = ["All", ...Array.from(new Set(publications.map((p) => p.year)))];

  const filtered = publications.filter((p) => {
    const matchesYear = selectedYear === "All" || p.year === selectedYear;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.authors.toLowerCase().includes(q) ||
      p.journal.toLowerCase().includes(q);
    return matchesYear && matchesSearch;
  });

  const handleCopyBibtex = (pub: Publication) => {
    const key = pub.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12) + pub.year;
    const bib = `@article{${key},\n  title={${pub.title}},\n  author={${pub.authors}},\n  journal={${pub.journal}},\n  year={${pub.year}}${pub.doiUrl ? `,\n  url={${pub.doiUrl}}` : ""}\n}`;
    navigator.clipboard?.writeText(bib);
    setCopiedId(pub.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="w-full bg-white min-h-screen font-sans relative">
      {/* Teal Hero Banner */}
      <section className="bg-[#074643] text-white pt-12 pb-6 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="stroke-text text-2xl sm:text-3xl font-extrabold tracking-widest uppercase">
              RESEARCH & SCHOLARSHIP
            </h2>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2 tracking-tight">
              Research Publications
            </h1>
            <p className="text-zinc-200/90 text-sm sm:text-base mt-3 max-w-xl">
              Peer-reviewed journal articles, conference proceedings, and academic citations.
            </p>
          </div>
          <div className="bg-white text-zinc-950 px-6 py-4 rounded-3xl shadow-xl shrink-0 w-fit">
            <span className="text-3xl font-extrabold text-black leading-none block">
              {publications.length}
            </span>
            <span className="text-xs font-bold text-zinc-600 uppercase tracking-wider mt-1 block">
              Published Papers
            </span>
          </div>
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

      <section className="py-12 relative">
        <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-3 bg-[#074643]"></div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Search & Year Filter */}
          <div className="rounded-[2rem] border-2 border-[#7e6d97]/70 p-6 bg-white shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search paper title, authors, or journal..."
              className="flex-1 rounded-full border border-zinc-300 bg-[#f9fafb] px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#074643]"
            />
            <div className="flex flex-wrap gap-2">
              {years.map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                    selectedYear === yr
                      ? "bg-[#074643] text-white"
                      : "border border-zinc-300 bg-[#f9fafb] text-zinc-800 hover:border-[#074643]"
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-zinc-500 text-sm">Loading publications...</div>
          ) : filtered.length === 0 ? (
            <div className="rounded-[2rem] border-2 border-zinc-200 p-12 text-center text-zinc-600 font-semibold">
              No publications matched your filter.
            </div>
          ) : (
            <div className="space-y-6">
              {filtered.map((pub, idx) => {
                const isExpanded = expandedId === pub.id;
                return (
                  <div
                    key={pub.id}
                    className="rounded-[2rem] border-2 border-[#0c6862]/80 bg-white p-6 sm:p-8 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="px-3.5 py-1 rounded-full bg-[#074643] text-white text-xs font-bold">
                          {pub.year}
                        </span>
                        <span className="text-xs font-bold text-[#0c6862] uppercase tracking-wider">
                          {pub.journal}
                        </span>
                      </div>
                      <span className="text-2xl font-black text-zinc-200">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-extrabold text-black leading-snug">
                      {pub.title}
                    </h3>
                    <p className="text-sm font-semibold text-zinc-700">{pub.authors}</p>

                    {isExpanded && pub.abstract && (
                      <div className="p-4 rounded-2xl bg-[#f9fafb] border border-zinc-200 text-sm text-zinc-700 leading-relaxed">
                        <span className="font-bold text-zinc-900 block mb-1">Abstract:</span>
                        {pub.abstract}
                      </div>
                    )}

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      {pub.abstract && (
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : pub.id)}
                          className="px-5 py-2 rounded-full border border-zinc-300 bg-[#f9fafb] hover:border-[#074643] text-xs font-bold uppercase tracking-wider cursor-pointer"
                        >
                          {isExpanded ? "Hide Abstract" : "Read Abstract"}
                        </button>
                      )}

                      <button
                        onClick={() => handleCopyBibtex(pub)}
                        className="px-5 py-2 rounded-full bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        {copiedId === pub.id ? "✓ Copied BibTeX" : "Copy BibTeX"}
                      </button>

                      {pub.doiUrl && (
                        <a
                          href={pub.doiUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-5 py-2 rounded-full border border-[#074643] text-[#074643] hover:bg-[#074643] hover:text-white text-xs font-bold uppercase tracking-wider transition"
                        >
                          View Paper / DOI ↗
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
