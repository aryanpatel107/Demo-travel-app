"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ModuleHomeSection } from "@/types/module-home.types";

export interface DestinationTile {
  id?: string;
  name?: string;
  city?: string;
  country?: string;
  isDomestic?: boolean;
  category?: string;
  imageUrl?: string;
  images?: string[];
  hotelCount?: number;
  tourCount?: number;
  packageCount?: number;
  count?: number;
  startingPrice?: number;
  currency?: string;
}

export interface TileCarouselProps {
  section: ModuleHomeSection;
  items: DestinationTile[];
  resolvedPrimary?: string;
}

export default function TileCarousel({
  section,
  items,
  resolvedPrimary = "#0284c7",
}: TileCarouselProps) {
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [dynamicChips, setDynamicChips] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch filter chips dynamically if filterEndpoint is provided
  useEffect(() => {
    const endpoint = section.filterEndpoint || (section.module === "TOUR" ? "/api/tours/countries" : null);
    if (!endpoint) return;

    const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5019";
    const cleanPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const directUrl = `${apiBase}${cleanPath}`;

    async function fetchChips() {
      try {
        let res: Response;
        try {
          res = await fetch(directUrl, { cache: "no-store", headers: { "X-Brand": "wanderly" } });
          if (!res.ok) throw new Error("direct failed");
        } catch {
          res = await fetch(cleanPath, { cache: "no-store" });
        }
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.items || [];
        const countryNames: string[] = list
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((c: any) => (typeof c === "string" ? c : c.country || c.name || c.label))
          .filter(Boolean);
        if (countryNames.length > 0) {
          setDynamicChips(countryNames);
        }
      } catch {
        // Fallback to static/items extraction
      }
    }

    fetchChips();
  }, [section.filterEndpoint, section.module]);

  // Derive filter chips
  const filters = useMemo(() => {
    if (dynamicChips.length > 0) {
      return ["All", ...dynamicChips];
    }
    const list = ["All"];
    const hasDomestic = items.some((i) => i.isDomestic === true || i.country === "India");
    const hasInternational = items.some((i) => i.isDomestic === false || (i.country && i.country !== "India"));
    if (hasDomestic) list.push("Domestic");
    if (hasInternational) list.push("International");
    return list;
  }, [items, dynamicChips]);

  const filteredItems = useMemo(() => {
    if (activeFilter === "All") return items;
    if (activeFilter === "Domestic") {
      return items.filter((i) => i.isDomestic === true || i.country === "India");
    }
    if (activeFilter === "International") {
      return items.filter((i) => i.isDomestic === false || (i.country && i.country !== "India"));
    }
    // Match against country name
    return items.filter(
      (i) => i.country?.trim().toLowerCase() === activeFilter.trim().toLowerCase()
    );
  }, [items, activeFilter]);

  const scroll = (direction: "left" | "right") => {
    if (!containerRef.current) return;
    const scrollAmount = containerRef.current.clientWidth * 0.75;
    containerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const getModuleHref = (cityName: string) => {
    const mod = (section.module || "HOTEL").toLowerCase();
    const route =
      mod.includes("hotel") ? "/hotels" :
      mod.includes("tour") ? "/tours" :
      mod.includes("package") ? "/packages" :
      mod.includes("transfer") ? "/transfers" :
      "/hotels";
    return `${route}?city=${encodeURIComponent(cityName)}`;
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Filter chips if more than "All" */}
      {filters.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {filters.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`text-xs font-bold px-3.5 py-1.5 rounded-full transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                style={isActive ? { backgroundColor: resolvedPrimary } : undefined}
              >
                {filter}
              </button>
            );
          })}
        </div>
      )}

      {/* Carousel */}
      <div className="relative group">
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Previous destinations"
          className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Next destinations"
          className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100"
        >
          ›
        </button>

        <div
          ref={containerRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {filteredItems.map((tile, idx) => {
            const cityName = tile.city || tile.name || "";
            const imageUrl = tile.imageUrl || tile.images?.[0] || "/placeholders/destination.svg";
            const count = tile.count ?? tile.hotelCount ?? tile.tourCount ?? tile.packageCount;

            return (
              <Link
                key={tile.id || `${cityName}-${idx}`}
                href={getModuleHref(cityName)}
                className="group/tile relative min-w-[160px] sm:min-w-[200px] aspect-3/4 rounded-2xl overflow-hidden shrink-0 snap-start shadow-xs hover:shadow-lg transition-all border border-slate-200/80 flex flex-col justify-end p-4"
              >
                <Image
                  src={imageUrl}
                  alt={cityName}
                  fill
                  sizes="(max-width: 640px) 160px, 200px"
                  className="object-cover group-hover/tile:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                <div className="relative z-10">
                  <h4 className="text-white font-extrabold text-sm sm:text-base drop-shadow-xs truncate">
                    {cityName}
                  </h4>
                  {tile.country && (
                    <p className="text-[11px] text-slate-300 truncate">
                      {tile.country}
                    </p>
                  )}
                  {count != null && count > 0 && (
                    <span className="mt-1.5 inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-white">
                      {count} {section.module === "TOUR" ? (count === 1 ? "tour" : "tours") : (count === 1 ? "property" : "properties")}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
