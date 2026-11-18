"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { handleDetailBack, getModuleDisplayName } from "@/lib/navigation";

interface DetailTopBarProps {
  moduleKey: string;
  itemTitle: string;
  chip?: React.ReactNode;
  rightAction?: React.ReactNode;
}

export function DetailTopBar({
  moduleKey,
  itemTitle,
  chip,
  rightAction,
}: DetailTopBarProps) {
  const router = useRouter();
  const displayName = getModuleDisplayName(moduleKey);

  return (
    <div className="border-b border-slate-200 bg-white sticky top-0 z-30 shadow-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-3 sm:px-6 py-2.5 gap-2 sm:gap-4 overflow-hidden">
        {/* Left: Back button + Breadcrumbs in single line */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => handleDetailBack(router, moduleKey)}
            className="flex items-center gap-1.5 shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
            title={`Back to ${displayName}`}
            aria-label={`Back to ${displayName}`}
          >
            <span>←</span>
            <span className="hidden sm:inline">Back to {displayName}</span>
            <span className="inline sm:hidden">Back</span>
          </button>

          <span className="text-slate-300 hidden md:inline shrink-0">|</span>

          {/* Breadcrumb - auto truncated, collapses gracefully on small viewports */}
          <nav
            aria-label="Breadcrumb"
            className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-500 min-w-0 truncate"
          >
            <Link
              href={`/?module=${moduleKey}`}
              className="hover:text-slate-900 shrink-0 transition-colors"
            >
              Home
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              href={`/?module=${moduleKey}`}
              className="hover:text-slate-900 shrink-0 transition-colors"
            >
              {displayName}
            </Link>
            <span className="text-slate-300">/</span>
            <span
              className="text-slate-900 font-semibold truncate max-w-[120px] md:max-w-[240px] lg:max-w-[340px]"
              title={itemTitle}
            >
              {itemTitle}
            </span>
          </nav>
        </div>

        {/* Right: Actions / Chip (Single line, shrink-0) */}
        <div className="flex items-center gap-2 shrink-0">
          {rightAction}
          {chip && (
            <div className="shrink-0 max-w-[160px] sm:max-w-[240px] truncate text-xs font-bold">
              {chip}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

