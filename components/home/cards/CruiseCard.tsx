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
  const port = (item.departurePort || item.DeparturePort || "").trim();
  const duration = (item.duration || item.Duration || "").trim();
  const badge = item.badge || item.Badge || cruiseLine || null;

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
      : "Price on request";

  const detailHref = buildDetailHref("CRUISE", id);

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          <img
            src={rawImage}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => handleImageError(e, "CRUISE")}
            loading="lazy"
          />
          {badge && (
            <span
              className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md line-clamp-1"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {badge}
            </span>
          )}
        </div>

        <div className="p-4 space-y-1.5">
          <h3
            className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug"
            title={title}
          >
            {title}
          </h3>

          <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
            {duration && <span>🗓️ {duration}</span>}
            {port && (
              <>
                <span>·</span>
                <span>⚓ Departs {port}</span>
              </>
            )}
          </div>

          {shipName && (
            <p className="text-[11px] text-neutral-400 font-medium">
              🚢 Ship: {shipName}
            </p>
          )}
        </div>
      </div>

      <div className="mt-auto p-4 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] text-neutral-400 block font-normal">Starting from</span>
          <span className="text-sm font-black text-slate-900">{formattedPrice}</span>
        </div>

        <Link
          href={detailHref}
          className="rounded-xl px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity"
          style={{ backgroundColor: resolvedPrimary }}
        >
          View Itinerary
        </Link>
      </div>
    </div>
  );
}
