"use client";

import { useEffect, useState } from "react";
import { fetchAchievements, resolveAssetUrl } from "../../lib/api";
import { Achievement } from "../../types";

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchAchievements()
      .then((res) => {
        if (res?.data) setAchievements(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    "All",
    ...Array.from(new Set(achievements.map((a) => a.category).filter(Boolean))),
  ];

  const filtered =
    selectedCategory === "All"
      ? achievements
      : achievements.filter((a) => a.category === selectedCategory);

  const featured = filtered[0] || null;
  const remaining = filtered.slice(1);
  const activeModal = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div className="w-full bg-white min-h-screen font-sans relative">
      {/* Teal Hero Banner */}
      <section className="bg-[#074643] text-white pt-12 pb-6 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="stroke-text text-2xl sm:text-3xl font-extrabold tracking-widest uppercase">
              MILESTONES & HONORS
            </h2>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mt-2 tracking-tight">
              Felicitations & Achievements
            </h1>
            <p className="text-zinc-200/90 text-sm sm:text-base mt-3 max-w-xl">
              A curated chronicle of academic awards, keynote felicitations, and research honors.
            </p>
          </div>

          <div className="bg-white text-zinc-950 px-6 py-4 rounded-3xl shadow-xl shrink-0 w-fit">
            <span className="text-3xl font-extrabold text-black leading-none block">
              {achievements.length}
            </span>
            <span className="text-xs font-bold text-zinc-600 uppercase tracking-wider mt-1 block">
              Documented Honors
            </span>
          </div>
        </div>

        {/* Organic Wave */}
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
      <section className="py-12 relative">
        <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-3 bg-[#074643]"></div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-6">
            <div className="flex flex-wrap items-center gap-2.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#074643] text-white shadow-sm"
                      : "border border-zinc-300 bg-[#f9fafb] text-zinc-800 hover:border-[#074643]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
              Showing {filtered.length} {filtered.length === 1 ? "Honor" : "Honors"}
            </span>
          </div>

          {loading ? (
            <div className="text-center py-20 text-zinc-500 text-sm font-medium">
              Loading achievements...
            </div>
          ) : !featured ? (
            <div className="rounded-[2rem] border-2 border-[#7e6d97]/60 p-12 text-center">
              <p className="text-zinc-600 font-semibold">
                No achievements or felicitations added yet.
              </p>
            </div>
          ) : (
            <>
              {/* Featured Flagship Honor Split Showcase */}
              <div className="rounded-[2.4rem] bg-[#074643] text-white overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12">
                <div
                  onClick={() => setLightboxIndex(0)}
                  className="lg:col-span-7 relative min-h-[300px] sm:min-h-[400px] cursor-pointer group overflow-hidden"
                >
                  <img
                    src={resolveAssetUrl(featured.imageUrl)}
                    alt={featured.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-5 left-5 bg-white text-black px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-lg">
                    Featured • {featured.category}
                  </div>
                </div>

                <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="stroke-text text-4xl font-extrabold tracking-widest">
                        01
                      </span>
                      <span className="px-3.5 py-1 rounded-full bg-white/10 text-[#00d68f] text-xs font-bold">
                        {featured.date}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                      {featured.title}
                    </h2>
                    <p className="text-sm sm:text-base text-zinc-200/90 mt-4 leading-relaxed">
                      {featured.description}
                    </p>
                  </div>

                  <button
                    onClick={() => setLightboxIndex(0)}
                    className="mt-8 w-fit inline-flex items-center gap-2 bg-white text-[#074643] hover:bg-[#00d68f] hover:text-black text-xs font-extrabold uppercase tracking-wider px-6 py-3 rounded-full transition cursor-pointer"
                  >
                    Inspect Full Photo ↗
                  </button>
                </div>
              </div>

              {/* Alternating Asymmetric Editorial Rows */}
              {remaining.length > 0 && (
                <div className="space-y-12">
                  {remaining.map((item, idx) => {
                    const actualIndex = idx + 1;
                    const isEven = idx % 2 === 0;
                    const numLabel = String(actualIndex + 1).padStart(2, "0");

                    return (
                      <div
                        key={item.id}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border-b border-zinc-200/80 pb-12 last:border-b-0 last:pb-0"
                      >
                        {/* Image Frame */}
                        <div
                          onClick={() => setLightboxIndex(actualIndex)}
                          className={`lg:col-span-6 relative cursor-pointer group ${
                            isEven ? "lg:order-2" : "lg:order-1"
                          }`}
                        >
                          <div className="relative h-72 sm:h-80 rounded-[2rem] overflow-hidden border-2 border-[#7e6d97]/70 shadow-lg bg-zinc-100">
                            <img
                              src={resolveAssetUrl(item.imageUrl)}
                              alt={item.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                            />
                          </div>
                          <div className="absolute -bottom-4 left-6 bg-[#074643] text-white px-5 py-2 rounded-full shadow-lg flex items-center gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-[#00d68f]" />
                            <span className="text-xs font-bold uppercase tracking-wider">
                              {item.category}
                            </span>
                          </div>
                        </div>

                        {/* Editorial Story Block */}
                        <div
                          className={`lg:col-span-6 space-y-4 ${
                            isEven ? "lg:order-1" : "lg:order-2"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="text-4xl font-black text-[#074643]/20 tracking-tighter">
                              {numLabel}
                            </span>
                            <span className="px-4 py-1 rounded-full border border-zinc-300 bg-[#f9fafb] text-xs font-bold text-zinc-700">
                              {item.date}
                            </span>
                          </div>

                          <h3 className="text-2xl sm:text-3xl font-extrabold text-black leading-snug">
                            {item.title}
                          </h3>

                          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                            {item.description}
                          </p>

                          <button
                            onClick={() => setLightboxIndex(actualIndex)}
                            className="inline-flex items-center gap-2 bg-[#172322] hover:bg-black text-white text-xs font-bold uppercase tracking-wider px-6 py-2.5 rounded-full transition cursor-pointer"
                          >
                            View Full Image ↗
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Lightbox Modal with Prev / Next Navigation */}
      {activeModal && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="bg-white rounded-[2rem] max-w-3xl w-full overflow-hidden shadow-2xl border-2 border-[#7e6d97]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-72 sm:h-[420px] bg-zinc-950">
              <img
                src={resolveAssetUrl(activeModal.imageUrl)}
                alt={activeModal.title}
                className="w-full h-full object-contain"
              />
              <button
                onClick={() => setLightboxIndex(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white text-black font-bold shadow-lg flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>

              {filtered.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length)
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-black font-bold shadow-lg flex items-center justify-center cursor-pointer"
                    aria-label="Previous"
                  >
                    ←
                  </button>
                  <button
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % filtered.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-black font-bold shadow-lg flex items-center justify-center cursor-pointer"
                    aria-label="Next"
                  >
                    →
                  </button>
                </>
              )}
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3.5 py-1 rounded-full bg-[#074643] text-white text-xs font-bold uppercase">
                  {activeModal.category}
                </span>
                <span className="text-xs font-bold text-zinc-500">{activeModal.date}</span>
              </div>
              <h3 className="text-2xl font-extrabold text-black">{activeModal.title}</h3>
              <p className="text-sm text-zinc-700 mt-3 leading-relaxed">
                {activeModal.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
