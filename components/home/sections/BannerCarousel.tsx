"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ModuleHomeSection, ModuleBanner } from "@/types/module-home.types";

export interface BannerCarouselProps {
  section: ModuleHomeSection;
  items: ModuleBanner[];
  resolvedPrimary?: string;
}

export default function BannerCarousel({
  items,
  resolvedPrimary = "#0284c7",
}: BannerCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!containerRef.current) return;
    const scrollAmount = containerRef.current.clientWidth * 0.85;
    containerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="relative group">
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Previous banner"
            className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Next banner"
            className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-slate-700 hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100"
          >
            ›
          </button>
        </>
      )}

      <div
        ref={containerRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {items.map((banner, idx) => (
          <Link
            key={banner.id || idx}
            href={banner.href || "#"}
            className="relative min-w-[300px] sm:min-w-[480px] md:min-w-[560px] aspect-21/9 shrink-0 snap-start rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-slate-200/80 group/b"
          >
            {banner.imageUrl ? (
              <Image
                src={banner.imageUrl}
                alt={banner.title || "Promotional banner"}
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover group-hover/b:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex flex-col justify-end p-5 sm:p-6">
              <h4 className="text-white font-extrabold text-base sm:text-xl drop-shadow-sm max-w-[80%]">
                {banner.title}
              </h4>
              <span
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-lg text-white w-fit shadow-xs"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Learn More →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
