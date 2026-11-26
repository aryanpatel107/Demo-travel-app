"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import type { ModuleHomeSection } from "@/types/module-home.types";
import { getCardComponent } from "../cards";

export interface CardCarouselProps {
  section: ModuleHomeSection;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: any[];
  resolvedPrimary?: string;
}

export default function CardCarousel({
  section,
  items,
  resolvedPrimary = "#0284c7",
}: CardCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const CardComponent = getCardComponent(section.cardType, section.module);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length, updateScrollState]);

  const scroll = (direction: "left" | "right") => {
    const el = containerRef.current;
    if (!el) return;
    // Scroll cleanly by one full viewport page + gap (24px on sm+)
    const gap = window.innerWidth >= 640 ? 24 : 16;
    const step = el.clientWidth + gap;
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative group">
      {/* Left scroll arrow - only rendered when scrollable left */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Scroll left"
          className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
        >
          ‹
        </button>
      )}

      {/* Right scroll arrow - only rendered when scrollable right */}
      {canScrollRight && (
        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Scroll right"
          className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
        >
          ›
        </button>
      )}

      {/* Scrollable track: exact 1 / 2 / 3 full cards per viewport so no partial next slide is clipped */}
      <div
        ref={containerRef}
        onScroll={updateScrollState}
        className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 snap-x snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {items.map((item, idx) => {
          const key = item.id || item.code || `item-${idx}`;
          return (
            <div
              key={key}
              className="w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] shrink-0 snap-start h-auto flex flex-col"
            >
              <CardComponent item={item} resolvedPrimary={resolvedPrimary} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
