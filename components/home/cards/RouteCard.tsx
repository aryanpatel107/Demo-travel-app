"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { RouteItem } from "@/types/module-home.types";
import { formatPrice, isPriceOnRequest } from "./cardUtils";
import FlightCard from "./FlightCard";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";

export interface RouteCardProps {
  item: RouteItem;
  resolvedPrimary?: string;
}

export default function RouteCard({
  item,
  resolvedPrimary = "#0284c7",
}: RouteCardProps) {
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
  // Extract or compute effective price and currency
  const vehiclePrice = item.vehicleTypes?.find((v) => (v.price ?? 0) > 0);
  const effectivePrice = item.price && item.price > 0 ? item.price : vehiclePrice?.price;
  const effectiveCurrency = item.currency || vehiclePrice?.currency || "INR";
  const onReq = isPriceOnRequest(effectivePrice);
  const priceDisplay = formatPrice(effectivePrice, effectiveCurrency);

  // Format title as "Pickup → Drop"
  let title = "";
  if (item.route) {
    title = item.route.replace(/\s*⇄\s*/g, " → ").replace(/\s*<->\s*/g, " → ");
  } else if (item.from && item.to) {
    const pickup = typeof item.from === "object" ? ((item.from as any).city || (item.from as any).name || "") : String(item.from);
    const drop = typeof item.to === "object" ? ((item.to as any).city || (item.to as any).name || "") : String(item.to);
    title = pickup && drop ? `${pickup} → ${drop}` : "";
  }
  title = title || item.title || "";

  const imageUrl = item.images?.[0] || "/placeholders/transfer.svg";
  const detailHref = `/transfers/${encodeURIComponent(item.id || item.route || item.title || "transfer")}`;

  // Distance & Duration string
  const distanceStr = item.distance || (item.distanceKm ? `${item.distanceKm} km` : "");
  const durationStr =
    item.duration ||
    (item.durationMinutes
      ? `${Math.floor(item.durationMinutes / 60)}h ${item.durationMinutes % 60}m`
      : "");
  const distanceDuration = [distanceStr, durationStr].filter(Boolean).join(" • ");

  return (
    <div className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300">
      {/* 1. Media Banner / Image */}
      <div className="relative aspect-16/9 w-full overflow-hidden bg-slate-100">
        <Link href={detailHref} className="block relative w-full h-full cursor-pointer">
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        {item.city && (
          <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-[11px] font-bold text-white shadow-xs">
            📍 {item.city}
          </div>
        )}
        <WishlistHeartButton
          item={{
            id: String(item.id || title),
            type: "transfer",
            title,
            subtitle: distanceDuration,
            image: imageUrl,
            price: priceDisplay,
            link: detailHref,
            badge: item.city,
            location: title,
          }}
          className="absolute top-3 right-3 z-10"
        />
      </div>

      {/* 2 & 3 & 4. Info Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Element 2: Route title (2-line clamp with tooltip) */}
        <Link href={detailHref} className="block group/title">
          <h3
            title={title}
            className="font-bold text-sm text-slate-900 line-clamp-2 min-h-10 leading-snug group-hover/title:text-blue-600 transition-colors"
          >
            {title}
          </h3>
        </Link>

        {/* Element 3: Distance & Duration */}
        {distanceDuration && (
          <p className="mt-1.5 text-xs text-slate-500 font-semibold truncate">
            🚗 {distanceDuration}
          </p>
        )}

        {/* Element 4: Badges & Inclusions on 1 line with tooltip */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
          {item.tollsIncluded && (
            <span title="Tolls Included" className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-medium truncate shrink-0">
              ✓ Tolls Included
            </span>
          )}
          {item.freeWaitingMinutes && (
            <span title={`${item.freeWaitingMinutes}m Free Wait`} className="text-[11px] px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 font-medium truncate shrink-0">
              ⏱ {item.freeWaitingMinutes}m Free Wait
            </span>
          )}
          {item.meetAndGreet && (
            <span title="Meet & Greet" className="text-[11px] px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-medium truncate shrink-0">
              ✓ Meet & Greet
            </span>
          )}
        </div>
      </div>

      {/* Element 5: Bottom pinned pricing and CTA */}
      <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto bg-slate-50/50">
        <div>
          <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            {onReq ? "Inquire" : "From"}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="font-extrabold text-sm sm:text-base text-slate-900">
              {priceDisplay}
            </span>
          </div>
        </div>

        <Link
          href={
            onReq
              ? `/contact?transferRoute=${encodeURIComponent(item.id)}`
              : detailHref
          }
          className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl text-white shadow-xs hover:opacity-90 transition-opacity whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {onReq ? "Enquire" : "Book Transfer"}
        </Link>
      </div>
    </div>
  );
}
