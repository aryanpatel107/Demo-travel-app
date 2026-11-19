"use client";

import React from "react";
import type { ModuleHomeSection } from "@/types/module-home.types";

export interface SeoTextData {
  heading?: string;
  intro?: string;
  body?: string;
  highlights?: string[];
  tips?: string;
}

export interface SeoTextProps {
  section: ModuleHomeSection;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: any;
  resolvedPrimary?: string;
}

export default function SeoText({
  section,
  items,
}: SeoTextProps) {
  const data: SeoTextData = Array.isArray(items) ? items[0] || {} : items || {};
  const heading = data.heading || section.title || "Travel Guide & Highlights";
  const intro = data.intro || data.body || section.subtitle || "";

  if (!intro && !data.body) return null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-4">
      <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
        {heading}
      </h3>
      <div className="text-xs sm:text-sm text-slate-600 leading-relaxed space-y-3">
        {intro && <p>{intro}</p>}
        {data.body && data.body !== intro && <p>{data.body}</p>}
      </div>

      {data.highlights && data.highlights.length > 0 && (
        <div className="pt-2">
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-2">
            Top Highlights
          </h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
            {data.highlights.map((h, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.tips && (
        <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-100 text-xs text-sky-900 leading-relaxed">
          <span className="font-bold">💡 Traveler Tip: </span>
          {data.tips}
        </div>
      )}
    </div>
  );
}
