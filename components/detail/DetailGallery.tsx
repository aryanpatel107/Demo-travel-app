"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";

interface DetailGalleryProps {
  images?: string[] | null;
  mainImage?: string | null;
  title: string;
  badge?: string;
  priority?: boolean;
}

/**
 * Extracts a normalized photo key (especially for Unsplash IDs) so that
 * the same base photo with different query-string crops isn't counted as multiple photos.
 */
function getPhotoKey(url: string): string {
  if (!url || typeof url !== "string") return "";
  try {
    const parsed = new URL(url);
    // For Unsplash images, pathname is like /photo-1566073771259-6a8506099945
    if (parsed.hostname.includes("unsplash.com")) {
      return parsed.pathname.toLowerCase();
    }
    // For other URLs, use host + pathname
    return `${parsed.hostname}${parsed.pathname}`.toLowerCase();
  } catch {
    // If not a full URL, strip query params
    return url.split("?")[0].trim().toLowerCase();
  }
}

export function DetailGallery({
  images,
  mainImage,
  title,
  badge,
  priority = true,
}: DetailGalleryProps) {
  // Deduplicate gallery URLs both by exact URL and by photo key
  const distinctImages = useMemo(() => {
    const rawList: string[] = [];
    if (mainImage && typeof mainImage === "string" && mainImage.trim()) {
      rawList.push(mainImage.trim());
    }
    if (Array.isArray(images)) {
      images.forEach((img) => {
        if (typeof img === "string" && img.trim()) {
          rawList.push(img.trim());
        }
      });
    }

    const seenKeys = new Set<string>();
    const seenUrls = new Set<string>();
    const result: string[] = [];

    for (const url of rawList) {
      const key = getPhotoKey(url);
      if (!seenKeys.has(key) && !seenUrls.has(url)) {
        seenKeys.add(key);
        seenUrls.add(url);
        result.push(url);
      }
    }

    return result;
  }, [images, mainImage]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // If activeIndex is out of range due to data update, reset
  useEffect(() => {
    if (activeIndex >= distinctImages.length) {
      setActiveIndex(0);
    }
  }, [distinctImages.length, activeIndex]);

  const total = distinctImages.length;
  const currentUrl = distinctImages[activeIndex] || distinctImages[0] || "/placeholders/default.svg";
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [currentUrl]);

  const displayUrl = imgError ? "/placeholders/default.svg" : currentUrl;

  // Lightbox navigation handlers
  const handleNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleClose = useCallback(() => {
    setIsLightboxOpen(false);
  }, []);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    // Lock background scroll
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = origOverflow;
    };
  }, [isLightboxOpen, handleClose, handleNext, handlePrev]);

  // If zero images available, render fallback placeholder
  if (total === 0) {
    return (
      <div className="relative h-[320px] sm:h-[420px] w-full rounded-3xl overflow-hidden bg-slate-100 flex items-center justify-center text-slate-400">
        <span className="text-sm font-medium">No photos available</span>
      </div>
    );
  }

  // CASE 1: Fewer than 2 distinct photos -> show only the single main image (NO thumbnails!)
  if (total < 2) {
    return (
      <>
        <div
          onClick={() => setIsLightboxOpen(true)}
          className="relative h-[320px] sm:h-[420px] md:h-[460px] w-full rounded-3xl overflow-hidden bg-slate-900 shadow-md cursor-pointer group"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && setIsLightboxOpen(true)}
          aria-label={`View photo of ${title}`}
        >
          <Image
            src={displayUrl}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 1200px) 100vw, 1200px"
            priority={priority}
            onError={() => setImgError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          {badge && (
            <div className="absolute top-4 left-4 z-10 rounded-xl bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md shadow-sm">
              {badge}
            </div>
          )}

          <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 rounded-xl bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md shadow-sm">
            <span>🔍</span>
            <span>Click to expand</span>
          </div>
        </div>

        {/* Lightbox Modal */}
        {isLightboxOpen && (
          <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-between p-4 sm:p-6 backdrop-blur-md">
            <div className="w-full flex items-center justify-between max-w-6xl text-white">
              <span className="text-sm font-semibold truncate max-w-md">{title}</span>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full bg-white/10 hover:bg-white/20 p-2 text-white transition-colors"
                aria-label="Close photo preview"
              >
                ✕
              </button>
            </div>
            <div className="relative w-full max-w-5xl h-[70vh]">
              <Image
                src={displayUrl}
                alt={title}
                fill
                className="object-contain"
                sizes="100vw"
                priority
                onError={() => setImgError(true)}
              />
            </div>
            <div className="text-xs text-white/70 pb-2">Single photo</div>
          </div>
        )}
      </>
    );
  }

  // CASE 2: 2 or more distinct photos -> Main image left + vertical thumbnails right on desktop; horizontal strip on mobile
  return (
    <>
      {/* Gallery Container */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden bg-slate-900 p-2 sm:p-2.5 shadow-md border border-slate-800">
        {/* Main Large Image (Left, 3 Cols on Desktop) */}
        <div
          onClick={() => setIsLightboxOpen(true)}
          className="md:col-span-3 h-[300px] sm:h-[400px] md:h-[460px] relative overflow-hidden rounded-2xl cursor-pointer group bg-slate-950"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && setIsLightboxOpen(true)}
          aria-label={`Open full image viewer for ${title}`}
        >
          <Image
            src={displayUrl}
            alt={`${title} - Photo ${activeIndex + 1}`}
            fill
            className="object-cover transition-all duration-300 group-hover:scale-102"
            sizes="(max-width: 1024px) 100vw, 75vw"
            priority={priority}
            onError={() => setImgError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          {badge && (
            <div className="absolute top-4 left-4 z-10 rounded-xl bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md shadow-sm">
              {badge}
            </div>
          )}

          <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-xl bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md shadow-sm">
            <span>📷</span>
            <span>Photo {activeIndex + 1} of {total}</span>
          </div>

          <div className="absolute bottom-4 right-4 z-10 hidden sm:flex items-center gap-1.5 rounded-xl bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md shadow-sm opacity-90 group-hover:opacity-100">
            <span>🔍 View fullscreen</span>
          </div>
        </div>

        {/* Thumbnails Column (Right, Desktop Only) */}
        <div className="hidden md:flex flex-col gap-2.5 h-[460px] overflow-y-auto pr-1 select-none">
          {distinctImages.map((imgUrl, idx) => {
            const isSelected = activeIndex === idx;
            return (
              <button
                key={imgUrl + idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative h-[105px] w-full shrink-0 rounded-xl overflow-hidden transition-all duration-200 ${
                  isSelected
                    ? "ring-3 ring-blue-500 ring-offset-2 ring-offset-slate-900 scale-[0.98] opacity-100"
                    : "opacity-60 hover:opacity-100"
                }`}
                aria-label={`Select photo ${idx + 1}`}
              >
                <Image
                  src={imgUrl}
                  alt={`${title} thumbnail ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes="160px"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Horizontal Thumbnail Slider (Underneath Main on Mobile) */}
      <div className="flex md:hidden gap-2 overflow-x-auto py-2.5 px-0.5 no-scrollbar select-none">
        {distinctImages.map((imgUrl, idx) => {
          const isSelected = activeIndex === idx;
          return (
            <button
              key={imgUrl + idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative h-16 w-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                isSelected
                  ? "border-blue-500 scale-95 opacity-100 shadow-sm"
                  : "border-transparent opacity-60 hover:opacity-90"
              }`}
              aria-label={`Select photo ${idx + 1}`}
            >
              <Image
                src={imgUrl}
                alt={`${title} mobile thumb ${idx + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-6 backdrop-blur-md select-none"
          role="dialog"
          aria-modal="true"
        >
          {/* Header */}
          <div className="w-full flex items-center justify-between max-w-6xl mx-auto text-white pb-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="font-bold text-sm sm:text-base truncate max-w-xs sm:max-w-md">
                {title}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/80 font-medium">
                {activeIndex + 1} / {total}
              </span>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full bg-white/10 hover:bg-white/20 p-2 text-white transition-colors flex items-center justify-center h-9 w-9 text-lg"
              aria-label="Close full view"
            >
              ✕
            </button>
          </div>

          {/* Center Display with Prev / Next */}
          <div className="relative w-full max-w-6xl mx-auto flex-1 flex items-center justify-center my-4">
            {/* Prev Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              className="absolute left-2 sm:left-4 z-20 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white p-3 text-lg transition-transform hover:scale-110"
              aria-label="Previous photo"
            >
              ‹
            </button>

            {/* Active Image */}
            <div className="relative w-full h-full max-h-[75vh]">
              <Image
                src={displayUrl}
                alt={`${title} - full photo ${activeIndex + 1}`}
                fill
                className="object-contain"
                sizes="100vw"
                priority
                onError={() => setImgError(true)}
              />
            </div>

            {/* Next Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="absolute right-2 sm:right-4 z-20 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white p-3 text-lg transition-transform hover:scale-110"
              aria-label="Next photo"
            >
              ›
            </button>
          </div>

          {/* Footer Thumbnails in Modal */}
          <div className="w-full max-w-4xl mx-auto flex items-center justify-center gap-2 overflow-x-auto py-2 no-scrollbar">
            {distinctImages.map((imgUrl, idx) => (
              <button
                key={`modal-thumb-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative h-12 w-16 shrink-0 rounded-lg overflow-hidden border transition-all ${
                  activeIndex === idx
                    ? "border-blue-400 scale-105 opacity-100"
                    : "border-white/20 opacity-50 hover:opacity-80"
                }`}
                aria-label={`Go to photo ${idx + 1}`}
              >
                <Image
                  src={imgUrl}
                  alt={`Thumb ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

