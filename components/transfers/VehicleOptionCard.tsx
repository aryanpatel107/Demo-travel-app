"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLocalization, CurrencyCode } from "@/components/localization/LocalizationContext";

interface VehicleOptionCardProps {
  item: {
    id: string;
    vehicleClass?: string;
    category?: string;
    model?: string;
    name?: string;
    seats?: number;
    maxPax?: number;
    luggage?: number;
    maxBags?: number;
    features?: string[];
    price?: number;
    currency?: string;
    cancellationPolicy?: string | null;
    image?: string;
    imageUrl?: string;
    hasAc?: boolean;
    hasFreeWaiting?: boolean;
    freeWaitingMinutes?: number;
    hasFlightTracking?: boolean;
    hasMeetAndGreet?: boolean;
    transferServiceId?: string;
    routeTitle?: string;
    pickup?: string;
    dropoff?: string;
  };
  resolvedPrimary?: string;
}

export default function VehicleOptionCard({
  item,
  resolvedPrimary = "#0284c7",
}: VehicleOptionCardProps) {
  const searchParams = useSearchParams();
  const { formatPrice, currency } = useLocalization();
  const [imgError, setImgError] = useState(false);

  // Search parameters for detail link
  const pickup = searchParams?.get("pickup") || item.pickup || "";
  const dropoff = searchParams?.get("dropoff") || searchParams?.get("drop") || item.dropoff || "";
  const date = searchParams?.get("date") || searchParams?.get("checkIn") || "";
  const time = searchParams?.get("time") || "10:00";
  const passengers = searchParams?.get("passengers") || "2";
  const tripType = searchParams?.get("tripType") || "oneway";
  const returnDate = searchParams?.get("returnDate") || "";
  const returnTime = searchParams?.get("returnTime") || "";

  // Target detail URL
  const detailParams = new URLSearchParams();
  if (pickup) detailParams.set("pickup", pickup);
  if (dropoff) detailParams.set("dropoff", dropoff);
  if (date) detailParams.set("date", date);
  if (time) detailParams.set("time", time);
  if (passengers) detailParams.set("passengers", passengers);
  if (tripType) detailParams.set("tripType", tripType);
  if (returnDate) detailParams.set("returnDate", returnDate);
  if (returnTime) detailParams.set("returnTime", returnTime);
  if (item.id) detailParams.set("vehicle", item.id);

  const targetServiceId = item.transferServiceId || "trf-ahmedabad-somnath-dwarka";
  const detailHref = `/transfers/${encodeURIComponent(targetServiceId)}?${detailParams.toString()}`;

  // Vehicle data resolution
  const modelName = item.model || item.name || "Transfer Vehicle";
  const category = item.category || item.vehicleClass || "Sedan";
  const seats = item.seats ?? item.maxPax ?? 4;
  const luggage = item.luggage ?? item.maxBags ?? 3;
  const rawImage = item.image || item.imageUrl || "/images/vehicles/sedan/exterior-sedan-dzire.jpg";

  // Feature chips: max 4 from real boolean fields
  const featureChips: Array<{ label: string; icon: string }> = [];
  if (item.hasAc !== false) {
    featureChips.push({ label: "Air Conditioning", icon: "ac" });
  }
  if (item.hasFreeWaiting !== false) {
    const mins = item.freeWaitingMinutes || 60;
    featureChips.push({ label: `${mins}m Free Waiting`, icon: "clock" });
  }
  if (item.hasFlightTracking !== false) {
    featureChips.push({ label: "Flight Tracking", icon: "plane" });
  }
  if (item.hasMeetAndGreet !== false) {
    featureChips.push({ label: "Meet & Greet", icon: "user" });
  }
  const displayFeatures = featureChips.slice(0, 4);

  // Cancellation line (only if data has it)
  const cancellationText = item.cancellationPolicy && item.cancellationPolicy.trim().length > 0
    ? item.cancellationPolicy.trim()
    : null;

  // Price formatting
  const hasValidPrice = typeof item.price === "number" && item.price > 0;
  const priceDisplay = hasValidPrice
    ? formatPrice(item.price as number, (item.currency as CurrencyCode) || currency || "INR")
    : null;

  return (
    <div
      data-vehicle-option-card="true"
      data-vehicle-id={item.id}
      data-category={category}
      data-seats={seats}
      className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col md:flex-row group"
    >
      {/* 1. Vehicle Photo Column */}
      <div className="relative w-full md:w-64 lg:w-72 h-48 md:h-auto shrink-0 bg-slate-100 flex items-center justify-center overflow-hidden">
        {!imgError && rawImage ? (
          <Image
            src={rawImage}
            alt={modelName}
            fill
            sizes="(max-width: 768px) 100vw, 300px"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 7h8m-8 4h8m-5 4h5M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-xs font-semibold mt-2">{category}</span>
          </div>
        )}

        {/* Category Pill Tag Overlay on Image */}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-white/95 text-slate-800 shadow-xs backdrop-blur-xs border border-slate-200/50">
            {category}
          </span>
        </div>
      </div>

      {/* 2. Main Vehicle Info & Feature Chips */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between min-w-0">
        <div className="space-y-3">
          {/* Model Name & Capacity Header */}
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              {modelName}
            </h3>
          </div>

          {/* Seating and Luggage Capacity */}
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 flex-wrap">
            <div className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span>Max {seats} passengers</span>
            </div>

            <span className="text-slate-300">•</span>

            <div className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              <span>{luggage} luggage</span>
            </div>
          </div>

          {/* Feature Chips (AC, Free Waiting, Flight Tracking, Meet & Greet) */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {displayFeatures.map((chip, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 text-slate-700"
              >
                {chip.icon === "ac" && (
                  <svg className="w-3 h-3 text-sky-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v18m9-9H3m15.364 6.364l-12.728-12.728m12.728 0L5.636 18.364" />
                  </svg>
                )}
                {chip.icon === "clock" && (
                  <svg className="w-3 h-3 text-emerald-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                {chip.icon === "plane" && (
                  <svg className="w-3 h-3 text-indigo-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
                {chip.icon === "user" && (
                  <svg className="w-3 h-3 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )}
                <span>{chip.label}</span>
              </span>
            ))}
          </div>

          {/* Cancellation Line (Only if data has it) */}
          {cancellationText && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium pt-1">
              <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              <span className="truncate">{cancellationText}</span>
            </div>
          )}
        </div>
      </div>

      {/* 3. Price & "Book now" CTA Column */}
      <div className="p-4 sm:p-5 md:w-56 lg:w-64 border-t md:border-t-0 md:border-l border-slate-100 flex md:flex-col justify-between items-end md:justify-center gap-3 bg-slate-50/50 shrink-0">
        <div className="text-left md:text-right">
          {hasValidPrice ? (
            <>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900">
                {priceDisplay}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                total, per vehicle
              </div>
            </>
          ) : (
            <div className="text-sm font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
              Price on request
            </div>
          )}
        </div>

        <Link
          href={detailHref}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-xs hover:opacity-90 active:scale-95 transition-all text-center whitespace-nowrap cursor-pointer"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Book now
        </Link>
      </div>
    </div>
  );
}
