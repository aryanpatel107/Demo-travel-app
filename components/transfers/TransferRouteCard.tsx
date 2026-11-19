"use client";

import React from "react";
import Link from "next/link";
import { handleImageError } from "@/lib/images";
import { buildDetailHref } from "@/lib/navigation";

export interface TransferRouteItem {
  Id?: string;
  id?: string;
  Title?: string;
  title?: string;
  Route?: string;
  route?: string;
  TransferType?: string;
  transferType?: string;
  Distance?: string;
  distance?: string;
  DistanceKm?: number | string;
  distanceKm?: number | string;
  Duration?: string;
  duration?: string;
  DurationMinutes?: number | string;
  durationMinutes?: number | string;
  Price?: number | string;
  price?: number | string;
  Currency?: string;
  currency?: string;
  Images?: string[];
  images?: string[];
  Image?: string;
  image?: string;
  From?: { Name?: string; name?: string; City?: string; city?: string; Code?: string; code?: string };
  from?: { Name?: string; name?: string; City?: string; city?: string; Code?: string; code?: string };
  To?: { Name?: string; name?: string; City?: string; city?: string; Code?: string; code?: string };
  to?: { Name?: string; name?: string; City?: string; city?: string; Code?: string; code?: string };
  [key: string]: unknown;
}

interface TransferRouteCardProps {
  item: TransferRouteItem;
  resolvedPrimary?: string;
}

export default function TransferRouteCard({
  item,
  resolvedPrimary = "#0284c7",
}: TransferRouteCardProps) {
  if (!item) return null;

  const id = String(item.Id || item.id || "");
  const rawType = item.TransferType || item.transferType;
  const typeChip = rawType
    ? rawType.toUpperCase() === "AIRPORT"
      ? "Airport Transfer"
      : rawType.toUpperCase() === "INTERCITY"
      ? "Intercity"
      : rawType
    : null;

  const fromObj = item.From || item.from;
  const toObj = item.To || item.to;
  const fromName = fromObj?.City || fromObj?.Name || fromObj?.Code || "";
  const toName = toObj?.City || toObj?.Name || toObj?.Code || "";

  let routeTitle = "";
  if (fromName && toName) {
    routeTitle = `${fromName} → ${toName}`;
  } else if (item.Route || item.route) {
    routeTitle = String(item.Route || item.route);
  } else if (item.Title || item.title) {
    routeTitle = String(item.Title || item.title);
  }

  const rawDist = item.Distance || item.distance || (item.DistanceKm || item.distanceKm ? `${item.DistanceKm || item.distanceKm} km` : "");
  const rawDur = item.Duration || item.duration || (item.DurationMinutes || item.durationMinutes ? `${item.DurationMinutes || item.durationMinutes} mins` : "");

  let specsText = "";
  if (rawDist && rawDur) {
    specsText = `${rawDist} · ${rawDur}`;
  } else if (rawDist) {
    specsText = String(rawDist);
  } else if (rawDur) {
    specsText = String(rawDur);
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
  const detailHref = buildDetailHref("TRANSFER", id);

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div>
        {/* Element 1: Image (4:3 aspect ratio, object-fit: cover) */}
        {rawImage && (
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
            <img
              src={rawImage}
              alt={routeTitle || "Transfer Route"}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => handleImageError(e, "TRANSFER")}
              loading="lazy"
            />
            {/* Element 2: Type Chip */}
            {typeChip && (
              <span
                className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md line-clamp-1"
                style={{ backgroundColor: resolvedPrimary }}
              >
                {typeChip}
              </span>
            )}
          </div>
        )}

        <div className="p-3.5 space-y-1.5">
          {!rawImage && typeChip && (
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {typeChip}
            </span>
          )}

          {/* Element 3: "From -> To" (route title clamped to 2 lines) */}
          {routeTitle && (
            <h3
              className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 min-h-[2.5rem] leading-snug"
              title={routeTitle}
            >
              {routeTitle}
            </h3>
          )}

          {/* Element 4: "distance · duration" */}
          {specsText && (
            <p className="text-xs text-slate-500 font-medium">
              {specsText}
            </p>
          )}
        </div>
      </div>

      {/* Element 5: Pinned bottom row: Price and CTA */}
      <div className="mt-auto p-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          {hasValidPrice ? (
            <div className="text-xs font-semibold text-slate-700">
              <span className="text-slate-400 font-normal">From </span>
              <span className="text-sm font-black text-slate-900">{formattedPrice}</span>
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
