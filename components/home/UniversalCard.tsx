"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CardVariant } from "./moduleSections.config";
import { handleImageError, getModulePlaceholder, formatRating } from "@/lib/images";
import { buildTourDetailHref } from "@/lib/tourNavigation";
import { buildDetailHref, saveModuleScroll } from "@/lib/navigation";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useLocalization, type CurrencyCode } from "@/components/localization/LocalizationContext";

export interface UniversalItem {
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
  DestinationCity?: string;
  destinationCity?: string;
  OriginCity?: string;
  originCity?: string;
  Category?: string;
  category?: string;
  Theme?: string;
  theme?: string;
  Airline?: string;
  airline?: string;
  TransferType?: string;
  transferType?: string;
  VehicleModel?: string;
  vehicleModel?: string;
  Seats?: number | string;
  seats?: number | string;
  MaxPax?: number | string;
  maxPax?: number | string;
  Luggage?: number | string;
  luggage?: number | string;
  MaxBags?: number | string;
  maxBags?: number | string;
  Ac?: boolean;
  ac?: boolean;
  DistanceKm?: number | string;
  distanceKm?: number | string;
  Distance?: string;
  distance?: string;
  DurationMinutes?: number;
  durationMinutes?: number;
  Duration?: string;
  duration?: string;
  DurationDays?: number | string;
  durationDays?: number | string;
  DurationNights?: number | string;
  durationNights?: number | string;
  Badge?: string;
  badge?: string;
  Inclusions?: string[];
  inclusions?: string[];
  Price?: number | string;
  price?: number | string;
  FinalPrice?: number | string;
  finalPrice?: number | string;
  DiscountPercentage?: number;
  discountPercentage?: number;
  IncludedHotel?: string;
  includedHotel?: string;
  IncludedFlight?: string;
  includedFlight?: string;
  IncludedTransfer?: string;
  includedTransfer?: string;
  IncludedTours?: string[];
  includedTours?: string[];
  Highlights?: string[];
  highlights?: string[];
  MinimumFare?: number | string;
  minimumFare?: number | string;
  minFare?: number | string;
  priceFrom?: number | string;
  BasePrice?: number | string;
  Fees?: number | string;
  Currency?: string;
  currency?: string;
  Rating?: number;
  rating?: number;
  ReviewsCount?: number;
  reviewsCount?: number;
  Images?: string[];
  images?: string[];
  Image?: string;
  image?: string;
  ImageUrl?: string;
  imageUrl?: string;
  HeroImage?: string;
  heroImage?: string;
  AirlineLogo?: string;
  airlineLogo?: string;
  FlightNumber?: string;
  flightNumber?: string;
  DepartureTime?: string;
  departureTime?: string;
  ArrivalTime?: string;
  arrivalTime?: string;
  Stops?: string;
  stops?: string;
  BaggageAllowance?: string;
  baggageAllowance?: string;
  MealIncluded?: string | boolean;
  mealIncluded?: string | boolean;
  CabinClass?: string;
  cabinClass?: string;
  FlagUrl?: string;
  flagUrl?: string;
  SuccessRate?: number | string;
  successRate?: number | string;
  VisaTypes?: Array<{
    Id?: string;
    id?: string;
    Name?: string;
    name?: string;
    ProcessingTime?: string;
    processingTime?: string;
    Fees?: number;
    fees?: number;
    Currency?: string;
    currency?: string;
    Validity?: string;
    validity?: string;
    StayDuration?: string;
    stayDuration?: string;
    EntryType?: string;
    entryType?: string;
  }>;
  visaTypes?: Array<{
    Id?: string;
    id?: string;
    Name?: string;
    name?: string;
    ProcessingTime?: string;
    processingTime?: string;
    Fees?: number;
    fees?: number;
    Currency?: string;
    currency?: string;
    Validity?: string;
    validity?: string;
    StayDuration?: string;
    stayDuration?: string;
    EntryType?: string;
    entryType?: string;
  }>;
  VehicleTypes?: Array<{ ImageUrl?: string; imageUrl?: string }>;
  vehicleTypes?: Array<{ ImageUrl?: string; imageUrl?: string }>;
  Cuisine?: string;
  cuisine?: string;
  PriceLevel?: string;
  priceLevel?: string;
  Address?: string;
  address?: string;
  OpeningHours?: string;
  openingHours?: string;
  Features?: string[];
  features?: string[];
  MenuHighlights?: string[];
  menuHighlights?: string[];
  CruiseLine?: string;
  cruiseLine?: string;
  ShipName?: string;
  shipName?: string;
  DeparturePort?: string;
  departurePort?: string;
  PortsOfCall?: string[];
  portsOfCall?: string[];
  [key: string]: unknown;
}

interface UniversalCardProps {
  item: UniversalItem;
  variant: CardVariant;
  resolvedPrimary?: string;
  activeModule?: string;
}

export default function UniversalCard({
  item,
  variant,
  resolvedPrimary = "#0284c7",
  activeModule = "TOUR",
}: UniversalCardProps) {
  const router = useRouter();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice } = useLocalization();

  if (!item) return null;

  // Extract common fields
  const id: string = String(item.Id || item.id || "");
  const title: string = item.Title || item.title || item.Name || item.name || item.VehicleModel || "";
  const city: string = item.City || item.city || item.DestinationCity || item.Country || "";
  const ratingNum = item.Rating !== undefined && item.Rating !== null ? Number(item.Rating) : item.rating !== undefined && item.rating !== null ? Number(item.rating) : null;
  const ratingFormatted = ratingNum !== null && ratingNum > 0 ? formatRating(ratingNum) : "";
  const reviewsCount = item.ReviewsCount !== undefined && item.ReviewsCount !== null ? Number(item.ReviewsCount) : item.reviewsCount !== undefined && item.reviewsCount !== null ? Number(item.reviewsCount) : null;
  const visaList = (Array.isArray(item.VisaTypes) ? item.VisaTypes : Array.isArray(item.visaTypes) ? item.visaTypes : []) as Array<{ Fees?: number; fees?: number; Name?: string; name?: string; ProcessingTime?: string; processingTime?: string; Validity?: string; validity?: string }>;
  const lowestVisaFee = visaList.length > 0 ? Math.min(...visaList.map((vt) => Number(vt.Fees ?? vt.fees ?? 0)).filter((f) => f > 0)) : 0;
  const priceNum = Number(
    item.FinalPrice ??
      item.finalPrice ??
      item.Price ??
      item.price ??
      item.MinimumFare ??
      item.minimumFare ??
      item.minFare ??
      item.priceFrom ??
      item.BasePrice ??
      item.Fees ??
      (lowestVisaFee > 0 ? lowestVisaFee : 0)
  );
  const currency = (item.Currency || item.currency || "INR") as CurrencyCode;
  const priceFormatted = formatPrice(priceNum, currency);

  // Images
  const rawImage =
    (Array.isArray(item.Images) && item.Images.length > 0 ? item.Images[0] : null) ||
    (Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : null) ||
    (Array.isArray(item.VehicleTypes) && item.VehicleTypes[0]?.ImageUrl ? item.VehicleTypes[0].ImageUrl : null) ||
    (Array.isArray(item.vehicleTypes) && item.vehicleTypes[0]?.imageUrl ? item.vehicleTypes[0].imageUrl : null) ||
    item.Image ||
    item.image ||
    item.ImageUrl ||
    item.imageUrl ||
    item.HeroImage ||
    item.heroImage ||
    item.AirlineLogo ||
    item.airlineLogo ||
    item.FlagUrl ||
    item.flagUrl ||
    getModulePlaceholder(variant);

  // Destination Tile
  if (variant === "destinationTile") {
    const destName = item.name || item.Name || item.title || title;
    const destHref = `/packages?destination=${encodeURIComponent(destName)}`;
    return (
      <Link
        href={destHref}
        className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-100">
          <img
            src={rawImage}
            alt={destName}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => handleImageError(e, "destination")}
            loading="lazy"
          />
        </div>
        <h4 className="mt-2.5 text-xs sm:text-sm font-extrabold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">
          {destName}
        </h4>
        {item.country && (
          <span className="text-[11px] text-slate-400 font-medium line-clamp-1">
            {item.country}
          </span>
        )}
      </Link>
    );
  }

  // Detail link calculation
  let detailHref = "#";
  let unitLabel = "/ person";
  let ctaLabel = "Book Now";

  if (variant === "tour") {
    detailHref = buildTourDetailHref({
      id,
      title,
      city: item.City || item.city,
      category: item.Category || item.category,
    });
    unitLabel = "/ person";
    ctaLabel = "Book Tour";
  } else if (variant === "package") {
    detailHref = buildDetailHref("PACKAGE", id);
    unitLabel = "/ person";
    ctaLabel = "Book Now";
  } else if (variant === "flight") {
    detailHref = `/flights/${id}`;
    unitLabel = "/ passenger";
    ctaLabel = "Select Flight";
  } else if (variant === "transfer" || variant === "route") {
    detailHref = buildDetailHref("TRANSFER", id);
    unitLabel = "/ vehicle";
    ctaLabel = "Book Now";
  } else if (variant === "vehicle") {
    detailHref = `/transfers?vehicle=${encodeURIComponent(title)}`;
    unitLabel = "/ vehicle";
    ctaLabel = "Book Now";
  } else if (variant === "hotel") {
    detailHref = buildDetailHref("HOTEL", id);
    unitLabel = "/ night";
    ctaLabel = "View Hotel";
  } else if (variant === "visa") {
    detailHref = buildDetailHref("VISA", id);
    unitLabel = "/ applicant";
    ctaLabel = "Apply eVisa";
  } else if (variant === "restaurant") {
    detailHref = buildDetailHref("RESTAURANT", id);
    unitLabel = "/ meal";
    ctaLabel = "View Menu & Reserve";
  } else if (variant === "cruise") {
    detailHref = buildDetailHref("CRUISE", id);
    unitLabel = "/ person";
    ctaLabel = "View Sailing";
  }

  const handleCardClick = () => {
    saveModuleScroll(activeModule);
    router.push(detailHref);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
    >
      {/* Card Visual / Media Banner */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={rawImage}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => handleImageError(e, variant)}
          loading="lazy"
        />

        {/* Top-Left Category / Module Badge */}
        {(item.Category || item.category || item.Theme || item.Airline || item.TransferType || item.Badge || item.badge || item.PriceLevel || item.priceLevel || (variant === "cruise" && (item.DurationNights || item.durationNights || item.CruiseLine || item.cruiseLine))) && (
          <span
            className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-md uppercase tracking-wider line-clamp-1 max-w-[70%]"
            style={{ backgroundColor: variant === "restaurant" ? "#059669" : resolvedPrimary }}
          >
            {variant === "restaurant"
              ? String(item.PriceLevel || item.priceLevel || "Pure Veg")
              : variant === "cruise"
              ? (item.DurationNights || item.durationNights)
                ? `${item.DurationNights || item.durationNights}N • ${item.CruiseLine || item.cruiseLine || "Cruise"}`
                : String(item.CruiseLine || item.cruiseLine || item.Badge || item.badge || "Cruise")
              : String(item.Category || item.category || item.Theme || item.Airline || item.TransferType || item.Badge || item.badge)}
          </span>
        )}

        {/* Top-Right Rating Badge */}
        {ratingNum !== null && ratingNum > 0 && (
          <span className="absolute top-2.5 right-2.5 rounded-md bg-white/95 backdrop-blur-sm px-2 py-0.5 text-xs font-black text-amber-600 shadow">
            ★ {ratingFormatted}
          </span>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleItemWishlist({
              id,
              type: (variant === "vehicle" || variant === "route" ? "transfer" : (variant as string) === "destinationTile" ? "destination" : variant) as "destination" | "hotel" | "tour" | "package" | "transfer" | "visa" | "restaurant" | "flight" | "carrental",
              title,
              subtitle: city,
              image: rawImage,
              price: priceFormatted,
              rating: ratingNum ?? undefined,
              link: detailHref,
              location: city,
            });
          }}
          className={`absolute bottom-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
            isWishlisted(id)
              ? "bg-rose-500 text-white"
              : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
          }`}
          title={isWishlisted(id) ? "Remove from Wishlist" : "Add to Wishlist"}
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

      {/* Card Content Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          {/* Subtitle / Location / Flight Route Metadata */}
          <div className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            {variant === "flight" ? (
              <span>
                🛫 {item.OriginCity || "Origin"} → {item.DestinationCity || "Destination"}
              </span>
            ) : variant === "cruise" ? (
              <span>
                ⚓ {item.ShipName || item.shipName || "Cruise Ship"} • {item.DeparturePort || item.departurePort || city}
              </span>
            ) : city ? (
              <>
                <span>📍</span>
                <span className="truncate max-w-[140px]">{city}</span>
                {reviewsCount !== null && reviewsCount > 0 && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-400 font-normal">({reviewsCount} reviews)</span>
                  </>
                )}
              </>
            ) : item.Subtitle ? (
              <span className="truncate">{item.Subtitle}</span>
            ) : null}
          </div>

          {/* 2-line title clamp with min-height */}
          <h4
            className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 min-h-[2.5rem] leading-snug"
            title={title}
          >
            {title}
          </h4>

          {/* Vehicle / Route Specific Details */}
          {(variant === "vehicle" || variant === "transfer" || variant === "route") && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              {(item.Seats || item.seats || item.MaxPax || item.maxPax) ? (
                <span>👥 {item.Seats || item.seats || item.MaxPax || item.maxPax} Seats</span>
              ) : null}
              {(item.Luggage || item.luggage || item.MaxBags || item.maxBags) ? (
                <span>🧳 {item.Luggage || item.luggage || item.MaxBags || item.maxBags} Bags</span>
              ) : null}
              {(item.Ac === true || item.ac === true) ? <span>❄️ AC</span> : null}
              {(item.DistanceKm || item.distanceKm) ? (
                <span>🛣️ {item.DistanceKm || item.distanceKm} km</span>
              ) : item.Distance ? (
                <span>🛣️ {item.Distance}</span>
              ) : null}
              {(item.DurationMinutes || item.durationMinutes) ? (
                <span>
                  ⏱️ {Math.floor(Number(item.DurationMinutes || item.durationMinutes) / 60)}h{" "}
                  {Number(item.DurationMinutes || item.durationMinutes) % 60}m
                </span>
              ) : item.Duration ? (
                <span>⏱️ {item.Duration}</span>
              ) : null}
            </div>
          )}

          {/* Package Specific Duration & Inclusions */}
          {variant === "package" && (
            <div className="mt-1 space-y-1.5">
              {(item.DurationDays && item.DurationNights) ? (
                <div className="text-xs text-slate-500 font-medium">
                  🗓️ {item.DurationDays}D / {item.DurationNights}N
                </div>
              ) : (item.Duration || item.duration) ? (
                <div className="text-xs text-slate-500 font-medium">
                  🗓️ {String(item.Duration || item.duration)}
                </div>
              ) : null}

              {Boolean(item.IncludedHotel || item.includedHotel) && (
                <div className="text-[11px] text-slate-500 font-medium truncate">
                  🏨 {String(item.IncludedHotel || item.includedHotel)}
                </div>
              )}

              {Array.isArray(item.Inclusions || item.inclusions || item.IncludedTours || item.includedTours || item.Highlights || item.highlights) &&
                (item.Inclusions || item.inclusions || item.IncludedTours || item.includedTours || item.Highlights || item.highlights)!.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {(item.Inclusions || item.inclusions || item.IncludedTours || item.includedTours || item.Highlights || item.highlights)!.slice(0, 2).map((inc, i) => (
                    <span key={i} className="rounded-md bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 border border-slate-100">
                      ✓ {String(inc)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tour Specific Duration */}
          {variant === "tour" && (item.Duration || item.duration) && (
            <div className="mt-1 text-xs text-slate-500 font-medium">
              ⏱️ {String(item.Duration || item.duration)}
            </div>
          )}

          {/* Flight Route Details */}
          {variant === "flight" && (
            <div className="mt-2 space-y-1.5 text-xs text-slate-600">
              {(item.FlightNumber || item.flightNumber) ? (
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                  <span>✈️ {String(item.FlightNumber || item.flightNumber)}</span>
                  <span>•</span>
                  <span>{String(item.Stops || item.stops || "Non-Stop")}</span>
                </div>
              ) : null}
              {(item.DepartureTime || item.departureTime || item.Duration || item.duration) ? (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  {Boolean(item.DepartureTime || item.departureTime) && (
                    <span>{String(item.DepartureTime || item.departureTime)}</span>
                  )}
                  {Boolean(item.Duration || item.duration) && (
                    <span className="text-slate-400 font-normal">({String(item.Duration || item.duration)})</span>
                  )}
                  {Boolean(item.ArrivalTime || item.arrivalTime) && (
                    <span>→ {String(item.ArrivalTime || item.arrivalTime)}</span>
                  )}
                </div>
              ) : null}
              {(item.BaggageAllowance || item.baggageAllowance) ? (
                <div className="text-[11px] text-slate-500 truncate">
                  🧳 {String(item.BaggageAllowance || item.baggageAllowance)}
                </div>
              ) : null}
            </div>
          )}

          {/* Visa Specific Details */}
          {variant === "visa" && (
            <div className="mt-2 space-y-1 text-xs text-slate-600">
              {visaList.length > 0 && (
                <div className="text-[11px] font-bold text-slate-700 truncate">
                  🛂 {visaList[0].Name || visaList[0].name}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                {(visaList[0]?.ProcessingTime || visaList[0]?.processingTime) && (
                  <span>⏱️ {visaList[0].ProcessingTime || visaList[0].processingTime}</span>
                )}
                {(visaList[0]?.Validity || visaList[0]?.validity) && (
                  <span>📅 {visaList[0].Validity || visaList[0].validity}</span>
                )}
                {(item.SuccessRate || item.successRate) && (
                  <span className="font-semibold text-emerald-600">🛡️ {String(item.SuccessRate || item.successRate)}% Approval</span>
                )}
              </div>
            </div>
          )}

          {/* Restaurant Specific Details */}
          {variant === "restaurant" && (
            <div className="mt-2 space-y-1 text-xs text-slate-600">
              {(item.Cuisine || item.cuisine) && (
                <div className="text-[11px] font-bold text-emerald-700 truncate flex items-center gap-1">
                  <span>🥗</span>
                  <span className="truncate">{String(item.Cuisine || item.cuisine)}</span>
                </div>
              )}
              {(item.OpeningHours || item.openingHours) && (
                <div className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                  <span>🕒</span>
                  <span className="truncate">{String(item.OpeningHours || item.openingHours)}</span>
                </div>
              )}
              {Array.isArray(item.Features || item.features) && (item.Features || item.features)!.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {(item.Features || item.features)!.slice(0, 2).map((feat, i) => (
                    <span key={i} className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-100">
                      🌱 {String(feat)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Cruise Specific Details */}
          {variant === "cruise" && (
            <div className="mt-2 space-y-1.5 text-xs text-slate-600">
              {(item.DurationNights || item.durationNights) ? (
                <div className="text-xs font-semibold text-slate-700">
                  🗓️ {item.DurationDays || item.durationDays ? `${item.DurationDays || item.durationDays}D / ` : ""}{item.DurationNights || item.durationNights} Nights Sailing
                </div>
              ) : null}
              {Array.isArray(item.PortsOfCall || item.portsOfCall) && (item.PortsOfCall || item.portsOfCall)!.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {(item.PortsOfCall || item.portsOfCall)!.slice(0, 3).map((port, i) => (
                    <span key={i} className="rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold text-sky-800 border border-sky-100">
                      ⚓ {String(port)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Pinned Bottom: Price & Call to Action */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-semibold text-slate-400 block leading-tight">
              {variant === "restaurant" ? "Pricing" : "From"}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-black text-slate-900">
                {priceNum > 0
                  ? priceFormatted
                  : String(item.PriceLevel || item.priceLevel || "Moderate")}
              </span>
              {priceNum > 0 && (
                <span className="text-[10px] text-slate-500 font-medium">
                  {unitLabel}
                </span>
              )}
            </div>
          </div>

          <Link
            href={detailHref}
            onClick={(e) => {
              e.stopPropagation();
              saveModuleScroll(activeModule);
            }}
            className="rounded-xl px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            style={{ backgroundColor: resolvedPrimary }}
          >
            {ctaLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
