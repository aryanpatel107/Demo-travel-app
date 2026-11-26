/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import { handleImageError } from "@/lib/images";
import { buildDetailHref } from "@/lib/navigation";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";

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
  durationNights?: number;
  DurationNights?: number;
  durationDays?: number;
  DurationDays?: number;
  price?: number | string;
  Price?: number | string;
  currency?: string;
  Currency?: string;
  priceUnit?: string;
  rating?: number;
  Rating?: number;
  reviewsCount?: number;
  ReviewsCount?: number;
  badge?: string;
  Badge?: string;
  images?: string[];
  Images?: string[];
  image?: string;
  Image?: string;
  portsOfCall?: string[];
  PortsOfCall?: string[];
  sailingDates?: string[];
  SailingDates?: string[];
  [key: string]: unknown;
}

interface CruiseCardProps {
  item: CruiseCardItem;
  resolvedPrimary?: string;
}

function getSailingDateLabel(dates?: unknown): string {
  if (!dates) return "Year-round";
  const arr = Array.isArray(dates) ? dates : [dates];
  for (const d of arr) {
    if (typeof d === "string") {
      const trimmed = d.trim();
      // If it looks like a specific calendar date and does not contain recurring words
      if (!/daily|every|weekly|year-round/i.test(trimmed)) {
        const parsed = Date.parse(trimmed);
        if (!isNaN(parsed)) {
          const dt = new Date(parsed);
          const day = dt.getDate();
          const month = dt.toLocaleDateString("en-GB", { month: "short" });
          return `Next sailing: ${day} ${month}`;
        }
      }
    }
  }
  return "Year-round";
}

export default function CruiseCard({
  item,
  resolvedPrimary: customPrimary,
}: CruiseCardProps) {
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = customPrimary || primaryColor || branding?.primaryColor || "#0284c7";
  const { currency, formatPrice, convertPrice, t } = useLocalization();

  if (!item) return null;

  const id = String(item.id || item.Id || item.slug || item.Slug || "");
  const title = (item.title || item.Title || "Ocean Cruise").trim();
  const shipName = (item.shipName || item.ShipName || "").trim();
  const rating = Number(item.rating || item.Rating || 4.8);
  const reviewsCount = item.reviewsCount || item.ReviewsCount;

  // 1. ONE duration badge: "Day Cruise" only when nights = 0 or duration type is day; otherwise "N nights"
  const rawNights = item.durationNights ?? item.DurationNights ?? (item as any).duration_nights;
  let durationBadge = t("label.dayCruise", "Day Cruise");

  if (typeof rawNights === "number") {
    if (rawNights === 0) {
      durationBadge = t("label.dayCruise", "Day Cruise");
    } else {
      durationBadge = `${rawNights} ${rawNights === 1 ? t("label.night", "night") : t("label.nights", "nights")}`;
    }
  } else if (typeof item.duration === "string") {
    const match = item.duration.match(/(\d+)\s*night/i);
    if (match) {
      const n = parseInt(match[1], 10);
      durationBadge = `${n} ${n === 1 ? t("label.night", "night") : t("label.nights", "nights")}`;
    } else if (item.duration.toLowerCase().includes("day") && !item.duration.toLowerCase().includes("night")) {
      durationBadge = t("label.dayCruise", "Day Cruise");
    } else {
      durationBadge = item.duration;
    }
  }

  // 2. Ports visited (max 3 chips, +N more tooltip)
  const rawPorts = item.portsOfCall || item.PortsOfCall || (item as any).ports || (item as any).Ports;
  const ports: string[] = Array.isArray(rawPorts)
    ? rawPorts.map((p) => String(p).trim()).filter(Boolean)
    : typeof rawPorts === "string"
      ? rawPorts.split(",").map((p) => p.trim()).filter(Boolean)
      : [];
  const visiblePorts = ports.slice(0, 3);
  const remainingPorts = ports.slice(3);
  const remainingTooltip = `Additional ports: ${remainingPorts.join(", ")}`;

  // 3. Sailing dates ("Next sailing: DD MMM" or "Year-round")
  const rawDates = item.sailingDates || item.SailingDates || (item as any).dates || (item as any).Dates;
  const sailingDateText = getSailingDateLabel(rawDates);

  // 4. Image
  const rawImages = item.images || item.Images;
  const rawImage =
    Array.isArray(rawImages) && rawImages.length > 0
      ? rawImages[0]
      : item.image || item.Image || "/images/cruise-placeholder.jpg";

  // 5. Pricing: "From ₹X / person" or "Price on request"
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
      <div className="flex flex-col flex-1">
        {/* 1. Image with Rating & ONE Nights Badge (No duplicate badge on image) */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
          <img
            src={rawImage}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => handleImageError(e, "CRUISE")}
            loading="lazy"
          />
          {/* Rating */}
          <div className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold bg-slate-900/80 backdrop-blur-xs text-amber-300 shadow-md">
            ★ {rating.toFixed(1)} {reviewsCount ? `(${reviewsCount})` : ""}
          </div>

          {/* ONE Duration Badge */}
          <span
            className="absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-md tracking-wide"
            style={{ backgroundColor: resolvedPrimary }}
          >
            {durationBadge}
          </span>

          {/* Wishlist Heart Toggle */}
          <WishlistHeartButton
            item={{
              id: id,
              type: "cruise",
              title: title,
              subtitle: shipName,
              image: rawImage,
              price: formattedPrice || undefined,
              rating: rating,
              link: detailHref,
              badge: durationBadge,
              location: ports.length > 0 ? ports[0] : undefined,
            }}
            className="absolute top-2.5 right-2.5 z-10"
          />
        </div>

        {/* 2. Info: Ship Name, Title, Sailing Dates, Ports Visited */}
        <div className="p-4 flex-1 flex flex-col justify-start space-y-2">
          {/* Ship Name */}
          {shipName && (
            <p className="text-xs text-slate-500 font-bold flex items-center gap-1.5">
              <span className="text-sm">🚢</span>
              <span className="truncate" title={shipName}>{shipName}</span>
            </p>
          )}

          {/* Title (2-line clamp with tooltip) */}
          <h3
            className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug"
            title={title}
          >
            {title}
          </h3>

          {/* Sailing Dates ("Next sailing: DD MMM" or "Year-round") */}
          <p className="text-xs text-slate-600 flex items-center gap-1.5 font-medium">
            <span className="text-slate-400">📅</span>
            <span>{sailingDateText}</span>
          </p>

          {/* Ports Visited (max 3 chips, +N more tooltip) */}
          {ports.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {visiblePorts.map((p, idx) => (
                <span
                  key={idx}
                  title={p}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/50 truncate max-w-[120px]"
                >
                  ⚓ {p}
                </span>
              ))}
              {remainingPorts.length > 0 && (
                <span
                  title={remainingTooltip}
                  className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200/50 cursor-help"
                >
                  +{remainingPorts.length} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. Bottom: From {price} / person and single-line CTA button */}
      <div className="mt-auto p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
        <div>
          {formattedPrice ? (
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                {t("label.from", "From")}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm sm:text-base font-extrabold text-slate-900">
                  {formattedPrice}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  / {t("label.person", "person")}
                </span>
              </div>
            </div>
          ) : (
            <span className="text-sm font-extrabold text-slate-900">
              {t("label.priceOnRequest", "Price on request")}
            </span>
          )}
        </div>

        <Link
          href={detailHref}
          className="shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {t("action.viewSailing", "View Sailing")}
        </Link>
      </div>
    </div>
  );
}
