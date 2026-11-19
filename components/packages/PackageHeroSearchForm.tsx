"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface PackageHeroSearchFormProps {
  resolvedPrimary?: string;
  initialDestination?: string;
  initialMonth?: string;
  initialDuration?: string;
  initialTravelers?: string;
  onSearch?: (values: {
    destination: string;
    month: string;
    duration: string;
    travelers: string;
  }) => void;
}

const POPULAR_PACKAGE_DESTINATIONS = [
  "Dubai",
  "Bali",
  "Kashmir",
  "Kerala",
  "Maldives",
  "Vietnam",
  "Singapore",
  "Rajasthan",
];

const TRAVEL_MONTHS = [
  { label: "Any Month", value: "All" },
  { label: "Next 30 Days", value: "Next 30 Days" },
  { label: "December 2026", value: "December 2026" },
  { label: "January 2027", value: "January 2027" },
  { label: "February 2027", value: "February 2027" },
  { label: "Summer 2027", value: "Summer 2027" },
];

const DURATION_OPTIONS = [
  { label: "All Durations", value: "All" },
  { label: "Short Break (3 - 4 Nights)", value: "short" },
  { label: "Standard Holiday (5 - 7 Nights)", value: "medium" },
  { label: "Grand Tour (8+ Nights)", value: "long" },
];

const TRAVELER_OPTIONS = [
  { label: "2 Adults", value: "2 Adults" },
  { label: "1 Adult Solo", value: "1 Adult" },
  { label: "Family (2 Adults, 2 Kids)", value: "Family" },
  { label: "Group (4+ Pax)", value: "Group" },
];

export default function PackageHeroSearchForm({
  resolvedPrimary = "#0284c7",
  initialDestination = "",
  initialMonth = "All",
  initialDuration = "All",
  initialTravelers = "2 Adults",
  onSearch,
}: PackageHeroSearchFormProps) {
  const router = useRouter();

  const [destination, setDestination] = useState(initialDestination);
  const [month, setMonth] = useState(initialMonth);
  const [duration, setDuration] = useState(initialDuration);
  const [travelers, setTravelers] = useState(initialTravelers);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ destination, month, duration, travelers });
      return;
    }

    const params = new URLSearchParams();
    if (destination.trim()) params.set("destination", destination.trim());
    if (month && month !== "All") params.set("month", month);
    if (duration && duration !== "All") params.set("duration", duration);
    if (travelers && travelers !== "2 Adults") params.set("travelers", travelers);

    const queryStr = params.toString();
    router.push(queryStr ? `/packages?${queryStr}` : `/packages`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-lg space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Destination Field */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Where to?
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              📦
            </span>
            <input
              type="text"
              placeholder="Search holiday destinations (e.g. Dubai, Bali)..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Travel Month */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Month of Travel
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              📅
            </span>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none cursor-pointer"
            >
              {TRAVEL_MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-xs text-slate-400">
              ▼
            </span>
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Trip Duration
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              ⏱️
            </span>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none cursor-pointer"
            >
              {DURATION_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-xs text-slate-400">
              ▼
            </span>
          </div>
        </div>

        {/* Travelers */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Travelers
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              👥
            </span>
            <select
              value={travelers}
              onChange={(e) => setTravelers(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none cursor-pointer"
            >
              {TRAVELER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-xs text-slate-400">
              ▼
            </span>
          </div>
        </div>
      </div>

      {/* Suggestion Chips under the Destination Field & Action Button */}
      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-600 mr-1">
            Popular:
          </span>
          {POPULAR_PACKAGE_DESTINATIONS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setDestination(chip)}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                destination.toLowerCase() === chip.toLowerCase()
                  ? "bg-blue-50 text-blue-700 border-blue-300 font-bold"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-md transition-all duration-200 hover:opacity-95 hover:scale-[1.01] active:scale-95 shrink-0"
          style={{ backgroundColor: resolvedPrimary }}
        >
          <span>🔍</span>
          <span>Search Packages</span>
        </button>
      </div>
    </form>
  );
}
