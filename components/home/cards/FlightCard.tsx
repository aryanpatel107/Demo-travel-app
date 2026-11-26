"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { FlightItem } from "@/types/module-home.types";
import { isPriceOnRequest } from "./cardUtils";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface FlightCardProps {
  item: FlightItem;
  resolvedPrimary?: string;
}

function extractAirportCode(airportStr?: string, cityFallback = ""): string {
  if (!airportStr) return cityFallback.slice(0, 3).toUpperCase();
  const match = airportStr.match(/\(([A-Z]{3})\)/);
  if (match) return match[1];
  return cityFallback.slice(0, 3).toUpperCase();
}

export default function FlightCard({
  item,
  resolvedPrimary = "#0284c7",
}: FlightCardProps) {
  const [logoError, setLogoError] = useState(false);
  const { formatPrice, t } = useLocalization();

  const price = item.price;
  const currency = item.currency || "INR";
  const onReq = isPriceOnRequest(price);
  const priceDisplay = onReq
    ? t("label.priceOnRequest", "Price on request")
    : formatPrice(price!, currency);

  const originCode = extractAirportCode(item.originAirport, item.originCity);
  const destCode = extractAirportCode(item.destinationAirport, item.destinationCity);
  const cabin = item.cabinClass || "Economy";
  const stops = item.stops || "Non-Stop";
  const duration = item.duration || "Direct";

  const detailUrl = `/flights/${encodeURIComponent(item.id || `${item.originCity}-to-${item.destinationCity}`)}`;

  return (
    <div className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 hover:border-slate-300">
      {/* 1. Card Top: Airline Branding & Badges */}
      <div className="p-4 pb-3 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/60">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href={detailUrl}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden"
          >
            {item.airlineLogo && !logoError ? (
              <img
                src={item.airlineLogo}
                alt={item.airline}
                className="h-full w-full object-contain p-1"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="text-base">✈️</span>
            )}
          </Link>
          <div className="min-w-0">
            <Link
              href={detailUrl}
              className="font-extrabold text-xs sm:text-sm text-slate-900 truncate group-hover:text-blue-600 transition-colors block"
            >
              {item.airline || "Commercial Airline"}
            </Link>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
              <span>{item.flightNumber || "Flight"}</span>
              <span>•</span>
              <span>{cabin}</span>
            </div>
          </div>
        </div>

        {/* Non-stop / Stops badge & Wishlist Heart */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full ${
              stops.toLowerCase().includes("non")
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                : "bg-amber-50 text-amber-700 border border-amber-200/80"
            }`}
          >
            {stops}
          </span>
          <WishlistHeartButton
            item={{
              id: String(item.id || `${item.originCity}-to-${item.destinationCity}`),
              type: "flight",
              title: `${item.originCity} to ${item.destinationCity} (${item.airline})`,
              subtitle: `${item.flightNumber || ""} • ${cabin}`,
              image: item.airlineLogo || "",
              price: priceDisplay,
              link: detailUrl,
              badge: stops,
              location: `${item.originCity} → ${item.destinationCity}`,
            }}
            className="relative! top-auto! right-auto! z-auto"
            size="sm"
          />
        </div>
      </div>

      {/* 2. Route Timeline Graphic */}
      <Link href={detailUrl} className="p-4.5 sm:p-5 flex-1 flex flex-col justify-center block">
        <div className="flex items-center justify-between gap-3">
          {/* Origin */}
          <div className="text-left flex-1 min-w-0">
            <div className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              {item.departureTime || "--:--"}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-0.5 truncate">
              {originCode}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {item.originCity}
            </div>
          </div>

          {/* Flight Path Graphic */}
          <div className="flex-1 flex flex-col items-center px-1 max-w-[120px]">
            <span className="text-[10px] font-semibold text-slate-400 mb-1">
              {duration}
            </span>
            <div className="relative w-full flex items-center justify-center">
              <div className="w-full border-t border-dashed border-slate-300" />
              <div className="absolute text-slate-500 text-xs transform rotate-90 sm:rotate-45">
                ✈️
              </div>
            </div>
            <span className="text-[9px] font-medium text-slate-400 mt-1 uppercase tracking-wider">
              {stops}
            </span>
          </div>

          {/* Destination */}
          <div className="text-right flex-1 min-w-0">
            <div className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              {item.arrivalTime || "--:--"}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-0.5 truncate">
              {destCode}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {item.destinationCity}
            </div>
          </div>
        </div>

        {/* 3. Flight Amenities & Inclusions Chips */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
          {item.baggageAllowance && (
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
              <span>🧳</span>
              <span className="truncate max-w-[160px]">{item.baggageAllowance}</span>
            </span>
          )}
          {item.mealIncluded && (
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-medium">
              <span>🍱</span>
              <span className="truncate max-w-[170px]">{item.mealIncluded}</span>
            </span>
          )}
          {item.availableSeats && item.availableSeats < 25 && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700">
              Only {item.availableSeats} seats left
            </span>
          )}
        </div>
      </Link>

      {/* 4. Bottom Pinned Pricing & Action CTA */}
      <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
        <div>
          <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-bold">
            {onReq ? t("label.fare", "Fare") : t("label.startsFrom", "Starts From")}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="font-extrabold text-base sm:text-lg text-slate-900">
              {priceDisplay}
            </span>
            {!onReq && (
              <span className="text-[11px] text-slate-500 font-medium">
                /{t("label.person", "person")}
              </span>
            )}
          </div>
        </div>

        <Link
          href={detailUrl}
          className="shrink-0 text-xs font-bold px-4 py-2 rounded-xl text-white shadow-xs hover:opacity-90 transition-opacity flex items-center gap-1.5 whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          <span>{t("action.bookFlight", "Book Flight")}</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  );
}
