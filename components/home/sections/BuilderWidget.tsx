"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ModuleHomeSection } from "@/types/module-home.types";

export interface BuilderWidgetProps {
  section: ModuleHomeSection;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items?: any;
  resolvedPrimary?: string;
}

export default function BuilderWidget({
  section,
  resolvedPrimary = "#0284c7",
}: BuilderWidgetProps) {
  const router = useRouter();

  // 1. Service checkboxes
  const [services, setServices] = useState<Record<string, boolean>>({
    hotel: true,
    tour: true,
    transfer: true,
    flight: false,
    visa: false,
  });

  // 2. Core Inputs
  const [destination, setDestination] = useState("Dubai");
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split("T")[0];
  });
  const [nights, setNights] = useState(4);
  const [guests, setGuests] = useState("2 Adults, 1 Room");

  // Added service segments
  const [addedSegments, setAddedSegments] = useState<string[]>([
    "Dubai City Center (4 Nights)",
  ]);

  // 3. "Set your preference" collapsible
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [dietary, setDietary] = useState("jain");
  const [hotelGrade, setHotelGrade] = useState("4star");
  const [vehicleClass, setVehicleClass] = useState("innova");

  // 4. Toggles
  const [autoDistribute, setAutoDistribute] = useState(true);
  const [directQuotation, setDirectQuotation] = useState(true);

  const toggleService = (key: string) => {
    setServices((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddSegment = () => {
    if (!destination) return;
    const newSegment = `${destination} (${nights} Nights)`;
    if (!addedSegments.includes(newSegment)) {
      setAddedSegments((prev) => [...prev, newSegment]);
    }
  };

  const handleBuildQuote = () => {
    const activeServices = Object.entries(services)
      .filter(([, active]) => active)
      .map(([k]) => k)
      .join(",");
    const params = new URLSearchParams({
      destination,
      nights: String(nights),
      date,
      guests,
      services: activeServices,
      dietary,
      hotelGrade,
      autoDistribute: String(autoDistribute),
      directQuotation: String(directQuotation),
    });
    router.push(`/build-package?${params.toString()}`);
  };

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
        <div>
          <span
            className="text-[11px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full text-white inline-block mb-2 shadow-xs"
            style={{ backgroundColor: resolvedPrimary }}
          >
            Custom Holiday Builder
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {section.title || "Build Your Custom Package"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {section.subtitle || "Select services, destinations, and dates to assemble a tailored package quote in real time."}
          </p>
        </div>

        {/* Toggles: Auto-distribute & Direct-quotation */}
        <div className="flex items-center gap-4 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/60 shrink-0">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={autoDistribute}
              onChange={(e) => setAutoDistribute(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
            />
            <span>Auto-distribute</span>
          </label>
          <div className="h-4 w-px bg-slate-200" />
          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={directQuotation}
              onChange={(e) => setDirectQuotation(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
            />
            <span>Direct-quotation</span>
          </label>
        </div>
      </div>

      {/* 1. Service Checkboxes */}
      <div className="mb-6">
        <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2.5">
          1. Select Included Services
        </label>
        <div className="flex flex-wrap gap-2.5 sm:gap-3">
          {[
            { key: "hotel", label: "🏨 Hotel Stays" },
            { key: "tour", label: "🎡 Activities & Tours" },
            { key: "transfer", label: "🚗 Chauffeur & Transfers" },
            { key: "flight", label: "✈️ Flights" },
            { key: "visa", label: "🛂 Visa Processing" },
          ].map((srv) => {
            const active = services[srv.key];
            return (
              <button
                key={srv.key}
                type="button"
                onClick={() => toggleService(srv.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-blue-50 border-blue-500 text-blue-700 shadow-xs"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>{srv.label}</span>
                <span className={`text-xs ${active ? "text-blue-600" : "text-slate-400"}`}>
                  {active ? "✓" : "+"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Destination, Date, Nights, Guests, ADD Row */}
      <div className="mb-6">
        <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2.5">
          2. Destination & Travel Dates
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
          {/* Destination */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Destination</label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-xs sm:text-sm font-semibold text-slate-800 bg-neutral-50 focus:bg-white focus:outline-none"
            >
              <option value="Dubai">Dubai, UAE</option>
              <option value="Singapore">Singapore</option>
              <option value="Bali">Bali, Indonesia</option>
              <option value="Maldives">Maldives</option>
              <option value="Kashmir">Kashmir Valley, India</option>
              <option value="Kerala">Kerala Backwaters, India</option>
              <option value="Switzerland">Switzerland Alps</option>
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Start Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-xs sm:text-sm font-semibold text-slate-800 bg-neutral-50 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Nights */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Duration</label>
            <select
              value={nights}
              onChange={(e) => setNights(Number(e.target.value))}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-xs sm:text-sm font-semibold text-slate-800 bg-neutral-50 focus:bg-white focus:outline-none"
            >
              {[3, 4, 5, 6, 7, 8, 9, 10, 12, 14].map((n) => (
                <option key={n} value={n}>
                  {n} Nights ({n + 1} Days)
                </option>
              ))}
            </select>
          </div>

          {/* Guests */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Guests & Rooms</label>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-200 px-3 text-xs sm:text-sm font-semibold text-slate-800 bg-neutral-50 focus:bg-white focus:outline-none"
            >
              <option value="2 Adults, 1 Room">2 Adults, 1 Room</option>
              <option value="1 Adult, 1 Room">1 Adult Solo</option>
              <option value="2 Adults, 2 Kids">Family (2 Adults, 2 Kids)</option>
              <option value="4 Adults, 2 Rooms">Group (4 Adults, 2 Rooms)</option>
            </select>
          </div>

          {/* ADD button */}
          <div>
            <button
              type="button"
              onClick={handleAddSegment}
              className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-xs sm:text-sm transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>➕</span>
              <span>ADD</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Saved Preferences / Segments Display */}
      {addedSegments.length > 0 && (
        <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
          <span className="block text-[10px] font-extrabold uppercase text-slate-400 tracking-wider mb-2">
            Selected Itinerary Segments & Preferences
          </span>
          <div className="flex flex-wrap gap-2">
            {addedSegments.map((seg, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs"
              >
                <span>📍 {seg}</span>
                {addedSegments.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setAddedSegments((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-slate-400 hover:text-red-500 font-black ml-1 text-xs"
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 4. "Set your preference" Collapsible */}
      <div className="mb-6 rounded-2xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setPreferencesOpen(!preferencesOpen)}
          className="w-full p-4 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <span className="text-base">⚙️</span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-800">
              Set Your Preferences (Dietary, Hotel Category & Chauffeur)
            </span>
          </div>
          <span className="text-slate-500 text-sm font-bold">
            {preferencesOpen ? "▲ Collapse" : "▼ Expand"}
          </span>
        </button>

        {preferencesOpen && (
          <div className="p-5 bg-white border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Meal / Dietary Care
              </label>
              <select
                value={dietary}
                onChange={(e) => setDietary(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="jain">🪷 100% Jain Maharaj (No Onion/Garlic)</option>
                <option value="veg">🌱 Pure Vegetarian</option>
                <option value="all">🍽️ Standard Dining</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Preferred Hotel Tier
              </label>
              <select
                value={hotelGrade}
                onChange={(e) => setHotelGrade(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="5star">5★ Luxury Resorts & Palaces</option>
                <option value="4star">4★ Premium City Stays</option>
                <option value="3star">3★ Boutique Quality Stays</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Chauffeur Vehicle Class
              </label>
              <select
                value={vehicleClass}
                onChange={(e) => setVehicleClass(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="innova">Toyota Innova MPV (4-6 Pax)</option>
                <option value="sedan">Private Executive Sedan (1-3 Pax)</option>
                <option value="van">Luxury Coach / Van (7-10 Pax)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* CTA Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <p className="text-xs text-slate-500">
          ⚡ Real-time inventory check with automated package bundle discount
        </p>

        <button
          type="button"
          onClick={handleBuildQuote}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-extrabold text-sm text-white shadow-md hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          style={{ backgroundColor: resolvedPrimary }}
        >
          <span>Generate Itinerary Quote</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
