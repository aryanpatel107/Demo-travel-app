"use client";

import React from "react";

interface PackageSlimTrustStripProps {
  resolvedPrimary?: string;
}

export default function PackageSlimTrustStrip({
  resolvedPrimary = "#0284c7",
}: PackageSlimTrustStripProps) {
  const items = [
    {
      icon: "✨",
      title: "Customized Itineraries",
      desc: "Personalize every hotel, transfer, and sightseeing tour to match your family's travel pace",
    },
    {
      icon: "🏷️",
      title: "All-Inclusive Transparent Pricing",
      desc: "Clear upfront fares covering 4★/5★ hotels, daily breakfast, luxury transfers, and entry passes",
    },
    {
      icon: "🥗",
      title: "100% Pure Veg & Jain Meals",
      desc: "Guaranteed Jain Maharaj dining and vegetarian food arrangements across all tours",
    },
  ];

  return (
    <section className="my-10 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="mb-3 text-center sm:text-left flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: resolvedPrimary }}
        />
        <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
          Why book holiday packages with us
        </h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        {items.map((it, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-3 ${
              idx > 0 ? "pt-3 md:pt-0 md:pl-4" : ""
            }`}
          >
            <span className="text-2xl shrink-0">{it.icon}</span>
            <div className="min-w-0">
              <span className="text-xs font-bold text-slate-900 block truncate">
                {it.title}
              </span>
              <span className="text-[11px] text-slate-500 block truncate">
                {it.desc}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
