"use client";

import React from "react";
import Link from "next/link";
import { CardImageMedia } from "@/components/common/CardImageMedia";
import type { TourItem } from "@/types/module-home.types";
import { isPriceOnRequest } from "./cardUtils";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface TourCardProps {
  item: TourItem;
  resolvedPrimary?: string;
}

export default function TourCard({
  item,
  resolvedPrimary = "#0284c7",
}: TourCardProps) {
  const { formatPrice, t } = useLocalization();
  const imageUrl = item.images?.[0] || "";
  const title = item.title || "";
  const location = [item.city, item.country].filter(Boolean).join(", ");
  const onReq = isPriceOnRequest(item.price);
  const priceDisplay = onReq
    ? t("label.priceOnRequest", "Price on request")
    : formatPrice(item.price!, item.currency || "INR");
  const unitKey = item.priceUnit === "day" ? "label.day" : "label.person";
  const unit = t(unitKey, item.priceUnit || "person");

  return (
    <div className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300">
      {/* 1. Media with Category Chip */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
        <CardImageMedia
          src={imageUrl}
          alt={title}
          category={item.category || "Tour"}
          module="tour"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {item.category && (
          <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-[11px] font-bold text-white shadow-xs">
            {item.category}
          </div>
        )}
        <WishlistHeartButton
          item={{
            id: String(item.id),
            type: "tour",
            title,
            subtitle: location,
            image: imageUrl,
            price: priceDisplay,
            rating: item.rating,
            link: `/tours/${encodeURIComponent(item.id)}`,
            badge: item.category,
            location,
          }}
          className="absolute top-3 right-3 z-10"
        />
      </div>

      {/* 2 & 3 & 4. Info Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Element 2: Location & Duration */}
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-1 gap-2">
          {location && <span className="truncate">📍 {location}</span>}
          {item.duration && <span className="shrink-0 font-semibold text-slate-600">⏱ {item.duration}</span>}
        </div>

        {/* Element 3: Title (2-line clamp with tooltip) */}
        <h3
          title={title}
          className="font-bold text-sm text-slate-900 line-clamp-2 min-h-10 leading-snug group-hover:text-blue-600 transition-colors"
        >
          {title}
        </h3>

        {/* Element 4: Rating / Cancellation chip on 1 line with tooltip */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
          {item.rating != null && item.rating > 0 && (
            <span
              title={`Rating: ${item.rating.toFixed(1)} ${item.reviewsCount ? `(${item.reviewsCount} reviews)` : ""}`}
              className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/50 truncate cursor-help"
            >
              ★ {item.rating.toFixed(1)} {item.reviewsCount ? `(${item.reviewsCount})` : ""}
            </span>
          )}
          {item.cancellationPolicy && (
            <span
              title={`Cancellation: ${item.cancellationPolicy}`}
              className="text-[11px] px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 font-medium border border-sky-100 truncate max-w-[140px] cursor-help"
            >
              ✓ {item.cancellationPolicy}
            </span>
          )}
        </div>
      </div>

      {/* Element 5: Bottom pinned pricing and CTA */}
      <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto bg-slate-50/50">
        <div>
          <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            {onReq ? t("label.inquire", "Inquire") : t("label.from", "From")}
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
          href={onReq ? `/contact?item=${encodeURIComponent(item.id)}` : `/tours/${item.id}`}
          className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl text-white shadow-xs hover:opacity-90 transition-opacity whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {onReq ? t("action.enquire", "Enquire") : t("action.viewDetails", "View Details")}
        </Link>
      </div>
    </div>
  );
}
