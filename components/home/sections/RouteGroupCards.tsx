"use client";

import React from "react";
import Link from "next/link";
import type { ModuleHomeSection } from "@/types/module-home.types";
import { isPriceOnRequest } from "../cards/cardUtils";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface RouteGroupDestination {
  destination: string;
  destinationCity: string;
  destinationAirport?: string;
  airline?: string;
  airlines?: string[];
  startingPrice: number;
  currency?: string;
  flightCount?: number;
}

export interface RouteGroup {
  origin?: string;
  originCity: string;
  originAirport?: string;
  destinations?: RouteGroupDestination[];
  routes?: RouteGroupDestination[];
}

export interface RouteGroupCardsProps {
  section: ModuleHomeSection;
  items: RouteGroup[];
  resolvedPrimary?: string;
}

function extractIata(rawText?: string, city?: string): string {
  if (!rawText && !city) return "";
  const normalized = (city || rawText || "").trim().toLowerCase();
  const knownIata: Record<string, string> = {
    ahmedabad: "AMD",
    mumbai: "BOM",
    delhi: "DEL",
    "new delhi": "DEL",
    goa: "GOI",
    surat: "STV",
    bengaluru: "BLR",
    bangalore: "BLR",
    kolkata: "CCU",
    chennai: "MAA",
    hyderabad: "HYD",
    jaipur: "JAI",
    pune: "PNQ",
    kochi: "COK",
    srinagar: "SXR",
    dubai: "DXB",
    singapore: "SIN",
    london: "LHR",
    bangkok: "BKK",
    kathmandu: "KTM",
    bali: "DPS",
  };
  if (knownIata[normalized]) {
    return knownIata[normalized];
  }
  if (rawText) {
    const match = rawText.match(/\(([A-Z]{3})\)/);
    if (match) return match[1];
    if (rawText.trim().length === 3 && /^[A-Z]{3}$/.test(rawText.trim())) {
      return rawText.trim();
    }
  }
  return (rawText && rawText.length === 3 ? rawText.toUpperCase() : "");
}

function cleanCityName(rawCity?: string, rawAirport?: string): string {
  if (rawCity && rawCity.trim()) {
    return rawCity.replace(/\s*\([A-Z]{3}\).*/, "").trim();
  }
  if (rawAirport) {
    const stripped = rawAirport.replace(/\s*\([A-Z]{3}\).*/, "").trim();
    const parts = stripped.split(",");
    return parts[parts.length - 1].trim();
  }
  return "City";
}

export default function RouteGroupCards({
  items,
  resolvedPrimary = "#0284c7",
}: RouteGroupCardsProps) {
  const { formatPrice, t } = useLocalization();
  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-8">
      {items.map((group, gIdx) => {
        const originCity = cleanCityName(group.originCity, group.originAirport || group.origin);
        const originIata = extractIata(group.originAirport || group.origin, originCity);
        const destList: RouteGroupDestination[] = group.destinations || group.routes || [];

        return (
          <div key={originIata || originCity || gIdx} className="space-y-4">
            {/* Group Header: "Flights from {City}" without airport's long name */}
            <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
              <span className="text-lg">🛫</span>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                {t("label.flightsFrom", "Flights from")} <span style={{ color: resolvedPrimary }}>{originCity}</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {destList.map((dest, dIdx) => {
                const destCity = cleanCityName(dest.destinationCity, dest.destinationAirport || dest.destination);
                const destIata = extractIata(dest.destinationAirport || dest.destination, destCity);
                const priceDisplay = isPriceOnRequest(dest.startingPrice)
                  ? t("label.priceOnRequest", "Price on request")
                  : formatPrice(dest.startingPrice!, dest.currency || "INR");
                const airlineStr = dest.airline || (Array.isArray(dest.airlines) && dest.airlines.length > 0 ? dest.airlines.join(" · ") : "");

                const originLabel = originIata ? `${originCity} (${originIata})` : originCity;
                const destLabel = destIata ? `${destCity} (${destIata})` : destCity;
                const routeTitle = `${originLabel} → ${destLabel}`;

                const cardKey = `${originIata || originCity}-${destIata || destCity}-${airlineStr || dIdx}-${dIdx}`;

                return (
                  <Link
                    key={cardKey}
                    href={`/flights?origin=${encodeURIComponent(originIata || originCity)}&destination=${encodeURIComponent(destIata || destCity)}`}
                    className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      {/* Route Title with city names & IATA only, no cutting to G... */}
                      <div
                        title={routeTitle}
                        className="font-bold text-xs sm:text-[13px] text-slate-900 group-hover:text-blue-600 leading-snug break-words"
                      >
                        {routeTitle}
                      </div>
                      {airlineStr && (
                        <p className="text-[11px] text-slate-500 truncate mt-1">
                          {airlineStr}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
                        {t("label.from", "From")}
                      </span>
                      <span
                        className="text-xs sm:text-sm font-extrabold whitespace-nowrap"
                        style={{ color: resolvedPrimary }}
                      >
                        {priceDisplay}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
