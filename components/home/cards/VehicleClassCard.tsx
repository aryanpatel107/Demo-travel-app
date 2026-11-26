"use client";

import React from "react";
import Link from "next/link";
import { CardImageMedia } from "@/components/common/CardImageMedia";
import type { VehicleItem } from "@/types/module-home.types";
import { isPriceOnRequest } from "./cardUtils";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface VehicleClassCardProps {
  item: VehicleItem;
  resolvedPrimary?: string;
}

export default function VehicleClassCard({
  item,
  resolvedPrimary = "#0284c7",
}: VehicleClassCardProps) {
  const { formatPrice, t } = useLocalization();
  const imageUrl = item.image || item.imageUrl || "";
  const name = item.name || item.title || "Vehicle";
  const category = item.category || item.type || "Vehicle";
  const seats = item.seats ?? item.passengerCapacity;
  const luggage = item.luggage ?? item.luggageCapacity;
  const price = item.price ?? item.minimumFare ?? item.startingPrice ?? 0;
  const priceDisplay = isPriceOnRequest(price)
    ? t("label.priceOnRequest", "Price on request")
    : formatPrice(price, item.currency || "INR");
  const resultsHref = `/transfers?category=${encodeURIComponent(category)}`;

  return (
    <Link
      href={resultsHref}
      className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
    >
      {/* 1. 16:10 Image with Category Chip */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <CardImageMedia
          src={imageUrl}
          alt={name}
          category={category}
          module="transfer"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {category && (
          <span
            className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-white shadow-xs line-clamp-1 pointer-events-none"
            style={{ backgroundColor: resolvedPrimary }}
          >
            {category}
          </span>
        )}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute top-3 right-3 z-10"
        >
          <WishlistHeartButton
            item={{
              id: String(item.id || name),
              type: "transfer",
              title: name,
              subtitle: `${seats ? `${seats} seats` : ""} · ${category}`.trim(),
              image: imageUrl,
              price: priceDisplay,
              link: resultsHref,
              badge: category,
            }}
          />
        </div>
      </div>

      {/* 2. Content Info (Model Name, Seats & Luggage) */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
        <div>
          {/* Model Name: 1 line */}
          <h3
            title={name}
            className="font-extrabold text-sm text-slate-900 truncate leading-snug group-hover:text-blue-600 transition-colors"
          >
            {name}
          </h3>

          {/* Seats and Luggage with icons */}
          <div className="mt-2 flex items-center gap-3 text-xs text-slate-600 font-medium">
            {seats != null && Number(seats) > 0 && (
              <span className="flex items-center gap-1 shrink-0" title={`${seats} Seats`}>
                <span>👤</span>
                <span>{seats} Seats</span>
              </span>
            )}
            {luggage != null && Number(luggage) > 0 && (
              <span className="flex items-center gap-1 shrink-0" title={`${luggage} Luggage`}>
                <span>🧳</span>
                <span>{luggage} Bags</span>
              </span>
            )}
          </div>
        </div>

        {/* 3. "From ₹X / vehicle" */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs font-semibold text-slate-700">
            <span className="text-slate-400 font-normal">{t("label.from", "From")} </span>
            <span className="text-sm font-black text-slate-900">{priceDisplay}</span>
            <span className="text-[11px] text-slate-500 font-normal"> / {t("label.vehicle", "vehicle")}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
