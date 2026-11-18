"use client";

import React from "react";
import { CROSS_SELL_SECTIONS } from "./moduleSections.config";
import ModuleSection from "./ModuleSection";

interface CrossSellBlockProps {
  resolvedPrimary?: string;
}

export default function CrossSellBlock({
  resolvedPrimary = "#0284c7",
}: CrossSellBlockProps) {
  return (
    <div
      className="mt-14 sm:mt-20 space-y-12 border-t border-slate-200/80 pt-12"
      style={{ paddingBottom: "clamp(48px, 8vw, 96px)" }}
    >
      {/* Header Badge & Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span
          className="inline-block text-[11px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Explore More Travel Options
        </span>
        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Curated Holidays & Popular Experiences
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Discover all-inclusive packages, pure vegetarian dining, and seamless transfers across top worldwide destinations.
        </p>
      </div>

      {/* Package Rows: Dubai, Jain, International, Domestic */}
      <div className="space-y-12">
        {CROSS_SELL_SECTIONS.map((section) => (
          <ModuleSection
            key={section.id}
            config={section}
            resolvedPrimary={resolvedPrimary}
            activeModule="PACKAGE"
          />
        ))}
      </div>
    </div>
  );
}
