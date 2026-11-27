import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#074643] text-white border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-white/80">
        <p>© {new Date().getFullYear()} Academic Digital Presence. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <Link href="/achievements" className="hover:text-white transition-colors">
            Achievements
          </Link>
          <Link href="/resources" className="hover:text-white transition-colors">
            Resources
          </Link>
          <Link href="/admin" className="hover:text-white transition-colors">
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
