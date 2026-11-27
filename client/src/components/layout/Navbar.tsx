"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { fetchPortfolio, resolveAssetUrl } from "../../lib/api";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cvUrl, setCvUrl] = useState("#");

  useEffect(() => {
    fetchPortfolio()
      .then((res) => {
        if (res?.data?.about?.cvUrl) {
          setCvUrl(res.data.about.cvUrl);
        }
      })
      .catch(() => {});
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/#about" },
    { label: "Achievements", href: "/achievements" },
    { label: "Publications", href: "/publications" },
    { label: "Resources", href: "/resources" },
    { label: "Contact", href: "/#contact" },
    { label: "Admin", href: "/admin" },
  ];

  const resolvedCv = cvUrl && cvUrl !== "#" ? resolveAssetUrl(cvUrl) : "/#about";
  const hasRealCv = cvUrl && cvUrl !== "#";

  return (
    <header className="w-full bg-[#4a7471]/95 text-white sticky top-0 z-50 backdrop-blur-md border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/images/logo-transparent.png"
            alt="Logo"
            width={48}
            height={28}
            className="h-7 w-auto object-contain"
            priority
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/90">
          {navLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : !item.href.includes("#") && pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`hover:text-white transition-colors ${
                  isActive ? "text-white font-bold underline underline-offset-4" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={resolvedCv}
            target={hasRealCv ? "_blank" : undefined}
            rel={hasRealCv ? "noopener noreferrer" : undefined}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full border border-white/70 text-white text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-[#074643] transition-all duration-200"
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

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border border-white/30 text-white"
            aria-label="Toggle Menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#074643] border-t border-white/10 px-4 py-3 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-white/90 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
