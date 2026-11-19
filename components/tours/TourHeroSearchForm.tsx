"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface TourHeroSearchFormProps {
  resolvedPrimary?: string;
  initialDestination?: string;
  initialDate?: string;
  initialCategory?: string;
  initialTravelers?: string;
  onSearch?: (values: {
    destination: string;
    date: string;
    category: string;
    travelers: string;
  }) => void;
}

const POPULAR_TOUR_DESTINATIONS = [
  "Dubai",
  "Abu Dhabi",
  "Singapore",
  "Bangkok",
  "Phuket",
  "Bali",
  "Goa",
  "Kuala Lumpur",
];

const TOUR_CATEGORIES = [
  { label: "All Categories", value: "All" },
  { label: "Desert Safari", value: "Desert Safari" },
  { label: "Sightseeing & City Tours", value: "Sightseeing" },
  { label: "Cruises & Boat Tours", value: "Cruise" },
  { label: "Theme Parks & Waterparks", value: "Theme Park" },
  { label: "Island & Adventure Tours", value: "Adventure" },
];

const TRAVELER_OPTIONS = [
  { label: "2 Adults", value: "2 Adults" },
  { label: "1 Adult Solo", value: "1 Adult" },
  { label: "Family (2 Adults, 2 Kids)", value: "Family" },
  { label: "Group (5+ Adults)", value: "Group" },
];

export default function TourHeroSearchForm({
  resolvedPrimary = "#0284c7",
  initialDestination = "",
  initialDate = "",
  initialCategory = "All",
  initialTravelers = "2 Adults",
  onSearch,
}: TourHeroSearchFormProps) {
  const router = useRouter();

  const [destination, setDestination] = useState(initialDestination);
  const [date, setDate] = useState(initialDate);
  const [category, setCategory] = useState(initialCategory);
  const [travelers, setTravelers] = useState(initialTravelers);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ destination, date, category, travelers });
      return;
    }

    const params = new URLSearchParams();
    if (destination.trim()) params.set("destination", destination.trim());
    if (date) params.set("date", date);
    if (category && category !== "All") params.set("category", category);
    if (travelers && travelers !== "2 Adults") params.set("travelers", travelers);

    const queryStr = params.toString();
    router.push(queryStr ? `/tours?${queryStr}` : `/tours`);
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
            Destination / Activity
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              🧭
            </span>
            <input
              type="text"
              placeholder="Search experiences (e.g. Dubai, Safari)..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Date Field */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Travel Date
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              📅
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Category Field */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Activity Category
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              🏷️
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none cursor-pointer"
            >
              {TOUR_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-xs text-slate-400">
              ▼
            </span>
          </div>
        </div>

        {/* Travelers Field */}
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
          {POPULAR_TOUR_DESTINATIONS.map((chip) => (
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
          <span>Search Activities</span>
        </button>
      </div>
    </form>
  );
}
