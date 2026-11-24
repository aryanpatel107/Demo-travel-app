/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import { handleImageError } from "@/lib/images";
import { buildDetailHref } from "@/lib/navigation";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";

export interface PackageItem {
  Id?: string;
  id?: string;
  Title?: string;
  title?: string;
  DurationDays?: number | string;
  durationDays?: number | string;
  DurationNights?: number | string;
  durationNights?: number | string;
  Duration?: string;
  duration?: string;
  Price?: number | string;
  price?: number | string;
  Currency?: string;
  currency?: string;
  Badge?: string;
  badge?: string;
  Images?: string[];
  images?: string[];
  Image?: string;
  image?: string;
  [key: string]: unknown;
}

interface PackageCardProps {
  item: PackageItem;
  resolvedPrimary?: string;
}

export default function PackageCard({
  item,
  resolvedPrimary = "#0284c7",
}: PackageCardProps) {
  if (!item) return null;

  const id = String(item.Id || item.id || "");
  const title = item.Title || item.title || "";
  const badge = item.Badge || item.badge;

  const rawDays = item.DurationDays ?? item.durationDays;
  const rawNights = item.DurationNights ?? item.durationNights;
  let durationText = "";
  if (rawDays && rawNights) {
    durationText = `${rawDays}D / ${rawNights}N`;
  } else if (item.Duration || item.duration) {
    durationText = String(item.Duration || item.duration);
  }

  const rawPrice = item.Price ?? item.price;
  const priceNum = rawPrice !== undefined && rawPrice !== null && rawPrice !== "" ? Number(rawPrice) : 0;
  const currencyCode = (item.Currency || item.currency || "").trim();

  let formattedPrice = "";
  const hasValidPrice = priceNum > 0;

  if (hasValidPrice) {
    if (currencyCode) {
      try {
        formattedPrice = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: currencyCode,
          maximumFractionDigits: 0,
        }).format(priceNum);
      } catch {
        formattedPrice = `${currencyCode} ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(priceNum)}`;
      }
    } else {
      formattedPrice = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(priceNum);
    }
  }

  const rawImages = item.Images || item.images;
  const rawImage = Array.isArray(rawImages) && rawImages.length > 0 ? rawImages[0] : item.Image || item.image || null;
  const detailHref = buildDetailHref("PACKAGE", id);

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div>
        {rawImage && (
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
            <img
              src={rawImage}
              alt={title || "Holiday Package"}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => handleImageError(e, "PACKAGE")}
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
            <WishlistHeartButton
              item={{
                id: String(id),
                type: "package",
                title: title,
                subtitle: durationText,
                image: rawImage || "/placeholders/package.svg",
                price: formattedPrice || undefined,
                link: detailHref,
                badge: badge || durationText,
                location: durationText,
              }}
              className="absolute top-2.5 right-2.5 z-10"
            />
          </div>
        )}

        <div className="p-3.5 space-y-1.5">
          {!rawImage && badge && (
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {badge}
            </span>
          )}

          {title && (
            <h3
              className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 min-h-[2.5rem] leading-snug"
              title={title}
            >
              {title}
            </h3>
          )}

          {durationText && (
            <p className="text-xs text-slate-500 font-medium">
              🗓️ {durationText}
            </p>
          )}
        </div>
      </div>

      <div className="mt-auto p-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          {hasValidPrice ? (
            <div className="text-xs font-semibold text-slate-700">
              <span className="text-slate-400 font-normal">From </span>
              <span className="text-sm font-black text-slate-900">{formattedPrice}</span>
              <span className="text-[11px] text-slate-500 font-normal"> / person</span>
            </div>
          ) : (
            <span className="text-xs font-bold text-slate-600">Price on request</span>
          )}
        </div>

        {hasValidPrice ? (
          <Link
            href={detailHref}
            className="rounded-xl px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity"
            style={{ backgroundColor: resolvedPrimary }}
          >
            Book Now
          </Link>
        ) : (
          <Link
            href={detailHref}
            className="rounded-xl px-3.5 py-1.5 text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Enquire
          </Link>
        )}
      </div>
    </div>
  );
}
