"use client";

import React from "react";
import type { ModuleFeatureCard } from "@/types/module-home.types";

export interface FeatureCardsProps {
  items: ModuleFeatureCard[];
  resolvedPrimary?: string;
}

export default function FeatureCards({
  items,
}: FeatureCardsProps) {
  if (!items || items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 my-2">
      {items.map((card, idx) => {
        const bgToken =
          card.colorToken === "blue" ? "bg-blue-50/60 border-blue-100 text-blue-900" :
          card.colorToken === "emerald" ? "bg-emerald-50/60 border-emerald-100 text-emerald-900" :
          card.colorToken === "amber" ? "bg-amber-50/60 border-amber-100 text-amber-900" :
          "bg-white border-slate-200/80 text-slate-900";

        return (
          <div
            key={card.id || idx}
            className={`rounded-2xl border p-5 sm:p-6 shadow-xs flex flex-col justify-start transition-all hover:shadow-md ${bgToken}`}
          >
            <div className="w-12 h-12 rounded-xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-2xl mb-3.5 shrink-0">
              {card.icon}
            </div>
            <h4 className="font-extrabold text-sm sm:text-base mb-1.5 text-slate-900">
              {card.title}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {card.text}
            </p>
          </div>
        );
      })}
    </div>
  );
}
