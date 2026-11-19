"use client";

import React from "react";
import Link from "next/link";
import type { ModuleHomeSection } from "@/types/module-home.types";
import { formatPrice } from "../cards/cardUtils";

export interface RouteGroupDestination {
  destination: string;
  destinationCity: string;
  airline?: string;
  startingPrice: number;
  currency?: string;
  flightCount?: number;
}

export interface RouteGroup {
  origin: string;
  originCity: string;
  destinations: RouteGroupDestination[];
}

export interface RouteGroupCardsProps {
  section: ModuleHomeSection;
  items: RouteGroup[];
  resolvedPrimary?: string;
}

export default function RouteGroupCards({
  items,
  resolvedPrimary = "#0284c7",
}: RouteGroupCardsProps) {
  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-8">
      {items.map((group, gIdx) => (
        <div key={group.origin || gIdx} className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
            <span className="text-lg">🛫</span>
            <h4 className="font-extrabold text-sm sm:text-base text-slate-800">
              Popular Routes Departing From <span className="text-blue-600">{group.originCity || group.origin}</span> ({group.origin})
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {group.destinations?.map((dest, dIdx) => {
              const priceDisplay = formatPrice(dest.startingPrice, dest.currency || "INR");

              return (
                <Link
                  key={dest.destination || dIdx}
                  href={`/flights?origin=${encodeURIComponent(group.origin)}&destination=${encodeURIComponent(dest.destination)}`}
                  className="group rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 group-hover:text-blue-600">
                      <span>{group.origin}</span>
                      <span className="text-slate-400">→</span>
                      <span className="truncate">{dest.destinationCity || dest.destination}</span>
                    </div>
                    {dest.airline && (
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {dest.airline}
                      </p>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
                      From
                    </span>
                    <span
                      className="text-xs sm:text-sm font-extrabold"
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
      ))}
    </div>
  );
}
