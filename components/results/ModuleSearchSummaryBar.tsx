"use client";

import React, { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import SearchWidget from "@/components/home/SearchWidget";
import useModuleHome from "@/hooks/useModuleHome";
import { useAppConfig } from "@/components/RemoteConfigProvider";

interface ModuleSearchSummaryBarProps {
  module: string;
  destination?: string;
  details?: string;
  totalCount?: number;
  activeFilterCount?: number;
  onOpenMobileFilters?: () => void;
}

export default function ModuleSearchSummaryBar({
  module,
  destination = "All Destinations",
  details,
  totalCount,
  activeFilterCount = 0,
  onOpenMobileFilters,
}: ModuleSearchSummaryBarProps) {
  const [isModifyOpen, setIsModifyOpen] = useState(false);
  const searchParams = useSearchParams();
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = primaryColor || branding?.primaryColor || "#0284c7";
  const { data: layout } = useModuleHome(module);

  const searchParamValues = useMemo(() => {
    if (!searchParams) return {};
    const obj: Record<string, unknown> = {};
    searchParams.forEach((val, key) => {
      obj[key] = val;
    });
    return obj;
  }, [searchParams]);

  return (
    <div
      className="sticky z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-neutral-200/90 dark:border-slate-800 shadow-xs transition-[top] duration-200 ease-out"
      style={{ top: "var(--header-h, 0px)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex items-center justify-between gap-3">
          {/* Summary Text */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {destination}
              </span>
              {typeof totalCount === "number" && (
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-neutral-100 dark:bg-slate-800 text-neutral-600 dark:text-neutral-300">
                  {totalCount} {totalCount === 1 ? "result" : "results"}
                </span>
              )}
            </div>
            {details && (
              <p className="text-xs text-neutral-500 dark:text-neutral-400 font-medium truncate mt-0.5">
                {details}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile Filter Trigger Button */}
            {onOpenMobileFilters && (
              <button
                type="button"
                onClick={onOpenMobileFilters}
                className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold text-slate-700 bg-white hover:bg-neutral-50 shadow-2xs"
              >
                <svg
                  className="w-3.5 h-3.5 text-neutral-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  />
                </svg>
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span
                    className="w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    {activeFilterCount}
                  </span>
                )}
              </button>
            )}

            {/* Modify Search Toggle Button */}
            <button
              type="button"
              onClick={() => setIsModifyOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shadow-2xs"
              style={
                isModifyOpen
                  ? {
                      backgroundColor: resolvedPrimary,
                      borderColor: resolvedPrimary,
                      color: "#ffffff",
                    }
                  : {
                      backgroundColor: "#ffffff",
                      borderColor: "#e5e7eb",
                      color: "#1e293b",
                    }
              }
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <span>{isModifyOpen ? "Close Search" : "Modify Search"}</span>
            </button>
          </div>
        </div>

        {/* Slide-down Modify Search Widget */}
        {isModifyOpen && (
          <div className="mt-3 pt-3 border-t border-neutral-100 animate-fadeIn">
            {layout?.search?.fields ? (
              <SearchWidget
                module={module}
                fields={layout.search.fields}
                actionUrl={layout.search.actionUrl}
                submitLabel={layout.search.submitLabel || "Update Results"}
                resolvedPrimary={resolvedPrimary}
                initialValues={searchParamValues}
              />
            ) : (
              <div className="h-24 bg-neutral-50 rounded-xl p-4 flex items-center justify-center text-xs text-neutral-400">
                Loading search form...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
