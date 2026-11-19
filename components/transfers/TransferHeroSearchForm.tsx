"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface TransferHeroSearchFormProps {
  resolvedPrimary?: string;
  initialPickup?: string;
  initialDrop?: string;
  initialDate?: string;
  initialTime?: string;
  initialVehicleType?: string;
  onSearch?: (values: { pickup: string; drop: string; date: string; time: string; vehicleType: string }) => void;
}

const POPULAR_DESTINATION_CHIPS = [
  "Statue of Unity (Kevadia)",
  "Dubai Downtown & Marina",
  "Munnar Hill Station",
  "Agra Taj Mahal",
  "Abu Dhabi Grand Mosque",
  "Goa Beach Resorts",
  "Pune Expressway",
  "Pattaya Beach City",
  "Sentosa Island Singapore",
];

const VEHICLE_TYPES = [
  { label: "All Vehicles", value: "All" },
  { label: "Sedan", value: "Sedan" },
  { label: "MPV / SUV", value: "MPV" },
  { label: "Van / Minibus", value: "Van" },
  { label: "Luxury", value: "Luxury" },
];

export default function TransferHeroSearchForm({
  resolvedPrimary = "#0284c7",
  initialPickup = "",
  initialDrop = "",
  initialDate = "",
  initialTime = "10:00",
  initialVehicleType = "All",
  onSearch,
}: TransferHeroSearchFormProps) {
  const router = useRouter();

  const [pickup, setPickup] = useState(initialPickup);
  const [drop, setDrop] = useState(initialDrop);
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const [vehicleType, setVehicleType] = useState(initialVehicleType);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ pickup, drop, date, time, vehicleType });
      return;
    }

    const params = new URLSearchParams();
    if (pickup.trim()) params.set("pickup", pickup.trim());
    if (drop.trim()) params.set("drop", drop.trim());
    if (date) params.set("date", date);
    if (time) params.set("time", time);
    if (vehicleType && vehicleType !== "All") params.set("vehicleType", vehicleType);

    const queryStr = params.toString();
    router.push(queryStr ? `/transfers?${queryStr}` : `/transfers`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-lg space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Pickup Field */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Pickup Location
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              🛫
            </span>
            <input
              type="text"
              placeholder="Airport, hotel, or city..."
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Drop Destination Field */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Drop-off Destination
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              📍
            </span>
            <input
              type="text"
              placeholder="Hotel, resort, or landmark..."
              value={drop}
              onChange={(e) => setDrop(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Date & Time Field */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Pickup Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Time
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-2 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>
        </div>

        {/* Vehicle Type & Search CTA */}
        <div className="flex flex-col sm:flex-row gap-2 items-end">
          <div className="w-full sm:flex-1">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Vehicle Type
            </label>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            >
              {VEHICLE_TYPES.map((vt) => (
                <option key={vt.value} value={vt.value}>
                  {vt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity shrink-0"
            style={{ backgroundColor: resolvedPrimary }}
          >
            Search Transfers
          </button>
        </div>
      </div>

      {/* Suggestion Chips under Destination Field */}
      <div className="pt-2 border-t border-slate-100">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-2">
          Popular Destinations:
        </span>
        <div className="inline-flex flex-wrap gap-1.5 mt-1 sm:mt-0">
          {POPULAR_DESTINATION_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setDrop(chip)}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
