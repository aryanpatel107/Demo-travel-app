/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { handleImageError } from "@/lib/images";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";

export interface HotelCardItem {
  Id?: string;
  id?: string;
  Slug?: string;
  slug?: string;
  Name?: string;
  name?: string;
  City?: string;
  city?: string;
  Country?: string;
  country?: string;
  StarRating?: string;
  starRating?: string;
  PropertyCategory?: string;
  propertyCategory?: string;
  PriceFrom?: number | string;
  priceFrom?: number | string;
  Price?: number | string;
  price?: number | string;
  Currency?: string;
  currency?: string;
  Rating?: number;
  rating?: number;
  ReviewsCount?: number;
  reviewsCount?: number;
  Badge?: string;
  badge?: string;
  Images?: string[];
  images?: string[];
  ImageUrl?: string;
  imageUrl?: string;
  Image?: string;
  image?: string;
  Amenities?: string[];
  amenities?: string[];
  Address?: string;
  address?: string;
  [key: string]: unknown;
}

interface HotelCardProps {
  item: HotelCardItem;
  resolvedPrimary?: string;
}

export default function HotelCard({
  item,
  resolvedPrimary = "#0284c7",
}: HotelCardProps) {
  const searchParams = useSearchParams();
  if (!item) return null;

  const id = item.Id || item.id || item.Slug || item.slug || "";
  const name = (item.Name || item.name || "").trim();
  const city = (item.City || item.city || "").trim();
  const country = (item.Country || item.country || "").trim();
  const starRating = (item.StarRating || item.starRating || "").trim();
  const propertyCategory = (item.PropertyCategory || item.propertyCategory || "").trim();
  const badge = (item.Badge || item.badge || "").trim();
  const rating = item.Rating ?? item.rating;
  const reviewsCount = item.ReviewsCount ?? item.reviewsCount;

  // Search stay info
  const checkIn = searchParams?.get("checkIn");
  const checkOut = searchParams?.get("checkOut");
  const adults = Number(searchParams?.get("adults") || "2");
  const children = Number(searchParams?.get("children") || "0");
  const totalGuests = Math.max(1, adults + children);

  let nights = 1;
  if (checkIn && checkOut) {
    const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    if (!isNaN(diff) && diff > 0) {
      nights = Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
    }
  }

  // Element 2: Chip (Star rating or Property Category or Badge)
  let chipText = "";
  if (starRating && starRating.length > 0) {
    chipText = starRating.includes("★") ? starRating : `★ ${starRating}`;
    if (propertyCategory && propertyCategory.toLowerCase() !== "hotel") {
      chipText = `${chipText} · ${propertyCategory}`;
    }
  } else if (propertyCategory) {
    chipText = propertyCategory;
  } else if (badge) {
    chipText = badge;
  }

  // Element 4: Location / Amenity line
  let locationOrAmenity = "";
  if (city && country) {
    locationOrAmenity = `${city}, ${country}`;
  } else if (city) {
    locationOrAmenity = city;
  } else if (country) {
    locationOrAmenity = country;
  }

  const rawAmenities = item.Amenities || item.amenities;
  if (Array.isArray(rawAmenities) && rawAmenities.length > 0) {
    const topAmenity = String(rawAmenities[0]).trim();
    if (topAmenity) {
      locationOrAmenity = locationOrAmenity
        ? `${locationOrAmenity} · ${topAmenity}`
        : topAmenity;
    }
  }

  // Element 5: Price & Currency
  const rawPrice = item.PriceFrom ?? item.priceFrom ?? item.Price ?? item.price;
  const priceNum = rawPrice !== undefined && rawPrice !== null && rawPrice !== "" ? Number(rawPrice) : 0;
  const currencyCode = (item.Currency || item.currency || "").trim();

  let formattedPrice = "";
  let formattedTotalPrice = "";
  const hasValidPrice = priceNum > 0;

  if (hasValidPrice) {
    const totalPriceNum = priceNum * nights;
    if (currencyCode) {
      try {
        formattedPrice = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: currencyCode,
          maximumFractionDigits: 0,
        }).format(priceNum);
        formattedTotalPrice = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: currencyCode,
          maximumFractionDigits: 0,
        }).format(totalPriceNum);
      } catch {
        formattedPrice = `${currencyCode} ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(priceNum)}`;
        formattedTotalPrice = `${currencyCode} ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(totalPriceNum)}`;
      }
    } else {
      formattedPrice = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(priceNum);
      formattedTotalPrice = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(totalPriceNum);
    }
  }

  // Element 1: Image (4:3 aspect ratio, object-fit: cover)
  const imagesList = item.Images || item.images;
  const rawImage =
    (Array.isArray(imagesList) && imagesList.length > 0 ? imagesList[0] : null) ||
    item.ImageUrl ||
    item.imageUrl ||
    item.Image ||
    item.image;

  const targetHref = id ? `/hotels/${encodeURIComponent(id)}` : `/hotels`;

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div>
        {/* Element 1: Image (4:3 aspect ratio, object-fit: cover) */}
        {rawImage && (
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
            <img
              src={rawImage}
              alt={name || "Hotel"}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => handleImageError(e, "HOTEL")}
              loading="lazy"
            />
            {/* Category / Star Chip */}
            {chipText && (
              <span
                className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-white shadow-sm backdrop-blur-xs"
                style={{ backgroundColor: `${resolvedPrimary}ee` }}
              >
                {chipText}
              </span>
            )}
            {/* Available Room Badge */}
            <span className="absolute left-3 bottom-3 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm backdrop-blur-xs flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Room Available
            </span>
            {/* Wishlist Heart Toggle */}
            <WishlistHeartButton
              item={{
                id: String(id),
                type: "hotel",
                title: name,
                subtitle: locationOrAmenity,
                image: rawImage,
                price: formattedPrice || undefined,
                rating: rating != null ? Number(rating) : undefined,
                link: targetHref,
                badge: chipText,
                location: locationOrAmenity,
              }}
              className="absolute right-3 top-3 z-10"
            />
          </div>
        )}

        {/* Content Section */}
        <div className="p-4 space-y-2">
          {/* If image is missing, show chip inline */}
          {!rawImage && (
            <div className="flex items-center justify-between gap-2 mb-1">
              {chipText && (
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-white"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {chipText}
                </span>
              )}
              <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                Room Available
              </span>
            </div>
          )}

          {/* Element 3: Hotel Name & Rating Badge */}
          <div className="flex items-start justify-between gap-2">
            {name && (
              <h3 className="line-clamp-2 text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                {name}
              </h3>
            )}
            {typeof rating === "number" && rating > 0 && (
              <div className="shrink-0 flex items-center gap-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg text-amber-800 text-xs font-black">
                <span>⭐</span>
                <span>{rating.toFixed(1)}</span>
                {typeof reviewsCount === "number" && reviewsCount > 0 && (
                  <span className="text-[10px] text-amber-600 font-semibold">
                    ({reviewsCount})
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Element 4: Location / Amenity Line (omitted if missing) */}
          {locationOrAmenity && (
            <p className="line-clamp-1 text-xs text-slate-500 font-medium flex items-center gap-1">
              <span>📍</span>
              <span>{locationOrAmenity}</span>
            </p>
          )}
        </div>
      </div>

      {/* Element 5: Price and CTA pinned to bottom */}
      <div className="border-t border-slate-100 p-4 pt-3 mt-auto bg-slate-50/50 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {hasValidPrice ? (
            <>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Price for dates
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm sm:text-base font-black text-slate-900 truncate">
                  {formattedPrice}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  / night
                </span>
              </div>
              {nights > 1 ? (
                <span className="block text-[11px] font-bold text-emerald-700 mt-0.5">
                  {nights} nights, {totalGuests} guests · Total: {formattedTotalPrice}
                </span>
              ) : (
                <span className="block text-[10px] font-semibold text-slate-500 mt-0.5">
                  1 night, {totalGuests} {totalGuests === 1 ? "guest" : "guests"}
                </span>
              )}
            </>
          ) : (
            <span className="text-xs font-bold text-slate-700">
              Price on request
            </span>
          )}
        </div>

        <Link
          href={targetHref}
          className="inline-flex shrink-0 items-center justify-center rounded-xl px-4 py-2 text-xs font-bold text-white shadow-xs transition-all duration-200 hover:opacity-95 hover:scale-[1.02] active:scale-95"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {hasValidPrice ? "Book Now" : "Enquire"}
        </Link>
      </div>
    </div>
  );
}
