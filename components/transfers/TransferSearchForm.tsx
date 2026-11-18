"use client";

import React from "react";

interface TransferSearchFormProps {
  pickup: string;
  setPickup: (val: string) => void;
  drop: string;
  setDrop: (val: string) => void;
  date: string;
  setDate: (val: string) => void;
  time: string;
  setTime: (val: string) => void;
  vehicleType: string;
  setVehicleType: (val: string) => void;
  onClearFilters: () => void;
  totalResults: number;
}

const VEHICLE_CATEGORIES = [
  { label: "All Vehicles", value: "All" },
  { label: "Sedan", value: "Sedan" },
  { label: "MPV / SUV", value: "MPV" },
  { label: "Van / Minibus", value: "Van" },
  { label: "Luxury", value: "Luxury" },
];

const POPULAR_PICKUPS = [
  "All",
  "Ahmedabad (AMD)",
  "Dubai (DXB)",
  "Cochin (COK)",
  "Goa (GOX/GOI)",
  "Delhi (DEL)",
  "Mumbai (BOM)",
  "Singapore (SIN)",
  "Bali (DPS)",
  "Bangkok (BKK)",
  "Jaipur (JAI)"
];

export default function TransferSearchForm({
  pickup,
  setPickup,
  drop,
  setDrop,
  date,
  setDate,
  time,
  setTime,
  vehicleType,
  setVehicleType,
  onClearFilters,
  totalResults,
}: TransferSearchFormProps) {
  const hasActiveFilters = Boolean(
    (pickup && pickup !== "All") || drop || (vehicleType && vehicleType !== "All")
  );

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <span>🔍</span> Find Your Chauffeur Transfer
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare airport pickups, intercity expressway cabs, and luxury VIP vans
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-100 transition-colors self-start sm:self-auto"
          >
            Clear Filters (Showing {totalResults})
          </button>
        )}
      </div>

      {/* Main Search Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
        {/* Pickup Location */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Pickup Airport / City
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              🛫
            </span>
            <input
              type="text"
              placeholder="e.g. Ahmedabad, Dubai, Goa..."
              value={pickup === "All" ? "" : pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Drop Location */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Destination / Hotel
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              📍
            </span>
            <input
              type="text"
              placeholder="e.g. Statue of Unity, Marina, Taj Mahal..."
              value={drop}
              onChange={(e) => setDrop(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Date Picker */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Transfer Date
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              📅
            </span>
            <input
              type="date"
              min={new Date().toISOString().split("T")[0]}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Time Picker */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Pickup Time
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              🕒
            </span>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Vehicle Category Pills */}
      <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100">
        <span className="text-xs font-bold text-slate-500 mr-1">Vehicle Class:</span>
        {VEHICLE_CATEGORIES.map((cat) => {
          const isSelected = vehicleType === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => setVehicleType(cat.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                isSelected
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat.label}
            </button>
          );
        })}

        {/* Quick city presets */}
        <div className="ml-auto hidden xl:flex items-center gap-1.5 text-xs text-slate-400">
          <span className="font-medium">Quick hubs:</span>
          {["Ahmedabad", "Dubai", "Goa", "Delhi"].map((hub) => (
            <button
              key={hub}
              type="button"
              onClick={() => setPickup(hub)}
              className="hover:text-blue-600 underline font-semibold text-slate-600"
            >
              {hub}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

