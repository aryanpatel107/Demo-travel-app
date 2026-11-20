"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { useAppConfig } from "@/components/RemoteConfigProvider";

export interface HotelFacetsData {
  stars?: Array<{ value: string; label: string; count: number }>;
  propertyTypes?: Array<{ value: string; label: string; count: number }>;
  bookingPolicy?: Array<{ value: string; label: string; count: number }>;
  mealPlans?: Array<{ value: string; label: string; count: number }>;
  amenities?: Array<{ value: string; label: string; count: number }>;
  guestRatings?: Array<{ value: string; label: string; count: number }>;
  priceRange?: { min: number; max: number; currency: string };
}

interface HotelFilterColumnProps {
  facets?: HotelFacetsData;
  totalHotels?: number;
  onCloseMobile?: () => void;
}

export default function HotelFilterColumn({
  facets,
  totalHotels,
  onCloseMobile,
}: HotelFilterColumnProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = primaryColor || branding?.primaryColor || "#0284c7";
  const { currency, formatPrice, convertPrice } = useLocalization();

  // Search by landmark local state (debounced)
  const currentLandmark = searchParams?.get("landmark") || "";
  const [landmarkInput, setLandmarkInput] = useState(currentLandmark);
  const [showAllAmenities, setShowAllAmenities] = useState(false);

  useEffect(() => {
    setLandmarkInput(currentLandmark);
  }, [currentLandmark]);

  // Handle URL param update
  const updateQueryParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (value && value.trim().length > 0) {
      params.set(key, value.trim());
    } else {
      params.delete(key);
    }
    // Reset to page 1 whenever filters change
    params.delete("page");

    startTransition(() => {
      router.replace(`?${params.toString()}`, { scroll: false });
    });
  };

  // Multi-select toggle helper (comma-separated, no brackets)
  const toggleMultiParam = (key: string, val: string) => {
    const currentStr = searchParams?.get(key) || "";
    const items = currentStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const exists = items.includes(val);
    let nextItems: string[];
    if (exists) {
      nextItems = items.filter((item) => item !== val);
    } else {
      nextItems = [...items, val];
    }

    updateQueryParam(key, nextItems.length > 0 ? nextItems.join(",") : null);
  };

  // Landmark debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (landmarkInput !== currentLandmark) {
        updateQueryParam("landmark", landmarkInput.trim() || null);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [landmarkInput]);

  // Current selections
  const selectedStars = (searchParams?.get("stars") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const selectedTypes = (
    searchParams?.get("types") ||
    searchParams?.get("category") ||
    ""
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const selectedPolicy = searchParams?.get("refundable") || "";
  const selectedMeal = searchParams?.get("meal") || "";
  const selectedAmenities = (searchParams?.get("amenities") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const selectedRating =
    searchParams?.get("minRating") || searchParams?.get("guestRating") || "";

  // Active filters count
  let activeCount = 0;
  if (selectedStars.length > 0) activeCount += selectedStars.length;
  if (selectedTypes.length > 0) activeCount += selectedTypes.length;
  if (selectedPolicy) activeCount += 1;
  if (selectedMeal) activeCount += 1;
  if (selectedAmenities.length > 0) activeCount += selectedAmenities.length;
  if (selectedRating) activeCount += 1;
  if (currentLandmark) activeCount += 1;

  // Clear all filters
  const handleClearAll = () => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    const preserveKeys = [
      "destination",
      "destinationId",
      "destType",
      "checkIn",
      "checkOut",
      "adults",
      "children",
      "rooms",
      "nationality",
      "module",
    ];
    for (const key of Array.from(params.keys())) {
      if (!preserveKeys.includes(key)) {
        params.delete(key);
      }
    }
    startTransition(() => {
      router.replace(`?${params.toString()}`, { scroll: false });
    });
    if (onCloseMobile) onCloseMobile();
  };

  const amenitiesList = facets?.amenities || [];
  const visibleAmenities = showAllAmenities
    ? amenitiesList
    : amenitiesList.slice(0, 8);

  return (
    <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-xs p-4 sm:p-5 space-y-6">
      {/* 1. Header with Clear All */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-slate-900">Filters</h2>
          {activeCount > 0 && (
            <span
              className="px-2 py-0.5 rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {activeCount}
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* 2. Visual Map Card */}
      <div className="relative rounded-xl overflow-hidden border border-neutral-200 bg-sky-50/60 p-4 text-center group shadow-xs">
        {/* Stylized background map grid illustration */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#0284c7_1px,transparent_1px)] [background-size:12px_12px]" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2 shadow-xs group-hover:scale-110 transition-transform">
            <svg
              className="w-5 h-5"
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
          </div>
          <button
            type="button"
            onClick={() => {
              alert(
                `Map preview: ${totalHotels ?? 0} hotels located in this destination with valid coordinates.`
              );
            }}
            className="w-full py-2 px-3 rounded-lg text-xs font-bold text-white shadow-xs transition-all hover:opacity-95 active:scale-95 flex items-center justify-center gap-1.5"
            style={{ backgroundColor: resolvedPrimary }}
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
              />
            </svg>
            <span>Show on map</span>
          </button>
        </div>
      </div>

      {/* 3. Search by Landmark */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-landmark-input"
          className="text-xs font-bold uppercase tracking-wider text-neutral-500"
        >
          Search by landmark
        </label>
        <div className="relative">
          <input
            id="filter-landmark-input"
            type="text"
            value={landmarkInput}
            onChange={(e) => setLandmarkInput(e.target.value)}
            placeholder="e.g. Marina, Downtown, Airport"
            className="w-full h-9 pl-8 pr-3 text-xs rounded-lg border border-neutral-200 bg-neutral-50/70 text-slate-800 placeholder-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
          <svg
            className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
          </svg>
          {landmarkInput && (
            <button
              type="button"
              onClick={() => setLandmarkInput("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 4. Star Rating */}
      {facets?.stars && facets.stars.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-neutral-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Star Rating
          </h3>
          <div className="space-y-1.5">
            {facets.stars.map((star) => {
              const isChecked = selectedStars.includes(star.value);
              const numStars = parseInt(star.value, 10);
              return (
                <label
                  key={star.value}
                  className="flex items-center justify-between text-xs cursor-pointer group py-0.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleMultiParam("stars", star.value)}
                      className="w-4 h-4 rounded text-blue-600 border-neutral-300 focus:ring-blue-500"
                    />
                    <div className="flex items-center text-amber-500 text-[13px]">
                      {Array.from({ length: numStars }).map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                      <span className="text-neutral-600 font-medium ml-1.5 text-xs">
                        {star.value} Star
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-neutral-400 group-hover:text-neutral-600">
                    {star.count}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Booking Policy */}
      {facets?.bookingPolicy && facets.bookingPolicy.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-neutral-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Booking Policy
          </h3>
          <div className="space-y-1.5">
            {facets.bookingPolicy.map((pol) => {
              const isChecked = selectedPolicy === pol.value;
              return (
                <label
                  key={pol.value}
                  className="flex items-center justify-between text-xs cursor-pointer group py-0.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        updateQueryParam(
                          "refundable",
                          isChecked ? null : pol.value
                        )
                      }
                      className="w-4 h-4 rounded text-blue-600 border-neutral-300 focus:ring-blue-500"
                    />
                    <span
                      className={`font-medium ${
                        isChecked ? "text-slate-900 font-semibold" : "text-neutral-700"
                      }`}
                    >
                      {pol.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-neutral-400 group-hover:text-neutral-600">
                    {pol.count}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Meal Plan */}
      {facets?.mealPlans && facets.mealPlans.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-neutral-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Meal Plan
          </h3>
          <div className="space-y-1.5">
            {facets.mealPlans.map((meal) => {
              const isChecked = selectedMeal === meal.value;
              return (
                <label
                  key={meal.value}
                  className="flex items-center justify-between text-xs cursor-pointer group py-0.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        updateQueryParam("meal", isChecked ? null : meal.value)
                      }
                      className="w-4 h-4 rounded text-blue-600 border-neutral-300 focus:ring-blue-500"
                    />
                    <span
                      className={`font-medium ${
                        isChecked ? "text-slate-900 font-semibold" : "text-neutral-700"
                      }`}
                    >
                      {meal.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-neutral-400 group-hover:text-neutral-600">
                    {meal.count}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. Property Category */}
      {facets?.propertyTypes && facets.propertyTypes.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-neutral-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Property Category
          </h3>
          <div className="space-y-1.5">
            {facets.propertyTypes.map((type) => {
              const isChecked = selectedTypes.includes(type.value);
              return (
                <label
                  key={type.value}
                  className="flex items-center justify-between text-xs cursor-pointer group py-0.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleMultiParam("types", type.value)}
                      className="w-4 h-4 rounded text-blue-600 border-neutral-300 focus:ring-blue-500"
                    />
                    <span
                      className={`font-medium ${
                        isChecked ? "text-slate-900 font-semibold" : "text-neutral-700"
                      }`}
                    >
                      {type.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-neutral-400 group-hover:text-neutral-600">
                    {type.count}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. Amenities */}
      {amenitiesList.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-neutral-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Amenities
          </h3>
          <div className="space-y-1.5">
            {visibleAmenities.map((amenity) => {
              const isChecked = selectedAmenities.includes(amenity.value);
              return (
                <label
                  key={amenity.value}
                  className="flex items-center justify-between text-xs cursor-pointer group py-0.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        toggleMultiParam("amenities", amenity.value)
                      }
                      className="w-4 h-4 rounded text-blue-600 border-neutral-300 focus:ring-blue-500"
                    />
                    <span
                      className={`font-medium ${
                        isChecked ? "text-slate-900 font-semibold" : "text-neutral-700"
                      }`}
                    >
                      {amenity.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-neutral-400 group-hover:text-neutral-600">
                    {amenity.count}
                  </span>
                </label>
              );
            })}
            {amenitiesList.length > 8 && (
              <button
                type="button"
                onClick={() => setShowAllAmenities((prev) => !prev)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 pt-1 cursor-pointer"
              >
                {showAllAmenities
                  ? "Show Less"
                  : `Show More (${amenitiesList.length - 8})`}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 9. Guest Rating */}
      {facets?.guestRatings && facets.guestRatings.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-neutral-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Guest Rating
          </h3>
          <div className="space-y-1.5">
            {facets.guestRatings.map((rating) => {
              const isChecked = selectedRating === rating.value;
              return (
                <label
                  key={rating.value}
                  className="flex items-center justify-between text-xs cursor-pointer group py-0.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="guestRatingFilter"
                      checked={isChecked}
                      onChange={() =>
                        updateQueryParam(
                          "minRating",
                          isChecked ? null : rating.value
                        )
                      }
                      className="w-4 h-4 text-blue-600 border-neutral-300 focus:ring-blue-500"
                    />
                    <span
                      className={`font-medium ${
                        isChecked ? "text-slate-900 font-semibold" : "text-neutral-700"
                      }`}
                    >
                      {rating.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-neutral-400 group-hover:text-neutral-600">
                    {rating.count}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
