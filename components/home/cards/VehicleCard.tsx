"use client";

import React from "react";
import Link from "next/link";
import { CardImageMedia } from "@/components/common/CardImageMedia";
import type { VehicleItem } from "@/types/module-home.types";
import { isPriceOnRequest } from "./cardUtils";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface VehicleCardProps {
  item: VehicleItem;
  resolvedPrimary?: string;
}

export default function VehicleCard({
  item,
  resolvedPrimary = "#0284c7",
}: VehicleCardProps) {
  const { formatPrice, t } = useLocalization();
  const imageUrl = item.image || item.imageUrl || item.images?.[0] || "";
  const title = item.name || item.title || "";
  const category = item.category || item.type || "";
  const seats = item.seats ?? item.passengerCapacity;
  const luggage = item.luggage ?? item.luggageCapacity;
  const price = item.price ?? item.minimumFare ?? item.startingPrice;
  const onReq = isPriceOnRequest(price);
  const priceDisplay = onReq
    ? t("label.priceOnRequest", "Price on request")
    : formatPrice(price!, item.currency || "INR");
  const unit = t("label.vehicle", item.priceUnit || "vehicle");
  const detailHref = `/transfers/${encodeURIComponent(item.id || item.name || "transfer")}`;

  return (
    <div className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300">
      {/* 1. Media with Vehicle Category */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
        <Link href={detailHref} className="block relative w-full h-full cursor-pointer">
          <CardImageMedia
            src={imageUrl}
            alt={title}
            category={category || "Vehicle"}
            module="transfer"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        {category && (
          <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-[11px] font-bold text-white shadow-xs">
            {category}
          </div>
        )}
        <WishlistHeartButton
          item={{
            id: String(item.id),
            type: "transfer",
            title,
            subtitle: `${seats ? `${seats} seats` : ""}${category ? ` • ${category}` : ""}`.trim(),
            image: imageUrl,
            price: priceDisplay,
            link: detailHref,
            badge: category,
            location: [seats ? `${seats} Seats` : null, luggage ? `${luggage} Bags` : null].filter(Boolean).join(" • "),
          }}
          className="absolute top-3 right-3 z-10"
        />
      </div>

      {/* 2 & 3 & 4. Info Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Element 2: Title (2-line clamp with tooltip) */}
        <Link href={detailHref} className="block group/title">
          <h3
            title={title}
            className="font-bold text-sm text-slate-900 line-clamp-2 min-h-10 leading-snug group-hover/title:text-blue-600 transition-colors"
          >
            {title}
          </h3>
        </Link>

        {/* Element 3: Passenger & Luggage & AC Badges */}
        <div className="mt-2 flex items-center gap-2.5 text-xs text-slate-600 font-medium overflow-hidden whitespace-nowrap">
          {seats != null && seats > 0 && (
            <span title={`${seats} Passenger Seats`} className="flex items-center gap-1 shrink-0">
              👤 {seats} Seats
            </span>
          )}
          {luggage != null && luggage > 0 && (
            <span title={`${luggage} Luggage Capacity`} className="flex items-center gap-1 shrink-0">
              🧳 {luggage} Luggage
            </span>
          )}
          {item.ac && (
            <span title="Air Conditioned" className="text-sky-600 font-semibold shrink-0">
              ❄️ AC
            </span>
          )}
        </div>

        {/* Element 4: Key Feature / Highlights on 1 line with tooltip */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
          {item.features?.slice(0, 2).map((feat, idx) => (
            <span
              key={idx}
              title={feat}
              className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 truncate max-w-[120px] cursor-help"
            >
              ✓ {feat}
            </span>
          ))}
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
                / {unit}
              </span>
            )}
          </div>
        </div>

        <Link
          href={onReq ? `/contact?vehicle=${encodeURIComponent(item.id)}` : detailHref}
          className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl text-white shadow-xs hover:opacity-90 transition-opacity whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {onReq ? t("action.enquire", "Enquire") : t("action.bookTransfer", "Book Transfer")}
        </Link>
      </div>
    </div>
  );
}
