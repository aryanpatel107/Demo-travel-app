"use client";

import React from "react";
import Link from "next/link";
import { handleImageError } from "@/lib/images";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";

export interface TransferVehicleItem {
  Id?: string;
  id?: string;
  Name?: string;
  name?: string;
  Category?: string;
  category?: string;
  Seats?: number | string;
  seats?: number | string;
  Luggage?: number | string;
  luggage?: number | string;
  Ac?: boolean;
  ac?: boolean;
  Image?: string;
  image?: string;
  ImageUrl?: string;
  imageUrl?: string;
  MinimumFare?: number | string;
  minimumFare?: number | string;
  Price?: number | string;
  price?: number | string;
  Currency?: string;
  currency?: string;
  [key: string]: unknown;
}

interface TransferVehicleCardProps {
  item: TransferVehicleItem;
  resolvedPrimary?: string;
}

export default function TransferVehicleCard({
  item,
  resolvedPrimary = "#0284c7",
}: TransferVehicleCardProps) {
  if (!item) return null;

  const name = item.Name || item.name;
  const category = item.Category || item.category;

  const rawSeats = item.Seats ?? item.seats;
  const rawLuggage = item.Luggage ?? item.luggage;
  const seatsNum = rawSeats !== undefined && rawSeats !== null && rawSeats !== "" ? Number(rawSeats) : null;
  const luggageNum = rawLuggage !== undefined && rawLuggage !== null && rawLuggage !== "" ? Number(rawLuggage) : null;

  let specsText = "";
  if (seatsNum !== null && seatsNum > 0 && luggageNum !== null && luggageNum > 0) {
    specsText = `${seatsNum} seats · ${luggageNum} luggage`;
  } else if (seatsNum !== null && seatsNum > 0) {
    specsText = `${seatsNum} seats`;
  } else if (luggageNum !== null && luggageNum > 0) {
    specsText = `${luggageNum} luggage`;
  }

  const rawPrice = item.MinimumFare ?? item.minimumFare ?? item.Price ?? item.price;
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
      // If currency is missing, show no symbol
      formattedPrice = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(priceNum);
    }
  }

  const rawImage = item.Image || item.image || item.ImageUrl || item.imageUrl;
  const detailHref = `/transfers/${encodeURIComponent(item.id || item.Id || name || "transfer")}`;

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div>
        {/* Element 1: Image (4:3 aspect ratio, object-fit: cover) */}
        {rawImage && (
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
            <Link href={detailHref} className="block relative w-full h-full cursor-pointer">
              <img
                src={rawImage}
                alt={name || "Transfer Vehicle"}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={(e) => handleImageError(e, "TRANSFER")}
                loading="lazy"
              />
            </Link>
            {/* Element 2: Category Chip */}
            {category && (
              <span
                className="pointer-events-none absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md line-clamp-1"
                style={{ backgroundColor: resolvedPrimary }}
              >
                {category}
              </span>
            )}
            <WishlistHeartButton
              item={{
                id: String(item.id || item.Id || name || "vehicle"),
                type: "transfer",
                title: name || "Transfer Vehicle",
                subtitle: specsText,
                image: rawImage || "/placeholders/transfer.svg",
                price: formattedPrice || undefined,
                link: detailHref,
                badge: category || undefined,
                location: specsText,
              }}
              className="absolute top-2.5 right-2.5 z-10"
            />
          </div>
        )}

        <div className="p-3.5 space-y-1.5">
          {!rawImage && category && (
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {category}
            </span>
          )}

          {/* Element 3: Vehicle Name (title clamped to 2 lines) */}
          {name && (
            <Link href={detailHref} className="block group/title">
              <h3
                className="text-sm font-extrabold text-slate-900 group-hover/title:text-blue-600 transition-colors line-clamp-2 min-h-[2.5rem] leading-snug"
                title={name}
              >
                {name}
              </h3>
            </Link>
          )}

          {/* Element 4: "seats · luggage" */}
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
              <span className="text-[11px] text-slate-500 font-normal"> / vehicle</span>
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
