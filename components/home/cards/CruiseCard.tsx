/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import { handleImageError } from "@/lib/images";
import { buildDetailHref } from "@/lib/navigation";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { useAppConfig } from "@/components/RemoteConfigProvider";

export interface CruiseCardItem {
  id?: string;
  Id?: string;
  slug?: string;
  Slug?: string;
  title?: string;
  Title?: string;
  subtitle?: string;
  Subtitle?: string;
  cruiseLine?: string;
  CruiseLine?: string;
  shipName?: string;
  ShipName?: string;
  departurePort?: string;
  DeparturePort?: string;
  destination?: string;
  Destination?: string;
  duration?: string;
  Duration?: string;
  price?: number | string;
  Price?: number | string;
  currency?: string;
  Currency?: string;
  rating?: number;
  Rating?: number;
  badge?: string;
  Badge?: string;
  images?: string[];
  Images?: string[];
  image?: string;
  Image?: string;
  [key: string]: unknown;
}

interface CruiseCardProps {
  item: CruiseCardItem;
  resolvedPrimary?: string;
}

export default function CruiseCard({
  item,
  resolvedPrimary: customPrimary,
}: CruiseCardProps) {
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = customPrimary || primaryColor || branding?.primaryColor || "#0284c7";
  const { currency, formatPrice, convertPrice } = useLocalization();

  if (!item) return null;

  const id = String(item.id || item.Id || item.slug || item.Slug || "");
  const title = (item.title || item.Title || "Ocean Cruise").trim();
  const cruiseLine = (item.cruiseLine || item.CruiseLine || "").trim();
  const shipName = (item.shipName || item.ShipName || "").trim();
  const rawPort = String(item.departurePort || item.DeparturePort || item.destination || item.city || "");
  const port = rawPort.trim();
  const duration = (item.duration || item.Duration || "").trim();
  const badge = item.badge || item.Badge || cruiseLine || null;
  const rating = Number(item.rating || item.Rating || 4.8);

  // Nights label: "Day Cruise" or "N Nights"
  let nightsLabel = "Day Cruise";
  const match = duration.match(/(\d+)\s*night/i);
  if (match) {
    nightsLabel = `${match[1]} Nights`;
  } else if (duration.toLowerCase().includes("day") && !duration.toLowerCase().includes("night")) {
    nightsLabel = "Day Cruise";
  } else if (duration) {
    nightsLabel = duration;
  }

  const rawImages = item.images || item.Images;
  const rawImage =
    Array.isArray(rawImages) && rawImages.length > 0
      ? rawImages[0]
      : item.image || item.Image || "/images/cruise-placeholder.jpg";

  const rawPrice = item.price ?? item.Price;
  const priceNum = rawPrice !== undefined && rawPrice !== null && rawPrice !== "" ? Number(rawPrice) : 0;
  const itemCurrency = (item.currency || item.Currency || "INR").trim();

  const formattedPrice =
    priceNum > 0
      ? formatPrice(convertPrice(priceNum, itemCurrency as any), currency)
      : null;

  const detailHref = buildDetailHref("CRUISE", id);

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div>
        {/* 1. Image with Rating & Nights Badge */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          <img
            src={rawImage}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => handleImageError(e, "CRUISE")}
            loading="lazy"
          />
          {/* Rating */}
          <div className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold bg-slate-900/80 backdrop-blur-xs text-amber-300 shadow-md">
            ★ {rating.toFixed(1)}
          </div>

          {/* Nights Label Badge */}
          <span
            className="absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md"
            style={{ backgroundColor: resolvedPrimary }}
          >
            {nightsLabel}
          </span>
        </div>

        {/* 2. Info: Port, Title, Ship Name */}
        <div className="p-4 space-y-1.5">
          {port && (
            <p className="text-xs text-slate-500 font-bold flex items-center gap-1">
              <span>⚓</span>
              <span className="truncate">{port}</span>
            </p>
          )}

          <h3
            className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug"
            title={title}
          >
            {title}
          </h3>

          {shipName && (
            <p className="text-[12px] text-slate-600 font-medium flex items-center gap-1">
              <span>🚢</span>
              <span className="truncate">{shipName}</span>
            </p>
          )}
        </div>
      </div>

      {/* 3. Bottom: From {price} per person and CTA */}
      <div className="mt-auto p-4 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/50">
        <div>
          <span className="text-[11px] text-slate-400 block font-normal">Sailing Fare</span>
          <span className="text-sm font-black text-slate-900">
            {formattedPrice ? `From ${formattedPrice} per person` : "Price on request"}
          </span>
        </div>

        <Link
          href={detailHref}
          className="rounded-xl px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          View Sailing
        </Link>
      </div>
    </div>
  );
}
