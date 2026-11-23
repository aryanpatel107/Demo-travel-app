"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import type { ModuleHomeSection, ModuleBanner } from "@/types/module-home.types";

export interface BannerTilesProps {
  section?: ModuleHomeSection;
  items: ModuleBanner[];
  resolvedPrimary?: string;
}

export default function BannerTiles({
  items,
  resolvedPrimary = "#0284c7",
}: BannerTilesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = () => {
    if (!containerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
    setCanScrollLeft(scrollLeft > 5);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);

    // Calculate active page index (2 per view on desktop, 1 on mobile)
    const isDesktop = window.innerWidth >= 768;
    const itemsPerView = isDesktop ? 2 : 1;
    const totalPages = Math.ceil(items.length / itemsPerView);
    const progress = scrollLeft / Math.max(1, scrollWidth - clientWidth);
    const page = Math.min(totalPages - 1, Math.round(progress * (totalPages - 1)));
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
  }, [items.length]);

  if (!items || items.length === 0) return null;

  // When exactly two items: fill the row with 2 equal tiles (100% width, no empty half)
  if (items.length === 2) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 w-full">
        {items.map((banner, idx) => {
          const hasImage = Boolean(banner.imageUrl && banner.imageUrl.trim());
          const ctaLabel = banner.ctaText || "Explore Now →";

          return (
            <Link
              key={banner.id || idx}
              href={banner.href || "#"}
              prefetch={false}
              className="relative w-full aspect-16/9 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all border border-slate-200/80 group flex flex-col justify-end p-5 sm:p-6"
            >
              {hasImage ? (
                <>
                  <Image
                    src={banner.imageUrl!}
                    alt={banner.title || "Banner"}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                </>
              ) : (
                /* Neutral gradient with no image, and nothing else */
                <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900" />
              )}

              {/* Title & Single-line CTA (No fallback text or emoji overlays) */}
              <div className="relative z-10">
                <h4
                  title={banner.title}
                  className="text-white font-extrabold text-base sm:text-lg drop-shadow-xs line-clamp-2"
                >
                  {banner.title}
                </h4>
                <div className="mt-2.5">
                  <span
                    className="inline-flex items-center text-xs font-bold px-3 py-1.5 rounded-lg text-white shadow-xs whitespace-nowrap"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    {ctaLabel}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    );
  }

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

  const totalPagesDesktop = Math.ceil(items.length / 2);
  const showArrows = items.length > 2;

  return (
    <div className="relative group/carousel space-y-3">
      {/* Navigation Arrows for Desktop (hidden when all items fit) */}
      {showArrows && (
        <>
          <button
            type="button"
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            aria-label="Previous banners"
            className="hidden md:flex absolute -left-4 top-[45%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 border border-slate-200 shadow-md items-center justify-center text-slate-800 hover:bg-white transition-all disabled:opacity-0 disabled:pointer-events-none cursor-pointer"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            aria-label="Next banners"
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
        {items.map((banner, idx) => {
          const hasImage = Boolean(banner.imageUrl && banner.imageUrl.trim());
          const ctaLabel = banner.ctaText || "Explore Now →";

          return (
            <Link
              key={banner.id || idx}
              href={banner.href || "#"}
              prefetch={false}
              className="relative w-full min-w-full md:w-[calc(50%-0.625rem)] md:min-w-[calc(50%-0.625rem)] aspect-16/9 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all border border-slate-200/80 group shrink-0 snap-start flex flex-col justify-end p-5 sm:p-6"
            >
              {hasImage ? (
                <>
                  <Image
                    src={banner.imageUrl!}
                    alt={banner.title || "Banner"}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                </>
              ) : (
                /* Neutral gradient with no image, and nothing else */
                <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900" />
              )}

              {/* Title & Single-line CTA (No fallback text or emoji overlays) */}
              <div className="relative z-10">
                <h4
                  title={banner.title}
                  className="text-white font-extrabold text-base sm:text-lg drop-shadow-xs line-clamp-2"
                >
                  {banner.title}
                </h4>
                <div className="mt-2.5">
                  <span
                    className="inline-flex items-center text-xs font-bold px-3 py-1.5 rounded-lg text-white shadow-xs whitespace-nowrap"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    {ctaLabel}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Dots Indicator */}
      {items.length > 1 && (
        <div className="flex justify-center items-center gap-1.5 pt-1">
          {Array.from({ length: totalPagesDesktop }).map((_, pageIdx) => (
            <button
              key={pageIdx}
              type="button"
              onClick={() => scrollToPage(pageIdx)}
              aria-label={`Go to slide page ${pageIdx + 1}`}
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
  );
}
