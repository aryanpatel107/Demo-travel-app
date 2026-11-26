"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { RouteItem } from "@/types/module-home.types";
import { isPriceOnRequest } from "./cardUtils";
import FlightCard from "./FlightCard";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface RouteCardProps {
  item: RouteItem;
  resolvedPrimary?: string;
}

export default function RouteCard({
  item,
  resolvedPrimary = "#0284c7",
}: RouteCardProps) {
  const { formatPrice, t } = useLocalization();
  // Defensive guard: if a flight item is passed, delegate to FlightCard
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyItem = item as any;
  if (
    anyItem.flightNumber ||
    anyItem.airline ||
    (anyItem.originCity && anyItem.destinationCity && anyItem.departureTime)
  ) {
    return <FlightCard item={anyItem} resolvedPrimary={resolvedPrimary} />;
  }

  // Extract short names
  const pickupShort =
    anyItem.pickupShort ||
    (typeof item.from === "object" ? (item.from as any).city || (item.from as any).name : item.from) ||
    item.city ||
    "Pickup";

  const dropShort =
    anyItem.dropShort ||
    (typeof item.to === "object" ? (item.to as any).name || (item.to as any).city : item.to) ||
    "Dropoff";

  const city = item.city || (typeof item.from === "object" ? (item.from as any).city : "") || "City";

  // Effective price & currency
  const vehiclePrice = item.vehicleTypes?.find((v) => (v.price ?? 0) > 0);
  const effectivePrice =
    anyItem.fromPrice ?? (item.price && item.price > 0 ? item.price : vehiclePrice?.price ?? 0);
  const effectiveCurrency = item.currency || vehiclePrice?.currency || "INR";
  const priceDisplay = isPriceOnRequest(effectivePrice)
    ? t("label.priceOnRequest", "Price on request")
    : formatPrice(effectivePrice, effectiveCurrency);

  // Distance & Duration: "distance · duration"
  const distStr = item.distance || (item.distanceKm ? `${item.distanceKm} km` : "");
  const durStr =
    item.duration ||
    (item.durationMinutes
      ? `${Math.floor(item.durationMinutes / 60)}h ${item.durationMinutes % 60}m`
      : "");
  const distanceDuration = [distStr, durStr].filter(Boolean).join(" · ");

  // Image verification: never a vehicle photo; if none, neutral gradient with city name
  const isVehicleImage = (url?: string) => {
    if (!url) return true;
    const lower = url.toLowerCase();
    if (
      lower.includes("route") ||
      lower.includes("pickup") ||
      lower.includes("locations") ||
      lower.includes("packages") ||
      lower.includes("build-packages") ||
      lower.includes("destinations") ||
      lower.includes("main.jpg")
    ) {
      return false;
    }
    return (
      lower.includes("vehicle") ||
      lower.includes("exterior") ||
      lower.includes("interior") ||
      lower.includes("luggage")
    );
  };

  const getCityFallback = (c: string, country?: string) => {
    const cl = (c || "").toLowerCase();
    const ctry = (country || "").toLowerCase();
    if (cl.includes("langkawi")) return "/images/build-packages/combo-langkawi-island-getaway/main.jpg";
    if (cl.includes("kuala") || cl.includes("klia") || ctry.includes("malaysia")) return "/images/packages/pkg-singapore-malaysia-twin/main.jpg";
    if (cl.includes("dubai") || ctry.includes("uae") || ctry.includes("emirates")) return "/images/locations/dubai/main.jpg";
    if (cl.includes("singapore") || ctry.includes("singapore")) return "/images/locations/singapore/main.jpg";
    if (cl.includes("bali") || cl.includes("denpasar") || cl.includes("ubud") || ctry.includes("indonesia")) return "/images/locations/bali/main.jpg";
    if (cl.includes("bangkok") || cl.includes("pattaya") || ctry.includes("thailand")) return "/images/locations/thailand/main.jpg";
    if (cl.includes("goa")) return "/images/locations/goa/main.jpg";
    if (cl.includes("jaipur") || cl.includes("rajasthan")) return "/images/locations/rajasthan/main.jpg";
    if (cl.includes("munnar") || cl.includes("cochin") || cl.includes("kerala")) return "/images/locations/kerala/main.jpg";
    if (cl.includes("dwarka") || cl.includes("somnath") || cl.includes("ahmedabad")) return "/images/locations/dwarka-somnath/main.jpg";
    return null;
  };

  const rawImage =
    anyItem.routeImage ||
    anyItem.destinationImage ||
    anyItem.image ||
    (item.images && item.images.find((img: string) => !isVehicleImage(img))) ||
    getCityFallback(city, item.country);
  const hasValidPhoto = Boolean(rawImage && !isVehicleImage(rawImage));

  // Results page link with pickup, drop, and default date/time params
  const todayStr = new Date().toISOString().split("T")[0];
  const resultsHref = `/transfers?pickup=${encodeURIComponent(pickupShort)}&dropoff=${encodeURIComponent(dropShort)}&date=${todayStr}&time=10:00`;

  return (
    <Link
      href={resultsHref}
      className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
    >
      {/* 1. Destination/Airport Photo or Neutral Gradient with City Name */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        {hasValidPhoto ? (
          <Image
            src={rawImage!}
            alt={`${pickupShort} -> ${dropShort}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-4 text-center">
            <span className="text-2xl mb-1 opacity-90">✈️</span>
            <span className="text-white font-extrabold text-sm sm:text-base tracking-wide drop-shadow-sm">
              {city}
            </span>
          </div>
        )}

        {/* Chip with the city */}
        {city && (
          <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-[11px] font-bold text-white shadow-xs">
            📍 {city}
          </span>
        )}

        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute top-3 right-3 z-10"
        >
          <WishlistHeartButton
            item={{
              id: String(item.id || `${pickupShort}-${dropShort}`),
              type: "transfer",
              title: `${pickupShort} -> ${dropShort}`,
              subtitle: distanceDuration,
              image: hasValidPhoto ? (rawImage || "") : "",
              price: priceDisplay,
              link: resultsHref,
              badge: city,
            }}
          />
        </div>
      </div>

      {/* 2. Content Info: Title in 2 lines, Distance · Duration */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
        <div>
          {/* Title "{pickupShort} -> {dropShort}" in 2 lines (short display names only) */}
          <h3
            title={`${pickupShort} → ${dropShort}`}
            className="font-extrabold text-sm text-slate-900 line-clamp-2 min-h-[2.5rem] leading-snug group-hover:text-blue-600 transition-colors"
          >
            <span className="block truncate">{pickupShort} →</span>
            <span className="block truncate text-slate-600 text-xs font-semibold mt-0.5">
              {dropShort}
            </span>
          </h3>

          {/* Distance · Duration */}
          {distanceDuration && (
            <p className="mt-2 text-xs text-slate-500 font-semibold truncate flex items-center gap-1.5">
              <span>🚗</span>
              <span>{distanceDuration}</span>
            </p>
          )}
        </div>

        {/* 3. "From ₹X" (No CTA button) */}
        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs font-semibold text-slate-700">
            <span className="text-slate-400 font-normal">{t("label.from", "From")} </span>
            <span className="text-sm font-black text-slate-900">{priceDisplay}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
