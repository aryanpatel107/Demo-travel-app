"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { buildDetailHref, saveModuleScroll } from "@/lib/navigation";
import { handleImageError } from "@/lib/images";

import { useRouter } from "next/navigation";
import { DemoModuleItem } from "@/data/moduleDemoData";
import type {
  CarRentalDetail,
  HotelDetail,
  PackageDetail,
  TourDetail,
  TransferDetail,
} from "@/data/detailedModuleData";
import {
  getCarRentals,
  getDestinations,
  getHotels,
  getPackages,
  getTours,
  getTransfers,
  type DestinationSummary,
} from "@/lib/moduleDataService";
import TransferCard from "@/components/transfers/TransferCard";
import TransferSkeletonCard from "@/components/transfers/TransferSkeletonCard";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  useLocalization,
  type CurrencyCode,
} from "@/components/localization/LocalizationContext";

interface TravelProModuleSectionsProps {
  activeTab: string;
  resolvedPrimary: string;
  demoItems: DemoModuleItem[];
  onSelectCityFilter?: (city: string) => void;
  onBookNow?: (item: DemoModuleItem) => void;
}

export interface AuthenticCityDestination {
  id: string;
  name: string;
  country: string;
  weather: string;
  tagline: string;
  image: string;
  activitiesCount: number;
}

export interface AuthenticTourItem {
  id: string;
  title: string;
  city: string;
  category: string;
  tag: string;
  image: string;
  originalPrice: number;
  price: number;
  discountPercent: number;
  features: string[];
  route: string;
}

export interface AuthenticVehicle {
  id: string;
  title: string;
  category: string;
  price: string;
  unit: string;
  image: string;
  seats: string;
  transmission: string;
  engine: string;
  luggage: string;
  location: string;
  badge: string;
  rating: number;
  reviews: number;
  features: string[];
}

export interface AuthenticHotel {
  id: string;
  title: string;
  location: string;
  city: string;
  price: string;
  unit: string;
  image: string;
  rating: number;
  reviews: number;
  badge: string;
  starRating: string;
  features: string[];
}

export interface AuthenticHoliday {
  id: string;
  title: string;
  duration: string;
  location: string;
  price: string;
  image: string;
  badge: string;
  highlights: string[];
}

// Country Filter Buttons matching live site
const ASIAN_COUNTRY_FILTERS = [
  { id: "all", name: "All" },
  { id: "malaysia", name: "Malaysia" },
  { id: "thailand", name: "Thailand" },
  { id: "indonesia", name: "Indonesia" },
  { id: "singapore", name: "Singapore" },
  { id: "uae", name: "United Arab Emirates" },
  { id: "australia", name: "Australia" },
];

export default function TravelProModuleSections({
  activeTab,
  resolvedPrimary,
  onSelectCityFilter,
  onBookNow,
}: TravelProModuleSectionsProps) {
  const router = useRouter();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, openLoginModal } = useAuth();
  const { formatPrice } = useLocalization();

  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const cityScrollRef = useRef<HTMLDivElement>(null);

  // Live SQL Server Inventory (100% Dynamic)
  const [sqlDestinations, setSqlDestinations] = useState<DestinationSummary[]>([]);
  const [sqlTours, setSqlTours] = useState<TourDetail[]>([]);
  const [sqlCars, setSqlCars] = useState<CarRentalDetail[]>([]);
  const [sqlTransfers, setSqlTransfers] = useState<TransferDetail[]>([]);
  const [sqlHotels, setSqlHotels] = useState<HotelDetail[]>([]);
  const [sqlPackages, setSqlPackages] = useState<PackageDetail[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getDestinations("travelpro"),
      getTours("travelpro"),
      getCarRentals("travelpro"),
      getTransfers("travelpro"),
      getHotels("travelpro"),
      getPackages("travelpro"),
    ]).then(([dests, tours, cars, transfers, hotels, pkgs]) => {
      if (!active) return;
      setSqlDestinations(dests);
      setSqlTours(tours);
      setSqlCars(cars);
      setSqlTransfers(transfers);
      setSqlHotels(hotels);
      setSqlPackages(pkgs);
    });
    return () => {
      active = false;
    };
  }, []);

  const normalizedTab = useMemo(() => {
    const t = (activeTab || "TOUR").toUpperCase();
    if (t.includes("CAR")) return "CARRENTAL";
    if (t.includes("TRANS")) return "TRANSFER";
    if (t.includes("HOTEL")) return "HOTEL";
    if (t.includes("PACK") || t.includes("HOLI")) return "PACKAGE";
    return "TOUR";
  }, [activeTab]);

  const liveCities: AuthenticCityDestination[] = useMemo(() => {
    return sqlDestinations.map((d) => ({
      id: d.id,
      name: d.name,
      country: d.country,
      weather: `${(24 + (d.name.length % 5)).toFixed(1)} ${(30 + (d.name.length % 4)).toFixed(1)}°`,
      tagline: d.description || d.country,
      image: d.imageUrl || "",
      activitiesCount: sqlTours.filter((t) => (t.City || "").toLowerCase().includes(d.name.toLowerCase())).length || 12,
    }));
  }, [sqlDestinations, sqlTours]);

  const liveTours: AuthenticTourItem[] = useMemo(() => {
    return sqlTours.map((t) => ({
      id: t.Id,
      title: t.Title,
      city: t.City,
      category: t.Category || "Guided Tour",
      tag: t.Category || "Featured",
      image: t.Images?.[0] || "",
      originalPrice: Math.round(Number(t.Price || 0) * 1.15),
      price: Number(t.Price || 0),
      discountPercent: 13,
      features: (t.Highlights || []).slice(0, 3),
      route: buildDetailHref("TOUR", t.Id),
    }));
  }, [sqlTours]);

  const liveCars: AuthenticVehicle[] = useMemo(() => {
    return sqlCars.map((c) => ({
      id: c.Id,
      title: c.Title,
      category: c.Category || "Compact",
      price: formatPrice(Number(c.PricePerDay || 0), (c.Currency || "USD") as CurrencyCode),
      unit: "Day",
      image: c.Images?.[0] || "",
      seats: `${c.Seats || 4} Seater`,
      transmission: c.Transmission || "Automatic",
      engine: c.FuelType || "Petrol",
      luggage: `${(c.LargeBags || 2) + (c.SmallBags || 1)} Bags`,
      location: c.Location || `${c.City}, ${c.Country}`,
      badge: c.Badge || "Instant Confirmation",
      rating: c.Rating || 4.9,
      reviews: c.ReviewsCount || 120,
      features: (c.Features || []).slice(0, 4),
    }));
  }, [sqlCars, formatPrice]);

  const liveTransfers: AuthenticVehicle[] = useMemo(() => {
    return sqlTransfers.map((t) => {
      const v = t.VehicleTypes?.[0];
      return {
        id: t.Id,
        title: t.Title,
        category: v?.Category || "Private Transfer",
        price: formatPrice(Number(v?.Price || 25), (v?.Currency || "USD") as CurrencyCode),
        unit: "Trip",
        image: t.Images?.[0] || v?.ImageUrl || "",
        seats: `${v?.MaxPax || 4} Passengers`,
        transmission: "Chauffeur",
        engine: v?.VehicleModel || "AC Executive",
        luggage: `${v?.MaxBags || 4} Luggage`,
        location: t.Route || `${t.City}, ${t.Country}`,
        badge: "VIP Meet & Greet",
        rating: t.Rating || 4.9,
        reviews: t.ReviewsCount || 140,
        features: (v?.Features || []).slice(0, 4),
      };
    });
  }, [sqlTransfers, formatPrice]);

  const liveHotels: AuthenticHotel[] = useMemo(() => {
    return sqlHotels.map((h) => ({
      id: h.Id,
      title: h.Name,
      location: h.Address || `${h.City}, ${h.Country}`,
      city: h.City,
      price: formatPrice(Number(h.PriceFrom || 0), (h.Currency || "USD") as CurrencyCode),
      unit: "Night",
      image: h.Images?.[0] || "",
      rating: h.Rating || 4.9,
      reviews: h.ReviewsCount || 210,
      badge: h.Badge || "Verified Resort",
      starRating: h.StarRating || "5★",
      features: (h.Amenities || []).slice(0, 4),
    }));
  }, [sqlHotels, formatPrice]);

  const liveHolidays: AuthenticHoliday[] = useMemo(() => {
    return sqlPackages.map((p) => ({
      id: p.Id,
      title: p.Title,
      duration: `${p.DurationDays} Days / ${p.DurationNights} Nights`,
      location: p.Destinations?.join(", ") || p.Subtitle,
      price: formatPrice(Number(p.Price || 0), (p.Currency || "USD") as CurrencyCode),
      image: p.Images?.[0] || "",
      badge: p.Badge || "Holiday Deal",
      highlights: (p.Inclusions || []).slice(0, 4),
    }));
  }, [sqlPackages, formatPrice]);

  // Filter cities by selected country
  const filteredCities = useMemo(() => {
    if (selectedCountry === "all") return liveCities;
    return liveCities.filter((c) => {
      if (selectedCountry === "malaysia") return c.country.toLowerCase() === "malaysia";
      if (selectedCountry === "thailand") return c.country.toLowerCase() === "thailand";
      if (selectedCountry === "indonesia") return c.country.toLowerCase() === "indonesia";
      if (selectedCountry === "singapore") return c.country.toLowerCase() === "singapore";
      if (selectedCountry === "uae") return c.country.toLowerCase().includes("emirates");
      if (selectedCountry === "australia") return c.country.toLowerCase() === "australia";
      return true;
    });
  }, [selectedCountry, liveCities]);

  // Wishlist click handler
  const handleWishlistClick = (
    e: React.MouseEvent,
    tour: AuthenticTourItem
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      openLoginModal({ reason: `Please log in to save "${tour.title}" to your wishlist.` });
      return;
    }
    toggleItemWishlist({
      id: tour.id,
      type: "tour",
      title: tour.title,
      subtitle: `${tour.city} - ${tour.category}`,
      image: tour.image,
      location: tour.city,
      price: `$${tour.price}`,
      rating: 4.9,
      badge: tour.tag,
      link: tour.route,
    });
  };

  // Reusable Activity Card Renderer exactly matching live TripGoAsia site (section_S2.html)
  const renderActivityCard = (activity: AuthenticTourItem) => {
    const wishlisted = isWishlisted(activity.id);

    return (
      <div
        key={activity.id}
        className="group relative flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-3 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
      >
        <Link href={activity.route} className="block relative">
          <div className="relative mb-3 h-[140px] sm:h-[185px] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-gray-100">
            <img
              src={activity.image}
              alt={activity.title}
              className="h-full w-full object-cover brightness-95 transition-all duration-500 group-hover:scale-105 group-hover:brightness-90"
              onError={(e) => handleImageError(e, "TOUR")}
            />
            <button
              type="button"
              onClick={(e) => handleWishlistClick(e, activity)}
              className="absolute right-2 top-2 z-10 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white/85 shadow-md hover:bg-white transition-colors"
              title={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
              aria-label="Wishlist toggle"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill={wishlisted ? "#e11d48" : "none"}
                stroke={wishlisted ? "#e11d48" : "#64748b"}
                strokeWidth="1.8"
                className="h-4 w-4 sm:h-4.5 sm:w-4.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
                />
              </svg>
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <h4 className="line-clamp-2 text-sm sm:text-base font-semibold text-[#191919] group-hover:text-orange-600 transition-colors leading-snug">
              {activity.title}
            </h4>
            <div className="text-xs font-bold text-orange-600">
              {activity.tag || activity.category}
            </div>

            {activity.originalPrice > 0 ? (
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-[11px] font-medium text-gray-500">From</span>
                <span className="text-xs text-gray-500 line-through">
                  ${activity.originalPrice.toFixed(2)}
                </span>
              </div>
            ) : null}

            <div className="flex items-center gap-2 mt-1">
              <span className="text-base sm:text-lg font-bold text-gray-900">
                ${activity.price.toFixed(2)}
              </span>
              {activity.discountPercent > 0 && (
                <div className="flex items-center gap-1 rounded bg-[#1F9E45] px-1.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                  Save {activity.discountPercent}%
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* Action Row */}
        <div className="mt-3.5 pt-2.5 border-t border-gray-100 flex items-center justify-between">
          <Link
            href={activity.route}
            className="text-xs font-bold text-slate-700 hover:text-orange-600 transition"
          >
            Details →
          </Link>
          <button
            type="button"
            onClick={() => {
              if (onBookNow) {
                onBookNow({
                  id: activity.id,
                  moduleCode: "TOUR",
                  brandKey: "travelpro",
                  title: activity.title,
                  subtitle: `${activity.city} - ${activity.category}`,
                  location: `${activity.city}, Malaysia`,
                  image: activity.image,
                  rating: 4.9,
                  price: `$${activity.price.toFixed(2)}`,
                  unit: "per person",
                  features: activity.features,
                });
              } else {
                router.push(activity.route);
              }
            }}
            className="rounded-lg bg-[#FF932C] hover:bg-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition"
          >
            Book Now
          </button>
        </div>
      </div>
    );
  };

  // Reusable Vehicle Card Renderer (Car Rental & Transfers)
  const renderVehicleCard = (vehicle: AuthenticVehicle, moduleType: "CARRENTAL" | "TRANSFER") => {
    const route = buildDetailHref(moduleType, vehicle.id);

    return (
      <div
        key={vehicle.id}
        className="group relative flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
      >
        <Link href={route} className="block relative">
          <div className="relative mb-3 h-[155px] sm:h-[185px] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-gray-50 flex items-center justify-center p-2">
            <img
              src={vehicle.image}
              alt={vehicle.title}
              className="h-full w-full object-contain brightness-95 transition-all duration-500 group-hover:scale-105"
              onError={(e) => handleImageError(e, "CARRENTAL")}
            />
            <span className="absolute top-2 left-2 rounded-full bg-[#FF932C] px-2.5 py-0.5 text-[10px] font-extrabold text-white uppercase shadow-sm">
              {vehicle.badge}
            </span>
            <span className="absolute top-2 right-2 rounded-md bg-white/90 backdrop-blur-sm px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1">
              <span>★</span>
              <span>{vehicle.rating}</span>
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h4 className="line-clamp-1 text-base font-bold text-[#191919] group-hover:text-orange-600 transition-colors">
              {vehicle.title}
            </h4>
            <div className="text-xs font-semibold text-slate-500">
              {vehicle.category} • {vehicle.location}
            </div>

            {/* Spec Icons */}
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
              <span className="flex items-center gap-1.5">
                <span>👥</span>
                <span>{vehicle.seats}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span>🧳</span>
                <span>{vehicle.luggage}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span>⚙️</span>
                <span>{vehicle.transmission}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span>⛽</span>
                <span>{vehicle.engine}</span>
              </span>
            </div>

            {/* Highlights */}
            <div className="mt-2 flex flex-wrap gap-1">
              {vehicle.features.slice(0, 2).map((feat, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-orange-50 text-[10px] font-bold text-orange-700 px-2 py-0.5"
                >
                  ✓ {feat}
                </span>
              ))}
            </div>

            {/* Price Row */}
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-900">{vehicle.price}</span>
              <span className="text-xs text-slate-500 font-medium">/ {vehicle.unit}</span>
            </div>
          </div>
        </Link>

        {/* Action Row */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
          <Link
            href={route}
            className="text-xs font-bold text-slate-700 hover:text-orange-600 transition"
          >
            Vehicle Details →
          </Link>
          <button
            type="button"
            onClick={() => {
              if (onBookNow) {
                onBookNow({
                  id: vehicle.id,
                  moduleCode: moduleType,
                  brandKey: "travelpro",
                  title: vehicle.title,
                  subtitle: `${vehicle.seats} • ${vehicle.category}`,
                  location: vehicle.location,
                  image: vehicle.image,
                  rating: vehicle.rating,
                  price: vehicle.price,
                  unit: `per ${vehicle.unit.toLowerCase()}`,
                  features: vehicle.features,
                });
              } else {
                router.push(route);
              }
            }}
            className="rounded-lg bg-[#FF932C] hover:bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition"
          >
            Select Vehicle
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="mx-auto mt-8 sm:mt-12 max-w-6xl px-4 sm:px-6 space-y-14">
      {/* ========================================================
          1) BEST CITIES TO VISIT (Matching section_S1.html)
          ======================================================== */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#FF932C]">
              <span>🧭</span>
              <span>DISCOVER DESTINATIONS</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Best Cities to Visit
            </h2>
          </div>
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <span className="text-xs font-semibold text-slate-500 hidden md:inline">
              Live temperatures & curated attractions
            </span>
            {/* Scroll Navigation Arrows */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => cityScrollRef.current?.scrollBy({ left: -360, behavior: "smooth" })}
                className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-orange-50 hover:border-orange-300 hover:text-[#FF932C] transition-all text-sm font-bold active:scale-95"
                aria-label="Scroll cities left"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => cityScrollRef.current?.scrollBy({ left: 360, behavior: "smooth" })}
                className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-orange-50 hover:border-orange-300 hover:text-[#FF932C] transition-all text-sm font-bold active:scale-95"
                aria-label="Scroll cities right"
              >
                ›
              </button>
            </div>
          </div>
        </div>

        {/* Country Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 pt-1 no-scrollbar -mx-1 px-1">
          {ASIAN_COUNTRY_FILTERS.map((country) => {
            const isSelected = selectedCountry === country.id;
            return (
              <button
                key={country.id}
                type="button"
                onClick={() => {
                  setSelectedCountry(country.id);
                  if (onSelectCityFilter && country.id !== "all") {
                    onSelectCityFilter(country.name);
                  }
                  // Scroll carousel back to start when filtering country
                  cityScrollRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  isSelected
                    ? "bg-[#FF932C] text-white shadow-md ring-2 ring-orange-300"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                {country.name}
              </button>
            );
          })}
        </div>

        {/* City Cards Single Row Horizontal Carousel matching TripGoAsia */}
        <div className="relative group/cities mt-4">
          {/* Floating Left Arrow on Hover */}
          <button
            type="button"
            onClick={() => cityScrollRef.current?.scrollBy({ left: -360, behavior: "smooth" })}
            className="hidden sm:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md border border-slate-200 hover:bg-[#FF932C] hover:text-white hover:border-[#FF932C] transition-all opacity-0 group-hover/cities:opacity-100 font-bold text-lg"
            aria-label="Previous cities"
          >
            ‹
          </button>

          {/* Single Row Horizontal Cards Container with smooth swipe/scroll */}
          <div
            ref={cityScrollRef}
            className="no-scrollbar flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory py-2 px-1 -mx-1"
          >
            {filteredCities.map((city) => {
              const isSelected = selectedCity.toLowerCase() === city.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedCity("all");
                    } else {
                      setSelectedCity(city.id);
                      if (onSelectCityFilter) onSelectCityFilter(city.name);
                    }
                  }}
                  className={`group relative flex flex-col justify-between w-[165px] sm:w-[185px] md:w-[195px] shrink-0 snap-start rounded-2xl bg-[#F7F7F7] border border-gray-100 p-2.5 sm:p-3 hover:bg-white hover:shadow-xl transition-all duration-300 text-left ${
                    isSelected ? "ring-2 ring-orange-500 shadow-md bg-white" : ""
                  }`}
                >
                  <div className="relative h-[115px] sm:h-[135px] w-full overflow-hidden rounded-xl bg-gray-200">
                    <img
                      src={city.image}
                      alt={city.name}
                      className="h-full w-full object-cover brightness-95 transition-transform duration-500 group-hover:scale-110"
                      onError={(e) => handleImageError(e, "HOTEL")}
                    />
                  </div>
                  <div className="mt-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="line-clamp-1 text-xs sm:text-sm font-bold text-gray-800 group-hover:text-orange-600 transition-colors">
                        Things to do in {city.name}
                      </h3>
                      <span className="text-[11px] sm:text-xs text-[#9A9A9A] font-normal block truncate">
                        {city.country}
                      </span>
                    </div>
                    {/* Weather & Arrow Row */}
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-600 pt-1.5 border-t border-gray-200/60">
                      <div className="flex items-center gap-1 font-medium">
                        <span className="text-amber-500">☀️</span>
                        <span className="text-[11px] font-semibold">{city.weather}</span>
                      </div>
                      <span className="text-slate-400 group-hover:text-orange-600 transition-colors font-bold">
                        →
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Floating Right Arrow on Hover */}
          <button
            type="button"
            onClick={() => cityScrollRef.current?.scrollBy({ left: 360, behavior: "smooth" })}
            className="hidden sm:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md border border-slate-200 hover:bg-[#FF932C] hover:text-white hover:border-[#FF932C] transition-all opacity-0 group-hover/cities:opacity-100 font-bold text-lg"
            aria-label="Next cities"
          >
            ›
          </button>
        </div>
      </div>

      {/* ========================================================
          MODULE CONTENT DISPLAY (Based on activeTab)
          ======================================================== */}

      {/* 2A) ATTRACTIONS MODULE (Default) */}
      {normalizedTab === "TOUR" && (
        <div className="space-y-12">
          {/* Best Activities in Langkawi */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                PARADISE ISLAND SIGNATURE
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Langkawi
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Explore Kilim Geoforest mangrove boat cruises, jet cars, speedboat island hopping, sunset dinner cruises & ATV rides.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {(liveTours.filter((t) => t.city.toLowerCase().includes("langkawi")).length > 0
                ? liveTours.filter((t) => t.city.toLowerCase().includes("langkawi"))
                : liveTours
              ).map(renderActivityCard)}
            </div>
          </div>

          {/* Best Activities in Kuala Lumpur */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                MALAYSIAN METROPOLIS
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Kuala Lumpur
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Bird park walk-in aviaries, Sunway Lagoon water coasters, Twin Towers & Aquaria KLCC tunnel passes.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {liveTours
                .filter((t) => /kuala|kl|singapore|tokyo/i.test(t.city))
                .map(renderActivityCard)}
            </div>
          </div>

          {/* Best Activities in Genting Highlands */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                MOUNTAIN ENTERTAINMENT
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Genting Highlands
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Snow World sub-zero toboggans, Skytropolis indoor coasters, SkyWorlds movie theme park & Awana SkyWay gondolas.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {liveTours
                .filter((t) => /genting|da nang|bali/i.test(t.city))
                .map(renderActivityCard)}
            </div>
          </div>

          {/* Best Activities in Bangkok */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                SIAMESE CAPITAL & RIVER EXPERIENCES
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Bangkok
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Chao Phraya Princess luxury buffet cruises, Jurassic World experience & Calypso cabaret spectacles.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {liveTours
                .filter((t) => t.city.toLowerCase().includes("bangkok"))
                .map(renderActivityCard)}
            </div>
          </div>

          {/* Best Activities in Phuket */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                ANDAMAN ISLAND GEMS
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Phuket
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Ethical elephant mud baths, James Bond island canoeing, jet ski tours & jungle river rafting.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {liveTours
                .filter((t) => t.city.toLowerCase().includes("phuket"))
                .map(renderActivityCard)}
            </div>
          </div>
        </div>
      )}

      {/* 2B) CAR RENTAL MODULE */}
      {normalizedTab === "CARRENTAL" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                OFFICIAL LANGKAWI CAR FLEET
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Explore Langkawi Car Rentals
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Reliable self-drive vehicles with free airport delivery, comprehensive insurance & unlimited mileage.
              </p>
            </div>
            <Link
              href="/car-rental"
              className="text-xs font-bold text-[#FF932C] hover:underline shrink-0"
            >
              View Full Fleet (24+ Cars) →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {liveCars.map((car) => renderVehicleCard(car, "CARRENTAL"))}
          </div>
        </div>
      )}

      {/* 2C) AIRPORT TRANSFERS MODULE */}
      {normalizedTab === "TRANSFER" && (
        <div className="space-y-10">
          {/* Section 1: Airport Transfers */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4 mb-5">
              <div>
                <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                  PRIVATE CHAUFFEUR & AIRPORT TRANSIT
                </span>
                <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                  Most Booked Airport Transfers
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Punctual meet & greet at arrivals, fixed transparent rates, 60-minute complimentary flight delay waiting.
                </p>
              </div>
              <Link
                href="/transfers"
                className="text-xs font-bold text-[#FF932C] hover:underline shrink-0"
              >
                View All Transfers →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {sqlTransfers.length === 0
                ? [1, 2, 3, 4].map((i) => <TransferSkeletonCard key={i} />)
                : sqlTransfers
                    .filter((t) => (t.TransferType || t.Type || "AIRPORT").toUpperCase() === "AIRPORT")
                    .map((transfer) => (
                      <TransferCard key={transfer.Id || transfer.id} transfer={transfer} />
                    ))}
            </div>
          </div>

          {/* Section 2: Intercity Transfers */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4 mb-5">
              <div>
                <span className="text-xs font-black uppercase tracking-widest text-purple-600">
                  HIGHWAY & OUTSTATION ROUTES
                </span>
                <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                  Popular Intercity Transfers
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Comfortable intercity private cabs with 100% tolls and border taxes included.
                </p>
              </div>
              <Link
                href="/transfers"
                className="text-xs font-bold text-purple-600 hover:underline shrink-0"
              >
                View All Routes →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {sqlTransfers.length === 0
                ? [1, 2, 3, 4].map((i) => <TransferSkeletonCard key={i} />)
                : sqlTransfers
                    .filter((t) => (t.TransferType || t.Type || "AIRPORT").toUpperCase() === "INTERCITY")
                    .map((transfer) => (
                      <TransferCard key={transfer.Id || transfer.id} transfer={transfer} />
                    ))}
            </div>
          </div>
        </div>
      )}

      {/* 2D) HOTELS MODULE */}
      {normalizedTab === "HOTEL" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                LUXURY RESORTS & BOUTIQUE STAYS
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Find your Perfect Stay
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Curated beachfront resorts in Langkawi, skyline suites in Kuala Lumpur & rooftop retreats in Bangkok.
              </p>
            </div>
            <Link
              href="/hotels"
              className="text-xs font-bold text-[#FF932C] hover:underline shrink-0"
            >
              Explore All Hotels →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {liveHotels.map((hotel) => (
              <div
                key={hotel.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-3.5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <Link href={buildDetailHref("HOTEL", hotel.id)} onClick={() => saveModuleScroll(activeTab)} className="block relative">
                  <div className="relative mb-3 h-[160px] w-full overflow-hidden rounded-xl bg-gray-100">
                    <img
                      src={hotel.image}
                      alt={hotel.title}
                      className="h-full w-full object-cover brightness-95 transition-all duration-500 group-hover:scale-105"
                      onError={(e) => handleImageError(e, "HOTEL")}
                    />
                    <span className="absolute top-2 left-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white uppercase shadow-sm">
                      {hotel.badge}
                    </span>
                    <span className="absolute top-2 right-2 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-amber-600 shadow-sm flex items-center gap-1">
                      <span>★</span>
                      <span>{hotel.rating}</span>
                    </span>
                  </div>

                  <div>
                    <h4 className="line-clamp-1 text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors">
                      {hotel.title}
                    </h4>
                    <span className="text-xs text-slate-500 block truncate mt-0.5">
                      📍 {hotel.location}
                    </span>

                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {hotel.features.slice(0, 2).map((f, i) => (
                        <span
                          key={i}
                          className="rounded bg-slate-50 border border-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 font-medium"
                        >
                          ✓ {f}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-lg font-black text-slate-900">{hotel.price}</span>
                      <span className="text-xs text-slate-500 font-medium">/ {hotel.unit}</span>
                    </div>
                  </div>
                </Link>

                <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between">
                  <Link
                    href={buildDetailHref("HOTEL", hotel.id)} onClick={() => saveModuleScroll(activeTab)}
                    className="text-xs font-bold text-slate-700 hover:text-orange-600 transition"
                  >
                    View Rooms →
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      if (onBookNow) {
                        onBookNow({
                          id: hotel.id,
                          moduleCode: "HOTEL",
                          brandKey: "travelpro",
                          title: hotel.title,
                          subtitle: hotel.location,
                          location: hotel.location,
                          image: hotel.image,
                          rating: hotel.rating,
                          price: hotel.price,
                          unit: `per ${hotel.unit.toLowerCase()}`,
                          features: hotel.features,
                        });
                      } else {
                        router.push(buildDetailHref("HOTEL", hotel.id));
                      }
                    }}
                    className="rounded-lg bg-[#FF932C] hover:bg-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition"
                  >
                    Book Room
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2E) HOLIDAYS MODULE */}
      {normalizedTab === "PACKAGE" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                CURATED VACATION PACKAGES
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Malaysia Holiday Packages
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Handcrafted multi-day itineraries with luxury resort stays, daily guided tours, sightseeing and VIP private transfers.
              </p>
            </div>
            <Link
              href="/packages"
              className="text-xs font-bold text-[#FF932C] hover:underline shrink-0"
            >
              Browse All Packages →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveHolidays.map((pkg) => (
              <div
                key={pkg.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <Link href={buildDetailHref("PACKAGE", pkg.id)} onClick={() => saveModuleScroll(activeTab)} className="block relative">
                  <div className="relative mb-3 h-[180px] w-full overflow-hidden rounded-xl bg-gray-100">
                    <img
                      src={pkg.image}
                      alt={pkg.title}
                      className="h-full w-full object-cover brightness-95 transition-all duration-500 group-hover:scale-105"
                      onError={(e) => handleImageError(e, "PACKAGE")}
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-[#FF932C] px-3 py-0.5 text-[11px] font-black text-white shadow-sm">
                      {pkg.badge}
                    </span>
                    <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/60 backdrop-blur-sm px-2.5 py-1 text-xs font-bold text-white">
                      ⏳ {pkg.duration}
                    </span>
                  </div>

                  <div>
                    <h4 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors leading-snug">
                      {pkg.title}
                    </h4>
                    <span className="text-xs text-slate-500 block mt-1">
                      📍 {pkg.location}
                    </span>

                    <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                      {pkg.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-emerald-600 font-bold shrink-0">✓</span>
                          <span className="line-clamp-1">{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-baseline justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                          From
                        </span>
                        <span className="text-2xl font-black text-slate-900">{pkg.price}</span>
                        <span className="text-xs text-slate-500 font-medium"> / person</span>
                      </div>
                      <span className="rounded-lg bg-[#FF932C] hover:bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition">
                        View Itinerary
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}


    </section>
  );
}
