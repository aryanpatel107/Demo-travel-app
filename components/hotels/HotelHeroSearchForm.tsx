"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface HotelHeroSearchFormProps {
  resolvedPrimary?: string;
  initialDestination?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: string;
  onSearch?: (values: {
    destination: string;
    checkIn: string;
    checkOut: string;
    guests: string;
  }) => void;
}

const POPULAR_HOTEL_DESTINATIONS = [
  "Dubai",
  "Abu Dhabi",
  "Goa",
  "Singapore",
  "Bangkok",
  "Bali",
  "Dwarka",
  "Jaipur",
];

const GUEST_ROOM_OPTIONS = [
  { label: "2 Guests, 1 Room", value: "2 Guests, 1 Room" },
  { label: "1 Guest, 1 Room", value: "1 Guest, 1 Room" },
  { label: "3 Guests, 1 Room", value: "3 Guests, 1 Room" },
  { label: "Family (4 Guests, 2 Rooms)", value: "Family, 2 Rooms" },
  { label: "Group (6+ Guests, 3 Rooms)", value: "Group, 3 Rooms" },
];

export default function HotelHeroSearchForm({
  resolvedPrimary = "#0284c7",
  initialDestination = "",
  initialCheckIn = "",
  initialCheckOut = "",
  initialGuests = "2 Guests, 1 Room",
  onSearch,
}: HotelHeroSearchFormProps) {
  const router = useRouter();

  const [destination, setDestination] = useState(initialDestination);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(initialGuests);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ destination, checkIn, checkOut, guests });
      return;
    }

    const params = new URLSearchParams();
    if (destination.trim()) params.set("destination", destination.trim());
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests && guests !== "2 Guests, 1 Room") params.set("guests", guests);

    const queryStr = params.toString();
    router.push(queryStr ? `/hotels?${queryStr}` : `/hotels`);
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
            Destination / City
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              🏨
            </span>
            <input
              type="text"
              placeholder="Where are you going? (e.g. Dubai, Goa)..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Check-in Date */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Check-in Date
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              📅
            </span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Check-out Date */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Check-out Date
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              📅
            </span>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Guests & Rooms */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Guests &amp; Rooms
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              👥
            </span>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all appearance-none cursor-pointer"
            >
              {GUEST_ROOM_OPTIONS.map((opt) => (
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
          {POPULAR_HOTEL_DESTINATIONS.map((chip) => (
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
          <span>Search Hotels</span>
        </button>
      </div>
    </form>
  );
}
