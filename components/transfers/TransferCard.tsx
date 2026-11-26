"use client";

import React from "react";
import Link from "next/link";
import type { TransferDetail } from "@/data/detailedModuleData";
import { useLocalization, CurrencyCode } from "@/components/localization/LocalizationContext";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useRouter } from "next/navigation";
import { handleImageError } from "@/lib/images";
import { buildDetailHref } from "@/lib/navigation";

interface TransferCardProps {
  transfer: TransferDetail;
}

export default function TransferCard({ transfer }: TransferCardProps) {
  const router = useRouter();
  const { formatPrice } = useLocalization();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, openLoginModal } = useAuth();

  const id = transfer.Id || transfer.id || "";
  const title = transfer.Title || transfer.title || "Private Transfer";
  const rawType = (transfer.TransferType || transfer.transferType || transfer.Type || transfer.type || "AIRPORT").toUpperCase();
  const isAirport = rawType === "AIRPORT";
  const badge = transfer.Badge || transfer.badge;

  const rawVehicles = transfer.VehicleTypes || transfer.vehicleTypes || transfer.VehicleOptions || transfer.vehicleOptions || [];
  const primaryVehicle = rawVehicles[0];

  const vehicleModel = primaryVehicle?.VehicleModel || primaryVehicle?.vehicleModel || "Executive Vehicle";
  const category = primaryVehicle?.Category || primaryVehicle?.category || (isAirport ? "Airport Cab" : "Intercity Cab");

  const maxPax = primaryVehicle?.MaxPax ?? primaryVehicle?.maxPax ?? 4;
  const maxBags = primaryVehicle?.MaxBags ?? primaryVehicle?.maxBags ?? 2;
  const duration = transfer.Duration || transfer.duration || "45 min";

  const rawFrom = transfer.From || transfer.from;
  const rawTo = transfer.To || transfer.to;
  const fromText = rawFrom?.Code || rawFrom?.code || rawFrom?.City || rawFrom?.city || transfer.City || "Origin";
  const toText = rawTo?.Code || rawTo?.code || rawTo?.City || rawTo?.city || rawTo?.Name || rawTo?.name || "Destination";

  const ratingNum = transfer.Rating !== undefined && transfer.Rating !== null ? Number(transfer.Rating) : transfer.rating !== undefined && transfer.rating !== null ? Number(transfer.rating) : null;
  const reviewsCount = transfer.ReviewsCount !== undefined && transfer.ReviewsCount !== null ? Number(transfer.ReviewsCount) : transfer.reviewsCount !== undefined && transfer.reviewsCount !== null ? Number(transfer.reviewsCount) : null;

  const itemPrice = Number(transfer.Price ?? transfer.price ?? 0);
  const vehiclePrice = Number(primaryVehicle?.Price ?? primaryVehicle?.price ?? 0);
  const priceVal = itemPrice > 0 ? itemPrice : vehiclePrice > 0 ? vehiclePrice : 0;
  const currencyVal = (transfer.Currency || transfer.currency || primaryVehicle?.Currency || "INR") as CurrencyCode;
  const formattedPrice = priceVal > 0 ? formatPrice(priceVal, currencyVal) : "";

  const registryImage = `/images/transfers/${id}/1-exterior.jpg`;
  const rawImage = transfer.Images?.[0] || transfer.images?.[0] || primaryVehicle?.ImageUrl || "";
  const mainImage = rawImage && rawImage.startsWith("/images/transfers/") ? rawImage : registryImage;
  const detailHref = buildDetailHref("TRANSFER", id);

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!user) {
      openLoginModal({ reason: `Please log in to save "${title}" to your wishlist.` });
      return;
    }
    toggleItemWishlist({
      id,
      type: "transfer",
      title,
      subtitle: `${vehicleModel} · ${category}`,
      image: mainImage,
      price: formattedPrice,
      link: detailHref,
      location: transfer.City || transfer.city,
    });
  };

  return (
    <div className="group rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1">
      {/* 16:10 Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <Link href={detailHref} className="block w-full h-full">
          <img
            src={mainImage}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => handleImageError(e, "TRANSFER")}
            loading="lazy"
          />
        </Link>

        {/* Top-Left Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10 pointer-events-none">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide shadow-sm text-white ${
              isAirport ? "bg-blue-600" : "bg-purple-600"
            }`}
          >
            {isAirport ? "Airport Transfer" : "Intercity"}
          </span>
          {badge && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-sm">
              {badge}
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted(id) ? "Remove from Wishlist" : "Add to Wishlist"}
          className={`absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-md transition-all z-10 ${
            isWishlisted(id)
              ? "bg-rose-500 text-white"
              : "bg-white/90 text-slate-700 hover:bg-white hover:text-rose-500"
          }`}
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill={isWishlisted(id) ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
            />
          </svg>
        </button>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Route Line with Arrow */}
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50/80 px-2 py-1 rounded-md w-fit mb-2 border border-blue-100/60">
            <span>{fromText}</span>
            <svg className="w-3.5 h-3.5 text-blue-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
            <span className="truncate max-w-[140px]">{toText}</span>
          </div>

          {/* Title (2-Line Clamp) */}
          <Link href={detailHref} className="block group-hover:text-blue-600 transition-colors">
            <h4 className="text-sm sm:text-base font-extrabold text-slate-900 line-clamp-2 min-h-[2.5rem] leading-snug">
              {title}
            </h4>
          </Link>

          {/* Vehicle Model & Category */}
          <p className="text-xs text-slate-600 mt-1 font-semibold flex items-center gap-1 truncate">
            <span className="text-slate-400">🚗</span>
            <span className="text-slate-800">{vehicleModel}</span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-500 font-normal">{category}</span>
          </p>

          {/* 3 Quick Chips */}
          <div className="grid grid-cols-3 gap-1.5 mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-600 font-medium">
            <div className="flex items-center justify-center gap-1 bg-slate-50 py-1 px-1.5 rounded-lg border border-slate-100" title="Passenger Seats">
              <span>👥</span>
              <span className="truncate">Up to {maxPax}</span>
            </div>
            <div className="flex items-center justify-center gap-1 bg-slate-50 py-1 px-1.5 rounded-lg border border-slate-100" title="Luggage Capacity">
              <span>🧳</span>
              <span className="truncate">{maxBags} bags</span>
            </div>
            <div className="flex items-center justify-center gap-1 bg-slate-50 py-1 px-1.5 rounded-lg border border-slate-100" title="Estimated Duration">
              <span>⏱️</span>
              <span className="truncate">{duration}</span>
            </div>
          </div>

          {/* Rating & Tolls Badge */}
          <div className="flex items-center justify-between mt-3 text-xs">
            {ratingNum !== null && ratingNum > 0 ? (
              <div className="flex items-center gap-1 font-bold text-slate-800">
                <span className="text-amber-500">★</span>
                <span>{ratingNum.toFixed(1)}</span>
                {reviewsCount !== null && reviewsCount > 0 && (
                  <span className="text-slate-400 font-normal">({reviewsCount})</span>
                )}
              </div>
            ) : <div />}
            {transfer.TollsIncluded && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/50">
                Tolls Included
              </span>
            )}
          </div>
        </div>

        {/* Pinned Bottom: Price & CTA */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
              From
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-black text-slate-900 tracking-tight">
                {formattedPrice}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">/ vehicle</span>
            </div>
          </div>
          <Link
            href={detailHref}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm hover:shadow transition-all text-center shrink-0"
          >
            Book Transfer
          </Link>
        </div>
      </div>
    </div>
  );
}

