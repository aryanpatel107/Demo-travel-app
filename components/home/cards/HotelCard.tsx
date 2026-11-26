"use client";

import React from "react";
import Link from "next/link";
import { CardImageMedia } from "@/components/common/CardImageMedia";
import type { HotelItem } from "@/types/module-home.types";
import { isPriceOnRequest } from "./cardUtils";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface HotelCardProps {
  item: HotelItem;
  resolvedPrimary?: string;
}

export default function HotelCard({
  item,
  resolvedPrimary = "#0284c7",
}: HotelCardProps) {
  const { formatPrice, t } = useLocalization();

  const imageUrl = item.images?.[0] || "";
  const title = item.name || item.title || "";
  const location = [item.city, item.country].filter(Boolean).join(", ");
  const price = item.pricePerNight ?? item.price;
  const onReq = isPriceOnRequest(price);
  const priceDisplay = onReq
    ? t("label.priceOnRequest", "Price on request")
    : formatPrice(price!, item.currency || "INR");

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
        <CardImageMedia
          src={imageUrl}
          alt={title}
          category={(item as any).propertyCategory || (item as any).category || "Hotel"}
          module="hotel"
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
        <WishlistHeartButton
          item={{
            id: String(item.id),
            type: "hotel",
            title,
            subtitle: location,
            image: imageUrl,
            price: priceDisplay,
            rating: item.starRating ? Number(item.starRating) : undefined,
            link: `/hotels/${encodeURIComponent(item.id)}`,
            badge: item.badge || (starCount > 0 ? `${starCount}★` : undefined),
            location,
          }}
          className="absolute top-3 right-3 z-10"
        />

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

        {/* Element 4: Feature chips structured cleanly on 1 line without hard clipping */}
        <div className="mt-2.5 flex items-center gap-1.5 min-w-0">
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
              {item.amenities.slice(0, 2).map((amenity, idx) => (
                <span
                  key={idx}
                  title={amenity}
                  className="inline-block min-w-0 truncate text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 cursor-help"
                >
                  {amenity}
                </span>
              ))}
              {item.amenities.length > 2 && (
                <span
                  title={item.amenities.slice(2).join(", ")}
                  className="inline-flex shrink-0 items-center text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-200/70 text-slate-600 cursor-help whitespace-nowrap"
                >
                  +{item.amenities.length - 2} more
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
            {onReq ? t("label.inquire", "Inquire") : t("label.from", "From")}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="font-extrabold text-sm sm:text-base text-slate-900">
              {onReq ? priceDisplay : `${priceDisplay} ${t("label.perNight", "per night")}`}
            </span>
          </div>
        </div>

        <Link
          href={onReq ? `/contact?item=${encodeURIComponent(item.id)}` : `/hotels/${item.id}`}
          className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl text-white shadow-xs hover:opacity-90 transition-opacity whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {onReq ? t("action.enquire", "Enquire") : t("action.viewDetails", "View Details")}
        </Link>
      </div>
    </div>
  );
}
