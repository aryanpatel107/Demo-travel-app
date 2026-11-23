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
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Fetch filter chips dynamically if filterEndpoint is provided
  useEffect(() => {
    const endpoint =
      section.filterEndpoint ||
      (section.module === "TOUR" ? "/api/tours/countries" : null);
    if (!endpoint) return;

    const apiBase =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
      "http://localhost:5019";
    const cleanPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const directUrl = `${apiBase}${cleanPath}`;

    async function fetchChips() {
      try {
        let res: Response;
        try {
          res = await fetch(directUrl, {
            cache: "no-store",
            headers: { "X-Brand": "wanderly" },
          });
          if (!res.ok) throw new Error("direct failed");
        } catch {
          res = await fetch(cleanPath, { cache: "no-store" });
        }
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.items || [];
        const countryNames: string[] = list
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((c: any) =>
            typeof c === "string" ? c : c.country || c.name || c.label
          )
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
    const hasDomestic = items.some(
      (i) => i.isDomestic === true || i.country === "India"
    );
    const hasInternational = items.some(
      (i) =>
        i.isDomestic === false || (i.country && i.country !== "India")
    );
    if (hasDomestic) list.push("Domestic");
    if (hasInternational) list.push("International");
    return list;
  }, [items, dynamicChips]);

  const filteredItems = useMemo(() => {
    if (activeFilter === "All") return items;
    if (activeFilter === "Domestic") {
      return items.filter(
        (i) => i.isDomestic === true || i.country === "India"
      );
    }
    if (activeFilter === "International") {
      return items.filter(
        (i) =>
          i.isDomestic === false || (i.country && i.country !== "India")
      );
    }
    // Match against country name
    return items.filter(
      (i) =>
        i.country?.trim().toLowerCase() === activeFilter.trim().toLowerCase()
    );
  }, [items, activeFilter]);

  const updateScrollState = () => {
    if (!containerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
    setCanScrollLeft(scrollLeft > 5);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);

    const isDesktop = window.innerWidth >= 768;
    const itemsPerView = isDesktop ? 2 : 1;
    const totalPages = Math.ceil(filteredItems.length / itemsPerView);
    const progress = scrollLeft / Math.max(1, scrollWidth - clientWidth);
    const page = Math.min(
      totalPages - 1,
      Math.round(progress * (totalPages - 1))
    );
    setActiveIndex(page);
  };

  useEffect(() => {
    updateScrollState();
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [filteredItems.length]);

  if (!items || items.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    if (!containerRef.current) return;
    const clientWidth = containerRef.current.clientWidth;
    const scrollAmount = clientWidth;
    containerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const scrollToPage = (pageIdx: number) => {
    if (!containerRef.current) return;
    const clientWidth = containerRef.current.clientWidth;
    containerRef.current.scrollTo({
      left: pageIdx * clientWidth,
      behavior: "smooth",
    });
  };

  const getModuleHref = (cityName: string) => {
    const mod = (section.module || "HOTEL").toLowerCase();
    const route = mod.includes("hotel")
      ? "/hotels"
      : mod.includes("tour")
      ? "/tours"
      : mod.includes("package")
      ? "/packages"
      : mod.includes("transfer")
      ? "/transfers"
      : "/hotels";
    return `${route}?city=${encodeURIComponent(cityName)}`;
  };

  const totalPagesDesktop = Math.ceil(filteredItems.length / 2);
  const showArrows = filteredItems.length > 2;

  return (
    <div className="space-y-4">
      {/* Filter chips: wrap to at most 2 lines */}
      {filters.length > 1 && (
        <div className="flex flex-wrap gap-2 max-h-[82px] overflow-hidden">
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
                style={
                  isActive ? { backgroundColor: resolvedPrimary } : undefined
                }
              >
                {filter}
              </button>
            );
          })}
        </div>
      )}

      {/* Carousel Container */}
      <div className="relative group/carousel space-y-3">
        {/* Desktop arrows (hidden when all items fit) */}
        {showArrows && (
          <>
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              aria-label="Previous destinations"
              className="hidden md:flex absolute -left-4 top-[45%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 border border-slate-200 shadow-md items-center justify-center text-slate-800 hover:bg-white transition-all disabled:opacity-0 disabled:pointer-events-none cursor-pointer"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              aria-label="Next destinations"
              className="hidden md:flex absolute -right-4 top-[45%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 border border-slate-200 shadow-md items-center justify-center text-slate-800 hover:bg-white transition-all disabled:opacity-0 disabled:pointer-events-none cursor-pointer"
            >
              ›
            </button>
          </>
        )}

        {/* Track: Exactly 2 on desktop, 1 on mobile */}
        <div
          ref={containerRef}
          className="flex gap-4 md:gap-5 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {filteredItems.map((tile, idx) => {
            const cityName = tile.city || tile.name || "";
            const imageUrl = tile.imageUrl || tile.images?.[0];
            const hasImage = Boolean(imageUrl && imageUrl.trim());
            const count =
              tile.count ??
              tile.hotelCount ??
              tile.tourCount ??
              tile.packageCount;

            return (
              <Link
                key={tile.id || `${cityName}-${idx}`}
                href={getModuleHref(cityName)}
                className="group/tile relative w-full min-w-full md:w-[calc(50%-0.625rem)] md:min-w-[calc(50%-0.625rem)] aspect-16/9 rounded-2xl overflow-hidden shrink-0 snap-start shadow-xs hover:shadow-lg transition-all border border-slate-200/80 flex flex-col justify-end p-5"
              >
                {hasImage ? (
                  <>
                    <Image
                      src={imageUrl!}
                      alt={cityName}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover group-hover/tile:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                  </>
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900" />
                )}

                <div className="relative z-10">
                  <h4
                    title={cityName}
                    className="text-white font-extrabold text-base sm:text-lg drop-shadow-xs truncate"
                  >
                    {cityName}
                  </h4>
                  {tile.country && (
                    <p className="text-xs text-slate-300 truncate">
                      {tile.country}
                    </p>
                  )}
                  {count != null && count > 0 && (
                    <span className="mt-2 inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-white">
                      {count}{" "}
                      {section.module === "TOUR"
                        ? count === 1
                          ? "tour"
                          : "tours"
                        : count === 1
                        ? "property"
                        : "properties"}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Dots Indicator */}
        {filteredItems.length > 1 && (
          <div className="flex justify-center items-center gap-1.5 pt-1">
            {Array.from({ length: totalPagesDesktop }).map((_, pageIdx) => (
              <button
                key={pageIdx}
                type="button"
                onClick={() => scrollToPage(pageIdx)}
                aria-label={`Go to destinations page ${pageIdx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeIndex === pageIdx
                    ? "w-6 bg-slate-800"
                    : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
