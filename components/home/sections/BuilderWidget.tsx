"use client";

import React from "react";
import Link from "next/link";
import type { ModuleHomeSection } from "@/types/module-home.types";

export interface BuilderWidgetProps {
  section: ModuleHomeSection;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items?: any;
  resolvedPrimary?: string;
}

export default function BuilderWidget({
  section,
  resolvedPrimary = "#0284c7",
}: BuilderWidgetProps) {
  const steps = [
    { num: "1", title: "Select Destinations", desc: "Choose cities, nights & travel dates" },
    { num: "2", title: "Pick Hotels & Tours", desc: "Handpick verified stays & skip-the-line activities" },
    { num: "3", title: "Chauffeur & Transfers", desc: "Airport meet-and-greet with dedicated vehicles" },
    { num: "4", title: "Instant Quote", desc: "Transparent all-inclusive price with custom PDF itinerary" },
  ];

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-850 to-blue-950 text-white p-6 sm:p-10 shadow-lg">
      <div className="max-w-2xl mb-8">
        <span
          className="text-[11px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full text-white inline-block mb-3 shadow-xs"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Tailor-Made Holidays
        </span>
        <h3 className="font-extrabold text-xl sm:text-2xl lg:text-3xl tracking-tight text-white mb-2">
          {section.title || "Build Your Custom Dream Itinerary"}
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {section.subtitle || "Customize every single day of your trip with personalized private tours, luxury stays, and chauffeur transfers."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {steps.map((st) => (
          <div
            key={st.num}
            className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex flex-col justify-between"
          >
            <div className="w-8 h-8 rounded-full bg-white/20 text-white font-extrabold text-sm flex items-center justify-center mb-3">
              {st.num}
            </div>
            <div>
              <h4 className="font-bold text-sm text-white mb-1">{st.title}</h4>
              <p className="text-xs text-slate-300 leading-relaxed">{st.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <Link
          href={section.viewAllHref || "/build-package"}
          className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs sm:text-sm font-extrabold text-white text-center shadow-md hover:opacity-90 transition-opacity"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Start Customizing Your Holiday →
        </Link>
        <Link
          href="/packages"
          className="w-full sm:w-auto px-5 py-3 rounded-xl text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white text-center transition-colors border border-white/15"
        >
          View Ready-Made Packages
        </Link>
      </div>
    </div>
  );
}
