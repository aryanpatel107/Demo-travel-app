"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface FlightHeroSearchFormProps {
  resolvedPrimary?: string;
  initialOrigin?: string;
  initialDestination?: string;
  initialDepart?: string;
  initialCabinClass?: string;
  onSearch?: (values: {
    origin: string;
    destination: string;
    depart: string;
    cabinClass: string;
  }) => void;
}

const POPULAR_DESTINATIONS = [
  "Dubai (DXB)",
  "London (LHR)",
  "Kuala Lumpur (KUL)",
  "Singapore (SIN)",
  "Langkawi (LGK)",
];

const CABIN_OPTIONS = [
  { label: "Economy", value: "Economy" },
  { label: "Premium Economy", value: "Premium" },
  { label: "Business Class", value: "Business Class" },
];

export default function FlightHeroSearchForm({
  resolvedPrimary = "#0284c7",
  initialOrigin = "Ahmedabad (AMD)",
  initialDestination = "Dubai (DXB)",
  initialDepart = "",
  initialCabinClass = "Economy",
  onSearch,
}: FlightHeroSearchFormProps) {
  const router = useRouter();

  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [depart, setDepart] = useState(initialDepart);
  const [cabinClass, setCabinClass] = useState(initialCabinClass);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ origin, destination, depart, cabinClass });
      return;
    }

    const params = new URLSearchParams();
    if (origin.trim()) params.set("origin", origin.trim());
    if (destination.trim()) params.set("destination", destination.trim());
    if (depart) params.set("depart", depart);
    if (cabinClass && cabinClass !== "Economy") params.set("cabinClass", cabinClass);

    const queryStr = params.toString();
    router.push(queryStr ? `/flights?${queryStr}` : `/flights`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-lg space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Origin Field */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Flying From
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              🛫
            </span>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="Origin airport or city..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Destination Field with Popular Suggestion Chips below */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Flying To
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              🛬
            </span>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Destination airport or city..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Departure Date */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Departure Date
          </label>
          <div className="relative">
            <input
              type="date"
              value={depart}
              onChange={(e) => setDepart(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Cabin Class */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Cabin Class
          </label>
          <select
            value={cabinClass}
            onChange={(e) => setCabinClass(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          >
            {CABIN_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Suggestion Chips under the fields */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[11px] font-bold text-slate-400 mr-1">
          Popular:
        </span>
        {POPULAR_DESTINATIONS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDestination(d)}
            className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
              destination === d
                ? "bg-slate-900 text-white border-slate-900 font-bold"
                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 font-medium"
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Search Submit Button */}
      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          className="w-full sm:w-auto px-7 py-3 rounded-xl font-black text-sm text-white shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2"
          style={{ backgroundColor: resolvedPrimary }}
        >
          <span>Search Flights</span>
          <span>→</span>
        </button>
      </div>
    </form>
  );
}
