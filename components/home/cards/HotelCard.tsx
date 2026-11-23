"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { HotelItem } from "@/types/module-home.types";
import { formatPrice, isPriceOnRequest } from "./cardUtils";

export interface HotelCardProps {
  item: HotelItem;
  resolvedPrimary?: string;
}

export default function HotelCard({
  item,
  resolvedPrimary = "#0284c7",
}: HotelCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);

  const imageUrl = item.images?.[0] || "/placeholders/hotel.svg";
  const title = item.name || item.title || "";
  const location = [item.city, item.country].filter(Boolean).join(", ");
  const price = item.pricePerNight ?? item.price;
  const onReq = isPriceOnRequest(price);
  const priceDisplay = formatPrice(price, item.currency || "INR");

  // Parse star rating into numeric count 1..5
  const rawStars = item.starRating;
  const parsedStars =
    typeof rawStars === "number"
      ? Math.round(rawStars)
      : parseInt(String(rawStars || "").replace(/\D/g, ""), 10) || 0;
  const starCount = Math.min(5, Math.max(0, parsedStars));

  return (
    <div className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300">
      {/* 1. Media with Star Icons Badge & Wishlist Heart */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Star Rating Icons */}
        {starCount > 0 && (
          <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-[11px] font-bold text-amber-300 shadow-xs flex items-center gap-1">
            <span className="text-amber-400 tracking-wider">
              {"★".repeat(starCount)}
            </span>
            <span className="text-[10px] text-slate-200">({starCount}★)</span>
          </div>
        )}

        {/* Wishlist Heart Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsWishlisted(!isWishlisted);
          }}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md ${
            isWishlisted
              ? "bg-rose-50 text-rose-500 scale-105"
              : "bg-white/90 text-slate-600 hover:text-rose-500 hover:bg-white"
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={isWishlisted ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={isWishlisted ? "0" : "2"}
            className="w-4 h-4 transition-transform active:scale-90"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
            />
          </svg>
        </button>

        {/* Optional Badge */}
        {item.badge && (
          <div
            className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white shadow-xs backdrop-blur-xs"
            style={{ backgroundColor: resolvedPrimary }}
          >
            {item.badge}
          </div>
        )}
      </div>

      {/* 2 & 3 & 4. Info Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Element 2: Location */}
        {location && (
          <p className="text-xs text-slate-500 font-medium truncate mb-1 flex items-center gap-1">
            <span className="shrink-0">📍</span>
            <span className="truncate">{location}</span>
          </p>
        )}

        {/* Element 3: Title (2-line clamp with tooltip) */}
        <h3
          title={title}
          className="font-bold text-sm text-slate-900 line-clamp-2 min-h-10 leading-snug group-hover:text-blue-600 transition-colors"
        >
          {title}
        </h3>

        {/* Element 4: Feature chips on 1 line with tooltip */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
          {item.reviewRating != null && item.reviewRating > 0 && (
            <span
              title={`Guest Rating: ${item.reviewRating.toFixed(1)} / 5 (${item.reviewsCount || 0} reviews)`}
              className="inline-flex shrink-0 items-center text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/50 cursor-help"
            >
              ★ {item.reviewRating.toFixed(1)}
            </span>
          )}
          {item.amenities && item.amenities.length > 0 && (
            <>
              {item.amenities.slice(0, 3).map((amenity, idx) => (
                <span
                  key={idx}
                  title={amenity}
                  className="inline-flex shrink-0 items-center text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 truncate max-w-[120px] cursor-help"
                >
                  {amenity}
                </span>
              ))}
              {item.amenities.length > 3 && (
                <span
                  title={item.amenities.slice(3).join(", ")}
                  className="inline-flex shrink-0 items-center text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-200/70 text-slate-600 cursor-help"
                >
                  +{item.amenities.length - 3} more
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Element 5: Bottom pinned "₹X per night" pricing and CTA */}
      <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto bg-slate-50/50">
        <div>
          <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            {onReq ? "Inquire" : "From"}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="font-extrabold text-sm sm:text-base text-slate-900">
              {onReq ? priceDisplay : `${priceDisplay} per night`}
            </span>
          </div>
        </div>

        <Link
          href={onReq ? `/contact?item=${encodeURIComponent(item.id)}` : `/hotels/${item.id}`}
          className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl text-white shadow-xs hover:opacity-90 transition-opacity whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {onReq ? "Enquire" : "View Details"}
        </Link>
      </div>
    </div>
  );
}
