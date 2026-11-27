"use client";

import React from "react";

interface MetricCardProps {
  percentage: number;
  label: string;
}

export function MetricCard({ percentage, label }: MetricCardProps) {
  const width = 180;
  const height = 120;
  const r = 18;
  const perimeter = 2 * (width + height - 4 * r) + 2 * Math.PI * r;
  const strokeDashoffset = perimeter - (perimeter * Math.min(100, Math.max(0, percentage))) / 100;

  return (
    <div className="relative w-full aspect-[3/2] flex flex-col items-center justify-center p-4">
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox={`0 0 ${width} ${height}`}
      >
        <rect
          x="4"
          y="4"
          width={width - 8}
          height={height - 8}
          rx={r}
          ry={r}
          fill="#ffffff"
          stroke="#e4e4e7"
          strokeWidth="4"
        />
        <rect
          x="4"
          y="4"
          width={width - 8}
          height={height - 8}
          rx={r}
          ry={r}
          fill="none"
          stroke="#0c6862"
          strokeWidth="4.5"
          strokeDasharray={perimeter}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 text-center">
        <span className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight block leading-none">
          {percentage}%
        </span>
        <span className="text-xs font-bold text-zinc-800 mt-1.5 block">
          {label}
        </span>
      </div>
    </div>
  );
}
