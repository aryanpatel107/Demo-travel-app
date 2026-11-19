"use client";

import React from "react";
import Link from "next/link";
import type { ModuleHomeSection } from "@/types/module-home.types";

export interface RecentSearchItem {
  id?: string;
  query: string;
  module?: string;
  url: string;
  timestamp?: string;
}

export interface RecentSearchesProps {
  section: ModuleHomeSection;
  items: RecentSearchItem[];
  resolvedPrimary?: string;
}

export default function RecentSearches({
  items,
}: RecentSearchesProps) {
  if (!items || items.length === 0) return null;

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
        🕒 Recent:
      </span>
      {items.map((search, idx) => (
        <Link
          key={search.id || idx}
          href={search.url || "#"}
          className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-blue-400 hover:text-blue-600 transition-all shadow-2xs"
        >
          {search.query}
        </Link>
      ))}
    </div>
  );
}
