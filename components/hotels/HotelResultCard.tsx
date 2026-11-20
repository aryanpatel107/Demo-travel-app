/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { handleImageError } from "@/lib/images";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { useAppConfig } from "@/components/RemoteConfigProvider";

export interface HotelResultItem {
  id?: string;
  Id?: string;
  slug?: string;
  Slug?: string;
  name?: string;
  Name?: string;
  city?: string;
  City?: string;
  country?: string;
  Country?: string;
  starRating?: string;
  StarRating?: string;
  propertyCategory?: string;
  PropertyCategory?: string;
  priceFrom?: number;
  PriceFrom?: number;
  price?: number;
  Price?: number;
  currency?: string;
  Currency?: string;
  rating?: number;
  Rating?: number;
  reviewsCount?: number;
  ReviewsCount?: number;
  badge?: string;
  Badge?: string;
  images?: string[];
  Images?: string[];
  imageUrl?: string;
  ImageUrl?: string;
  image?: string;
  Image?: string;
  amenities?: string[];
  Amenities?: string[];
  address?: string;
  Address?: string;
  roomTypes?: Array<{
    id?: string;
    name?: string;
    pricePerNight?: number;
    cancellationRule?: string;
  }>;
  RoomTypes?: Array<{
    Id?: string;
    Name?: string;
    PricePerNight?: number;
    CancellationRule?: string;
  }>;
}

interface HotelResultCardProps {
  hotel: HotelResultItem;
  viewMode?: "grid" | "list";
}

export default function HotelResultCard({
  hotel,
  viewMode = "grid",
}: HotelResultCardProps) {
  const searchParams = useSearchParams();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = primaryColor || branding?.primaryColor || "#0284c7";
  const { currency, formatPrice, convertPrice } = useLocalization();

  if (!hotel) return null;

  const id = hotel.slug || hotel.Slug || hotel.id || hotel.Id || "";
  const name = (hotel.name || hotel.Name || "Hotel").trim();
  const city = (hotel.city || hotel.City || "").trim();
  const country = (hotel.country || hotel.Country || "").trim();
  const address = (hotel.address || hotel.Address || `${city}, ${country}`).trim();
  const starRatingRaw = (hotel.starRating || hotel.StarRating || "4").trim();
  const numStars = Math.min(5, Math.max(1, parseInt(starRatingRaw, 10) || 4));
  const guestRating = hotel.rating ?? hotel.Rating ?? 4.2;
  const reviewsCount = hotel.reviewsCount ?? hotel.ReviewsCount ?? 128;

  // Search stay nights & nationality
  const checkIn = searchParams?.get("checkIn");
  const checkOut = searchParams?.get("checkOut");
  const nationality = (searchParams?.get("nationality") || "").toUpperCase();
  const isIndianNationality = nationality === "IN" || nationality.includes("INDIA");

  let nights = 1;
  if (checkIn && checkOut) {
    const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    if (!isNaN(diff) && diff > 0) {
      nights = Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
    }
  }

  // Price calculations in user's active display currency
  const baseCurrency = (hotel.currency || hotel.Currency || "INR").toUpperCase();
  const rawPrice = Number(hotel.priceFrom ?? hotel.PriceFrom ?? hotel.price ?? hotel.Price ?? 4500);
  
  // Single display currency for the entire card
  const convertedPerNight = convertPrice(rawPrice);
  const convertedTotal = convertedPerNight * nights;

  const formattedPerNight = formatPrice(convertedPerNight, currency);
  const formattedTotal = formatPrice(convertedTotal, currency);

  // Best deal information
  const roomList = (hotel.roomTypes || hotel.RoomTypes || []) as Array<Record<string, unknown>>;
  const primaryRoom = roomList[0];
  const roomName = String(primaryRoom?.name || primaryRoom?.Name || "Superior Room, City View");
  const rawCancellation = String(primaryRoom?.cancellationRule || primaryRoom?.CancellationRule || "");
  const isRefundable = rawCancellation.toLowerCase().includes("free cancellation");

  // Check if hotel has breakfast in room name or amenities
  const rawAmenities = hotel.amenities || hotel.Amenities || [];
  const hasBreakfast =
    roomName.toLowerCase().includes("breakfast") ||
    rawAmenities.some((a) => String(a).toLowerCase().includes("breakfast"));

  // Target link with preserved search params
  const queryString = searchParams?.toString();
  const targetHref = `/hotels/${encodeURIComponent(id)}${
    queryString ? `?${queryString}` : ""
  }`;

  // Image resolution
  const images = hotel.images || hotel.Images || [];
  const rawImage =
    (images.length > 0 ? images[0] : null) ||
    hotel.imageUrl ||
    hotel.ImageUrl ||
    hotel.image ||
    hotel.Image;

  return (
    <div
      className={`group bg-white rounded-2xl border border-neutral-200/90 shadow-xs hover:shadow-lg transition-all duration-300 flex ${
        viewMode === "list"
          ? "flex-col sm:flex-row overflow-hidden"
          : "flex-col h-full overflow-hidden"
      }`}
    >
      {/* 1. Element 1: Image container */}
      <div
        className={`relative bg-neutral-100 overflow-hidden ${
          viewMode === "list"
            ? "sm:w-72 sm:shrink-0 aspect-[4/3] sm:aspect-auto"
            : "aspect-[4/3] w-full"
        }`}
      >
        <Link href={targetHref} className="block w-full h-full">
          <img
            src={rawImage || "/placeholder-hotel.jpg"}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => handleImageError(e, "HOTEL")}
            loading="lazy"
          />
        </Link>

        {/* Top-left Badge */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          <span
            className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider text-white shadow-xs backdrop-blur-xs"
            style={{ backgroundColor: `${resolvedPrimary}ee` }}
          >
            RECOMMENDED
          </span>
        </div>

        {/* Top-right Wishlist Heart Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsWishlisted((prev) => !prev);
          }}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-neutral-600 hover:text-red-500 hover:bg-white shadow-xs transition-transform active:scale-90 z-10"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <svg
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? "fill-red-500 text-red-500" : "fill-none text-neutral-600"
            }`}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>
      </div>

      {/* Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* 2. Element 2: Star Rating & Guest Rating Score */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center text-amber-400 text-xs tracking-tight">
              {Array.from({ length: numStars }).map((_, i) => (
                <span key={i}>★</span>
              ))}
            </div>
            {guestRating > 0 && (
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-neutral-100 px-1.5 py-0.5 rounded-md">
                <span className="text-amber-500">★</span>
                <span>{guestRating.toFixed(1)}</span>
                <span className="text-neutral-400 font-normal">
                  ({reviewsCount})
                </span>
              </div>
            )}
          </div>

          {/* 3. Element 3: Hotel Name */}
          <Link href={targetHref} className="block group-hover:text-blue-600 transition-colors">
            <h3 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
              {name}
            </h3>
          </Link>

          {/* 4. Element 4: Location / Address */}
          <p className="text-xs text-neutral-500 line-clamp-1 flex items-center gap-1">
            <svg
              className="w-3.5 h-3.5 text-neutral-400 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span className="truncate">{address}</span>
          </p>

          {/* Loved by Indians tag */}
          {isIndianNationality && (
            <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
              <span>👍 Loved by Indians</span>
            </div>
          )}

          {/* 5. Element 5: BEST DEAL AVAILABLE Box */}
          <div className="bg-neutral-50 rounded-xl p-2.5 border border-neutral-100 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              <span>BEST DEAL AVAILABLE</span>
              <span className="font-semibold text-slate-700">
                {formatPrice(convertedPerNight, currency)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  hasBreakfast
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-neutral-200 text-neutral-700"
                }`}
              >
                {hasBreakfast ? "BREAKFAST INCLUDED" : "ROOM ONLY"}
              </span>
              <span className="text-[11px] text-neutral-600 truncate max-w-[140px]">
                {roomName}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[11px]">
              <span
                className={`font-semibold ${
                  isRefundable ? "text-emerald-700" : "text-neutral-500"
                }`}
              >
                {isRefundable ? "• Free Cancellation" : "• Non-Refundable"}
              </span>
            </div>
          </div>
        </div>

        {/* 6. Element 6: Pricing and CTA row */}
        <div className="pt-2 border-t border-neutral-100 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              STARTING FROM
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-black text-slate-900 tracking-tight">
                {formattedPerNight}
              </span>
              <span className="text-[11px] font-medium text-neutral-500">
                / night
              </span>
            </div>
            {nights > 1 && (
              <span className="block text-[10px] font-semibold text-neutral-500 truncate">
                Total {formattedTotal} for {nights} nights
              </span>
            )}
          </div>

          <Link
            href={targetHref}
            className="inline-flex shrink-0 items-center justify-center rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all duration-200 hover:opacity-95 hover:scale-[1.02] active:scale-95"
            style={{ backgroundColor: resolvedPrimary }}
          >
            View Deal
          </Link>
        </div>
      </div>
    </div>
  );
}
