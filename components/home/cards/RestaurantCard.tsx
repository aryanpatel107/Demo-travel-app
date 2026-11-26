"use client";

import React from "react";
import Link from "next/link";
import { CardImageMedia } from "@/components/common/CardImageMedia";
import type { RestaurantItem } from "@/types/module-home.types";
import { isPriceOnRequest } from "./cardUtils";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface RestaurantCardProps {
  item: RestaurantItem;
  resolvedPrimary?: string;
}

export default function RestaurantCard({
  item,
  resolvedPrimary = "#0284c7",
}: RestaurantCardProps) {
  const { formatPrice, t } = useLocalization();
  const imageUrl = item.images?.[0] || "";
  const title = item.name || item.title || "";
  const address = item.address || [item.city, item.country].filter(Boolean).join(", ") || "City Center";
  const onReq = isPriceOnRequest(item.price);
  const priceDisplay = onReq
    ? t("label.priceOnRequest", "Price on request")
    : formatPrice(item.price!, item.currency || "INR");

  // Cuisine chips (max 2 short tags)
  const rawCuisine = item.cuisine || "";
  const cuisineChips = rawCuisine
    .split(/[,/]/)
    .map((c) => c.trim())
    .filter(Boolean)
    .slice(0, 2);

  // Badges strictly from data booleans, not from description text
  const isVeg = Boolean(item.isVeg);
  const isJain = Boolean(item.isJainAvailable || (item as any).isJain);

  return (
    <div className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300">
      {/* 1. Media with Rating & Veg/Jain Badges */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
        <CardImageMedia
          src={imageUrl}
          alt={title}
          category={rawCuisine || "Dining"}
          module="restaurant"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Rating Badge */}
        {item.rating != null && item.rating > 0 && (
          <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-[11px] font-bold text-amber-300 shadow-xs">
            ★ {item.rating.toFixed(1)} {item.reviewsCount ? `(${item.reviewsCount})` : ""}
          </div>
        )}
        {/* Veg/Jain Badge from Data */}
        <div className="absolute top-3 right-12 flex items-center gap-1 z-10">
          {isJain && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold uppercase tracking-wide shadow-xs">
              Jain
            </span>
          )}
          {isVeg && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wide shadow-xs">
              Pure Veg
            </span>
          )}
        </div>
        {/* Wishlist Heart Toggle */}
        <WishlistHeartButton
          item={{
            id: String(item.id),
            type: "restaurant",
            title,
            subtitle: address,
            image: imageUrl,
            price: priceDisplay,
            rating: item.rating,
            link: `/restaurants/${encodeURIComponent(item.id)}`,
            badge: isVeg ? "Pure Veg" : isJain ? "Jain" : undefined,
            location: address,
          }}
          className="absolute top-3 right-3 z-10"
        />
      </div>

      {/* 2. Info Content: Name first, then Address (2-line clamp), then Cuisine chips */}
      <div className="p-4 flex-1 flex flex-col justify-start">
        {/* Name (2-line clamp with tooltip) */}
        <h3
          title={title}
          className="font-extrabold text-sm sm:text-base text-slate-900 line-clamp-2 min-h-10 leading-snug group-hover:text-blue-600 transition-colors"
        >
          {title}
        </h3>

        {/* Address (strictly 1 line with tooltip) */}
        <p
          title={address}
          className="mt-1 text-xs text-slate-500 truncate leading-relaxed"
        >
          📍 {address}
        </p>

        {/* Cuisine Chips (max 2 short tags on 1 line with tooltip) */}
        {cuisineChips.length > 0 && (
          <div className="mt-2.5 flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
            {cuisineChips.map((chip, idx) => (
              <span
                key={idx}
                title={chip}
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/50 truncate max-w-[130px] cursor-help"
              >
                {chip}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 3. Bottom pinned pricing (per person or Price on request) and CTA */}
      <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto bg-slate-50/50">
        <div>
          <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            {onReq ? t("label.inquire", "Inquire") : t("label.from", "From")}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="font-extrabold text-sm sm:text-base text-slate-900">
              {onReq ? t("label.priceOnRequest", "Price on request") : priceDisplay}
            </span>
            {!onReq && (
              <span className="text-[11px] text-slate-500 font-medium">
                {t("label.perPerson", "per person")}
              </span>
            )}
          </div>
        </div>

        <Link
          href={onReq ? `/contact?restaurant=${encodeURIComponent(item.id)}` : `/restaurants/${item.id}`}
          className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl text-white shadow-xs hover:opacity-90 transition-opacity whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {onReq ? t("action.enquire", "Enquire") : t("action.viewMenu", "View Menu")}
        </Link>
      </div>
    </div>
  );
}
