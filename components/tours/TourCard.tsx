/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import { handleImageError } from "@/lib/images";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";

export interface TourCardItem {
  Id?: string;
  id?: string;
  Slug?: string;
  slug?: string;
  Title?: string;
  title?: string;
  Name?: string;
  name?: string;
  Subtitle?: string;
  subtitle?: string;
  City?: string;
  city?: string;
  Country?: string;
  country?: string;
  Category?: string;
  category?: string;
  Duration?: string;
  duration?: string;
  Price?: number | string;
  price?: number | string;
  Currency?: string;
  currency?: string;
  Rating?: number;
  rating?: number;
  ReviewsCount?: number;
  reviewsCount?: number;
  Images?: string[];
  images?: string[];
  ImageUrl?: string;
  imageUrl?: string;
  Image?: string;
  image?: string;
  [key: string]: unknown;
}

interface TourCardProps {
  item: TourCardItem;
  resolvedPrimary?: string;
}

export default function TourCard({
  item,
  resolvedPrimary = "#0284c7",
}: TourCardProps) {
  if (!item) return null;

  const id = item.Id || item.id || item.Slug || item.slug || "";
  const title = (item.Title || item.title || item.Name || item.name || "").trim();
  const city = (item.City || item.city || "").trim();
  const country = (item.Country || item.country || "").trim();
  const category = (item.Category || item.category || "").trim();
  const duration = (item.Duration || item.duration || "").trim();

  const rawRating = item.Rating ?? item.rating;
  const ratingNum = rawRating !== undefined && rawRating !== null ? Number(rawRating) : null;
  const rawReviews = item.ReviewsCount ?? item.reviewsCount;
  const reviewsNum = rawReviews !== undefined && rawReviews !== null ? Number(rawReviews) : null;

  // Element 4: Duration & Location / Rating line
  let metaLine = "";
  if (duration && city) {
    metaLine = `${duration} · ${city}`;
  } else if (duration) {
    metaLine = duration;
  } else if (city && country) {
    metaLine = `${city}, ${country}`;
  } else if (city) {
    metaLine = city;
  }

  if (ratingNum !== null && ratingNum > 0) {
    const ratingStr = reviewsNum ? `★ ${ratingNum} (${reviewsNum})` : `★ ${ratingNum}`;
    metaLine = metaLine ? `${ratingStr} · ${metaLine}` : ratingStr;
  }

  // Element 5: Price & Currency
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
      // If currency is missing, show no symbol
      formattedPrice = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(priceNum);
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

  const targetHref = id ? `/tours/${encodeURIComponent(id)}` : `/tours`;

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div>
        {/* Element 1: Image (4:3 aspect ratio, object-fit: cover) */}
        {rawImage && (
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
            <img
              src={rawImage}
              alt={title || "Tour Activity"}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => handleImageError(e, "TOUR")}
              loading="lazy"
            />
            {/* Element 2: Category Chip */}
            {category && (
              <span
                className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-white shadow-sm backdrop-blur-xs"
                style={{ backgroundColor: `${resolvedPrimary}ee` }}
              >
                {category}
              </span>
            )}
            <WishlistHeartButton
              item={{
                id: String(id),
                type: "tour",
                title: title,
                subtitle: metaLine,
                image: rawImage,
                price: formattedPrice || undefined,
                rating: ratingNum != null ? ratingNum : undefined,
                link: `/tours/${encodeURIComponent(id)}`,
                badge: category || undefined,
                location: city || country || undefined,
              }}
              className="absolute right-3 top-3 z-10"
            />
          </div>
        )}

        {/* Content Section */}
        <div className="p-4 space-y-2">
          {/* If image is missing, show category chip inline */}
          {!rawImage && category && (
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-white mb-1"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {category}
            </span>
          )}

          {/* Element 3: Title clamped to 2 lines */}
          {title && (
            <h3 className="line-clamp-2 text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
              {title}
            </h3>
          )}

          {/* Element 4: Duration · Rating / City (omitted if missing) */}
          {metaLine && (
            <p className="line-clamp-1 text-xs text-slate-500 font-medium">
              {metaLine}
            </p>
          )}
        </div>
      </div>

      {/* Element 5: Price and CTA pinned to bottom */}
      <div className="border-t border-slate-100 p-4 pt-3 mt-auto bg-slate-50/50 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {hasValidPrice ? (
            <>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                From
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm sm:text-base font-black text-slate-900 truncate">
                  {formattedPrice}
                </span>
                <span className="text-[11px] font-semibold text-slate-600">
                  / person
                </span>
              </div>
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
