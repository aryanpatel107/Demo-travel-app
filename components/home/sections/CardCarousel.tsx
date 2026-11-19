"use client";

import React, { useRef } from "react";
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

  const scroll = (direction: "left" | "right") => {
    if (!containerRef.current) return;
    const scrollAmount = containerRef.current.clientWidth * 0.75;
    containerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative group">
      {/* Left scroll arrow */}
      <button
        type="button"
        onClick={() => scroll("left")}
        aria-label="Scroll left"
        className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-0"
      >
        ‹
      </button>

      {/* Right scroll arrow */}
      <button
        type="button"
        onClick={() => scroll("right")}
        aria-label="Scroll right"
        className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-0"
      >
        ›
      </button>

      {/* Scrollable track with scroll snap */}
      <div
        ref={containerRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 px-1 snap-x snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {items.map((item, idx) => {
          const key = item.id || item.code || `item-${idx}`;
          return (
            <div
              key={key}
              className="min-w-[280px] sm:min-w-[320px] max-w-[340px] shrink-0 snap-start h-auto flex flex-col"
            >
              <CardComponent item={item} resolvedPrimary={resolvedPrimary} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
