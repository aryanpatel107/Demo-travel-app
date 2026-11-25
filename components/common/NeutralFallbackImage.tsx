"use client";

import React from "react";

interface NeutralFallbackImageProps {
  title?: string;
  category?: string;
  module?: string;
  className?: string;
  compact?: boolean;
}

function getCategoryIcon(moduleName?: string, categoryName?: string): string {
  const text = `${moduleName || ""} ${categoryName || ""}`.toLowerCase();
  if (text.includes("flight") || text.includes("airline")) return "✈️";
  if (text.includes("hotel") || text.includes("room") || text.includes("resort") || text.includes("stay")) return "🏨";
  if (text.includes("car") || text.includes("rental")) return "🚗";
  if (text.includes("transfer") || text.includes("cab") || text.includes("vehicle") || text.includes("taxi")) return "🚕";
  if (text.includes("tour") || text.includes("activity") || text.includes("experience") || text.includes("safari")) return "🧭";
  if (text.includes("cruise") || text.includes("ship") || text.includes("boat") || text.includes("ferry")) return "🚢";
  if (text.includes("package") || text.includes("holiday") || text.includes("trip")) return "🏖️";
  if (text.includes("restaurant") || text.includes("dining") || text.includes("food") || text.includes("cafe")) return "🍽️";
  if (text.includes("visa")) return "📄";
  return "📍";
}

export function NeutralFallbackImage({
  title = "No preview available",
  category,
  module,
  className = "w-full h-full min-h-[160px]",
  compact = false,
}: NeutralFallbackImageProps) {
  const icon = getCategoryIcon(module, category);
  const displayCategory = category || module || "";

  return (
    <div
      className={`relative flex flex-col items-center justify-center p-4 text-center overflow-hidden bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 text-slate-100 select-none ${className}`}
      role="img"
      aria-label={title}
    >
      {/* Background ambient radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-slate-700/30 via-transparent to-transparent pointer-events-none" />

      {/* Decorative Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b08_1px,transparent_1px),linear-gradient(to_bottom,#1e293b08_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center justify-center gap-2 max-w-[85%]">
        <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md shadow-inner text-2xl border border-white/10">
          <span>{icon}</span>
        </div>

        {title && !compact && (
          <h4 className="font-semibold text-xs sm:text-sm text-slate-200 line-clamp-2 leading-snug">
            {title}
          </h4>
        )}

        {displayCategory && !compact && (
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/5">
            {displayCategory}
          </span>
        )}
      </div>
    </div>
  );
}

export default NeutralFallbackImage;
