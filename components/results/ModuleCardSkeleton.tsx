"use client";

import React from "react";

interface ModuleCardSkeletonProps {
  cardType?: string;
  viewMode?: "grid" | "list" | "rows";
}

export default function ModuleCardSkeleton({
  cardType = "HotelResultCard",
  viewMode = "grid",
}: ModuleCardSkeletonProps) {
  if (viewMode === "rows" || cardType === "FlightResultRow") {
    return (
      <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs animate-pulse flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="w-12 h-12 rounded-xl bg-neutral-200 shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-32 bg-neutral-200 rounded-md" />
            <div className="h-3 w-48 bg-neutral-100 rounded-md" />
          </div>
        </div>
        <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
          <div className="h-5 w-24 bg-neutral-200 rounded-md" />
          <div className="h-8 w-28 bg-neutral-200 rounded-xl" />
        </div>
      </div>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs animate-pulse flex flex-col sm:flex-row h-auto sm:h-52">
        <div className="w-full sm:w-56 h-48 sm:h-full bg-neutral-200 shrink-0" />
        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="h-4 w-1/4 bg-neutral-200 rounded-md" />
            <div className="h-5 w-3/4 bg-neutral-200 rounded-md" />
            <div className="h-3 w-1/2 bg-neutral-100 rounded-md" />
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
            <div className="h-6 w-24 bg-neutral-200 rounded-md" />
            <div className="h-9 w-28 bg-neutral-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  // Grid Card skeleton (Default for Hotel, Tour, Package)
  return (
    <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs animate-pulse flex flex-col">
      <div className="w-full h-48 bg-neutral-200" />
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="h-3 w-16 bg-neutral-200 rounded-md" />
            <div className="h-3 w-12 bg-neutral-200 rounded-md" />
          </div>
          <div className="h-5 w-4/5 bg-neutral-200 rounded-md" />
          <div className="h-3 w-3/5 bg-neutral-100 rounded-md" />
        </div>
        <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
          <div>
            <div className="h-2.5 w-14 bg-neutral-100 rounded mb-1" />
            <div className="h-5 w-20 bg-neutral-200 rounded-md" />
          </div>
          <div className="h-8 w-24 bg-neutral-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
