"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SearchWidget from "@/components/home/SearchWidget";
import useModuleHome from "@/hooks/useModuleHome";
import { useAppConfig } from "@/components/RemoteConfigProvider";

interface SearchSummaryBarProps {
  destination?: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  rooms?: number;
  nationality?: string;
  nights?: number;
  totalCount?: number;
  onOpenMobileFilters?: () => void;
  activeFilterCount?: number;
}

export default function SearchSummaryBar({
  destination = "All Destinations",
  checkIn,
  checkOut,
  adults = 2,
  children = 0,
  rooms = 1,
  nationality,
  nights = 1,
  totalCount,
  onOpenMobileFilters,
  activeFilterCount = 0,
}: SearchSummaryBarProps) {
  const [isModifyOpen, setIsModifyOpen] = useState(false);
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = primaryColor || branding?.primaryColor || "#0284c7";
  const { data: layout } = useModuleHome("HOTEL");

  // Format dates for display
  const formatDateDisplay = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formattedIn = formatDateDisplay(checkIn);
  const formattedOut = formatDateDisplay(checkOut);
  const dateSummary =
    formattedIn && formattedOut
      ? `${formattedIn} – ${formattedOut} · ${nights} ${nights === 1 ? "Night" : "Nights"}`
      : "Flexible Dates";

  const guestSummary = `${adults} ${adults === 1 ? "Adult" : "Adults"}${
    children > 0 ? `, ${children} ${children === 1 ? "Child" : "Children"}` : ""
  } · ${rooms} ${rooms === 1 ? "Room" : "Rooms"}`;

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
                  {totalCount} {totalCount === 1 ? "property" : "properties"}
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 font-medium truncate mt-0.5">
              <span>{dateSummary}</span>
              <span className="mx-1.5 text-neutral-300 dark:text-neutral-600">|</span>
              <span>{guestSummary}</span>
              {nationality && (
                <>
                  <span className="mx-1.5 text-neutral-300 dark:text-neutral-600">|</span>
                  <span className="uppercase">{nationality}</span>
                </>
              )}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile Filter Button */}
            {onOpenMobileFilters && (
              <button
                type="button"
                onClick={onOpenMobileFilters}
                className="lg:hidden relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-neutral-100 dark:bg-slate-800 hover:bg-neutral-200 dark:hover:bg-slate-700 active:scale-95 transition-all"
              >
                <svg
                  className="w-4 h-4 text-neutral-500"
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
                    className="w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white shadow-xs transition-all active:scale-95 hover:opacity-95"
              style={{ backgroundColor: resolvedPrimary }}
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
                  strokeWidth={2.2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <span>{isModifyOpen ? "Close Form" : "Modify Search"}</span>
              <svg
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isModifyOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Collapsible Search Form Drawer */}
        {isModifyOpen && (
          <div className="pt-3 pb-1 border-t border-neutral-100 mt-2.5 animate-fadeIn">
            {layout?.search?.fields ? (
              <SearchWidget
                fields={layout.search.fields}
                actionUrl="/hotels"
                module="HOTEL"
                submitLabel="Update Search"
                resolvedPrimary={resolvedPrimary}
              />
            ) : (
              <div className="h-24 bg-neutral-100 rounded-xl animate-pulse" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
