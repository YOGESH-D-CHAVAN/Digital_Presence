"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackVisit } from "../lib/api";

export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname && !pathname.startsWith("/admin")) {
      trackVisit(pathname);
    }
  }, [pathname]);

  return null;
}
