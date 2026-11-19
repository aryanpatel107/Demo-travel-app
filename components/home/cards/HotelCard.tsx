"use client";

import React from "react";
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
  const imageUrl = item.images?.[0] || "/placeholders/hotel.svg";
  const title = item.name || item.title || "";
  const location = [item.city, item.country].filter(Boolean).join(", ");
  const price = item.pricePerNight ?? item.price;
  const onReq = isPriceOnRequest(price);
  const priceDisplay = formatPrice(price, item.currency || "INR");
  const unit = item.priceUnit || "night";

  return (
    <div className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300">
      {/* 1. Media with Star Rating Chip */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {item.starRating && item.starRating > 0 && (
          <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-[11px] font-bold text-amber-300 shadow-xs">
            ★ {item.starRating} Star
          </div>
        )}
        {item.badge && (
          <div
            className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white shadow-xs"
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
          <p className="text-xs text-slate-500 font-medium truncate mb-1">
            📍 {location}
          </p>
        )}

        {/* Element 3: Title (2-line clamp) */}
        <h3 className="font-bold text-sm text-slate-900 line-clamp-2 min-h-10 leading-snug group-hover:text-blue-600 transition-colors">
          {title}
        </h3>

        {/* Element 4: Amenities or Rating chip */}
        <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
          {item.reviewRating != null && item.reviewRating > 0 && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/50">
              ★ {item.reviewRating.toFixed(1)} {item.reviewsCount ? `(${item.reviewsCount})` : ""}
            </span>
          )}
          {item.amenities?.slice(0, 2).map((amenity, idx) => (
            <span
              key={idx}
              className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 truncate max-w-[120px]"
            >
              {amenity}
            </span>
          ))}
        </div>
      </div>

      {/* Element 5: Bottom pinned pricing and CTA */}
      <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto bg-slate-50/50">
        <div>
          <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            {onReq ? "Inquire" : "From"}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="font-extrabold text-sm sm:text-base text-slate-900">
              {priceDisplay}
            </span>
            {!onReq && (
              <span className="text-[11px] text-slate-500 font-medium">
                /{unit}
              </span>
            )}
          </div>
        </div>

        <Link
          href={onReq ? `/contact?item=${encodeURIComponent(item.id)}` : `/hotels/${item.id}`}
          className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl text-white shadow-xs hover:opacity-90 transition-opacity"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {onReq ? "Enquire" : "View Details"}
        </Link>
      </div>
    </div>
  );
}
