"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getTransfers } from "@/lib/moduleDataService";
import type { TransferDetail, TransferVehicle } from "@/data/detailedModuleData";

const POPULAR_AIRPORTS = [
  { code: "LGK", name: "Langkawi Int'l Airport (LGK)", city: "Langkawi" },
  { code: "KUL", name: "Kuala Lumpur Airport (KLIA/KLIA2)", city: "Kuala Lumpur" },
  { code: "PEN", name: "Penang Int'l Airport (PEN)", city: "Penang" },
  { code: "DPS", name: "Bali Ngurah Rai Airport (DPS)", city: "Bali" },
  { code: "BKK", name: "Bangkok Suvarnabhumi Airport (BKK)", city: "Bangkok" },
  { code: "SIN", name: "Singapore Changi Airport (SIN)", city: "Singapore" },
  { code: "HKT", name: "Phuket Int'l Airport (HKT)", city: "Phuket" },
  { code: "HND", name: "Tokyo Haneda Airport (HND)", city: "Tokyo" },
  { code: "DAD", name: "Da Nang Int'l Airport (DAD)", city: "Da Nang" },
];

const TECHNO_AIRPORTS = [
  { code: "DXB", name: "Dubai Int'l Airport (DXB)", city: "Dubai" },
  { code: "EDI", name: "Edinburgh Airport (EDI)", city: "Edinburgh" },
  { code: "CAI", name: "Cairo Int'l Airport (CAI)", city: "Cairo" },
  { code: "JTR", name: "Santorini Int'l Airport (JTR)", city: "Santorini" },
  { code: "MCT", name: "Muscat Int'l Airport (MCT)", city: "Muscat" },
];

export default function TransfersListingPage() {
  const { branding, primaryColor, secondaryColor, brandKey } = useAppConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, t } = useLocalization();
  const isTechnoheaven = brandKey === "mytravel";
  const airportsList = isTechnoheaven ? TECHNO_AIRPORTS : POPULAR_AIRPORTS;

  const [transfers, setTransfers] = useState<TransferDetail[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [tripType, setTripType] = useState<"oneway" | "roundtrip">("oneway");
  const [pickupLocation, setPickupLocation] = useState(
    isTechnoheaven ? "Dubai Int'l Airport (DXB)" : "Langkawi Int'l Airport (LGK)"
  );
  const [dropoffLocation, setDropoffLocation] = useState("");
  const [pickupDate, setPickupDate] = useState("2026-11-05");
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnDate, setReturnDate] = useState("2026-11-12");
  const [returnTime, setReturnTime] = useState("14:00");
  const [passengers, setPassengers] = useState("2 Passengers");
  const [selectedCity, setSelectedCity] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"recommended" | "price-asc" | "price-desc" | "rating">("recommended");

  const resolvedPrimary = primaryColor || branding.primaryColor || "#FF932C";
  const resolvedSecondary = secondaryColor || branding.secondaryColor || "#3542bd";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get("destination") || sp.get("search") || "";
    if (q.trim()) setDropoffLocation(q.trim());
  }, []);

  useEffect(() => {
    let isMounted = true;
    getTransfers(brandKey || "travelpro")
      .then((data) => {
        if (isMounted) {
          setTransfers(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [brandKey]);

  // Unique cities list
  const cities = useMemo(() => {
    const set = new Set<string>();
    transfers.forEach((t) => {
      if (t.City) set.add(t.City);
    });
    return ["All", ...Array.from(set)];
  }, [transfers]);

  // Unique vehicle categories
  const vehicleCategories = useMemo(() => {
    const set = new Set<string>();
    transfers.forEach((t) => {
      t.VehicleTypes?.forEach((v) => {
        if (v.Category) set.add(v.Category);
      });
    });
    return ["All", ...Array.from(set)];
  }, [transfers]);

  // Filtered and sorted transfers
  const filteredTransfers = useMemo(() => {
    let result = transfers.filter((t) => {
      // City filter
      if (selectedCity !== "All" && t.City.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      // Category filter
      if (selectedCategory !== "All") {
        const hasCat = t.VehicleTypes?.some(
          (v) => v.Category.toLowerCase() === selectedCategory.toLowerCase()
        );
        if (!hasCat) return false;
      }

      // Text search
      if (dropoffLocation.trim()) {
        const q = dropoffLocation.toLowerCase();
        const matchesDrop =
          t.Title.toLowerCase().includes(q) ||
          t.Route.toLowerCase().includes(q) ||
          t.City.toLowerCase().includes(q) ||
          t.Country.toLowerCase().includes(q) ||
          Boolean(
            t.VehicleTypes?.some((v) => v.Name?.toLowerCase().includes(q))
          );
        if (!matchesDrop) return false;
      }

      return true;
    });

    // Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => {
        const minA = a.VehicleTypes?.length ? Math.min(...a.VehicleTypes.map((v) => Number(v.Price || 0))) : 0;
        const minB = b.VehicleTypes?.length ? Math.min(...b.VehicleTypes.map((v) => Number(v.Price || 0))) : 0;
        return minA - minB;
      });
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => {
        const minA = a.VehicleTypes?.length ? Math.min(...a.VehicleTypes.map((v) => Number(v.Price || 0))) : 0;
        const minB = b.VehicleTypes?.length ? Math.min(...b.VehicleTypes.map((v) => Number(v.Price || 0))) : 0;
        return minB - minA;
      });
    } else if (sortBy === "rating") {
      result.sort((a, b) => (b.Rating || 0) - (a.Rating || 0));
    }

    return result;
  }, [transfers, selectedCity, selectedCategory, dropoffLocation, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24">
      {/* Hero Search Section */}
      <div className="relative bg-gradient-to-r from-slate-900 via-[#18214d] to-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white shadow-md">
        <div className="mx-auto max-w-7xl">
          {/* Breadcrumbs */}
          <nav className="text-xs text-slate-400 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Airport & Hotel Transfers</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md text-[#FF932C] mb-2">
                <span>✈️</span>
                <span>
                  {isTechnoheaven
                    ? "Technoheaven Chauffeur & Airport Service"
                    : "TripGoAsia Chauffeur & Airport Service"}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
                Airport & Intercity Private Transfers
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
                Meet & greet at arrival gates, real-time flight tracking, 60 minutes free airport wait time, clean air-conditioned fleet, and fixed net prices with zero hidden tolls.
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-center px-3">
                <span className="block text-2xl font-black text-[#FF932C]">60 Min</span>
                <span className="text-[11px] text-slate-300">Free Flight Wait</span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-3">
                <span className="block text-2xl font-black text-white">100%</span>
                <span className="text-[11px] text-slate-300">Tolls Included</span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-3">
                <span className="block text-2xl font-black text-[#FF932C]">24/7</span>
                <span className="text-[11px] text-slate-300">
                  {isTechnoheaven ? "Global Concierge" : "Asia Concierge"}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Search Bar Widget */}
          <div className="mt-8 rounded-3xl bg-white p-4 sm:p-6 shadow-2xl text-slate-900 border border-slate-100">
            {/* Trip Type Selector */}
            <div className="flex items-center gap-4 mb-4 border-b border-slate-100 pb-3">
              <label className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm font-bold">
                <input
                  type="radio"
                  name="tripType"
                  checked={tripType === "oneway"}
                  onChange={() => setTripType("oneway")}
                  className="h-4 w-4 accent-[#FF932C]"
                />
                <span>One-Way Transfer</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm font-bold">
                <input
                  type="radio"
                  name="tripType"
                  checked={tripType === "roundtrip"}
                  onChange={() => setTripType("roundtrip")}
                  className="h-4 w-4 accent-[#FF932C]"
                />
                <span>Round-Trip (Save 10%)</span>
              </label>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {/* Pickup Location */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Pickup Location / Airport
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-400">🛫</span>
                  <select
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none transition-all"
                  >
                    {airportsList.map((apt) => (
                      <option key={apt.code} value={apt.name}>
                        {apt.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dropoff Destination */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Dropoff Hotel or Area
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-400">🏨</span>
                  <input
                    type="text"
                    value={dropoffLocation}
                    onChange={(e) => setDropoffLocation(e.target.value)}
                    placeholder="Search resort, beach or city (e.g. Pantai Cenang)..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:border-[#FF932C] focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Pickup Date & Time */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-2.5 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-2 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Passengers & Search Button */}
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Passengers
                  </label>
                  <select
                    value={passengers}
                    onChange={(e) => setPassengers(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  >
                    <option value="1 Passenger">1 Passenger (1-2 Bags)</option>
                    <option value="2 Passengers">2 Passengers (2-3 Bags)</option>
                    <option value="3-4 Passengers">3-4 Passengers (3-4 Bags)</option>
                    <option value="5-7 Passengers">5-7 Passengers (Family MPV)</option>
                    <option value="8-12 Passengers">8-12 Passengers (Van / Bus)</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {}}
                  className="rounded-xl px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-md transition-all hover:brightness-105 active:scale-95 flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  <span>🔍</span>
                  <span className="hidden sm:inline">Find Transfers</span>
                </button>
              </div>
            </div>

            {/* If Round-Trip selected, show return controls */}
            {tripType === "roundtrip" && (
              <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-amber-50/50 p-3 rounded-2xl">
                <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                  <span>🔄</span>
                  <span>Return Airport Transfer details:</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:col-span-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500">Return Date</label>
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500">Hotel Pickup Time</label>
                    <input
                      type="time"
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
                <div className="text-xs text-slate-500 flex items-center">
                  <span>✨ 10% discount applied to your return leg</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Listing Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        {/* City Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setSelectedCity(city)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all whitespace-nowrap shadow-sm ${
                selectedCity === city
                  ? "text-white shadow-md"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
              style={{ backgroundColor: selectedCity === city ? resolvedPrimary : undefined }}
            >
              {city === "All" ? "🌏 All Asian Hubs" : `📍 ${city}`}
            </button>
          ))}
        </div>

        {/* Filters Bar & Results Header */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900">
              Showing {filteredTransfers.length} private transfer routes
            </span>
            {selectedCity !== "All" && (
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                in {selectedCity}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-semibold">Vehicle:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
              >
                {vehicleCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Vehicles" : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-semibold">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "recommended" | "price-asc" | "price-desc" | "rating")}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>
        </div>

        {/* Route Cards Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 rounded-3xl bg-white p-4 shadow-sm animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : filteredTransfers.length === 0 ? (
          <div className="mt-12 text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-5xl">🚗</span>
            <h3 className="mt-4 text-xl font-bold text-slate-800">No transfer routes match your search</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your destination, vehicle type, or resetting filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCity("All");
                setSelectedCategory("All");
                setDropoffLocation("");
              }}
              className="mt-5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTransfers.map((item) => {
              const vehicles = item.VehicleTypes || [];
              const lowestPrice =
                vehicles.length > 0
                  ? Math.min(...vehicles.map((v) => Number(v.Price || 0)))
                  : 25;
              const firstVehicle = vehicles[0];
              const currency = firstVehicle?.Currency || "USD";
              const currencySymbol = currency === "USD" ? "$" : currency === "MYR" ? "RM" : currency;
              const images = item.Images || [];
              const title = item.Title || "Airport Transfer";
              const city = item.City || "";
              const country = item.Country || "";
              const rating = Number(item.Rating || 4.9);
              const reviewsCount = Number(item.ReviewsCount || 120);
              const route = item.Route || "";
              const id = item.Id || "";
              const mainImage = images[0] || firstVehicle?.ImageUrl || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80";

              return (
                <div
                  key={id}
                  className="group flex flex-col overflow-hidden rounded-3xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-slate-200"
                >
                  {/* Image Cover */}
                  <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                    <img
                      src={mainImage}
                      alt={title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* City Tag */}
                    <div className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md shadow-sm">
                      📍 {city}, {country}
                    </div>

                    {/* Wishlist Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleItemWishlist({
                          id,
                          type: "transfer",
                          title,
                          subtitle: route,
                          image: mainImage,
                          price: `${currencySymbol}${lowestPrice}`,
                          rating,
                          link: `/transfers/${id}`,
                          location: `${city}, ${country}`,
                        });
                      }}
                      className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-md transition-all ${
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

                    {/* Star Rating Overlay */}
                    <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                      <span className="text-amber-500">★</span>
                      <span>{rating.toFixed(1)}</span>
                      <span className="text-slate-400 font-normal">({reviewsCount})</span>
                    </div>

                    {/* Free Waiting Badge */}
                    <div className="absolute bottom-3 left-3 rounded-lg bg-emerald-600/90 text-white px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                      ✓ 60m Free Wait
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="flex flex-1 flex-col p-5">
                    <Link
                      href={`/transfers/${id}`}
                      className="text-base font-black text-slate-900 group-hover:text-[#3542bd] transition-colors line-clamp-1"
                    >
                      {title}
                    </Link>

                    <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      🛣️ <span className="font-semibold text-slate-700">{route}</span>
                    </p>

                    {/* Key Perks */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 border border-slate-100 flex items-center gap-1">
                        <span>✈️</span> Flight Tracking
                      </span>
                      <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 border border-slate-100 flex items-center gap-1">
                        <span>🪧</span> Meet & Greet
                      </span>
                      <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 border border-slate-100 flex items-center gap-1">
                        <span>🛡️</span> All Tolls Included
                      </span>
                    </div>

                    {/* Vehicle Options Preview */}
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-1.5">
                        Available Fleet Options
                      </span>
                      <div className="space-y-1.5">
                        {vehicles.slice(0, 3).map((v) => (
                          <div
                            key={v.Id || v.VehicleModel}
                            className="flex items-center justify-between text-xs text-slate-700 bg-slate-50/70 rounded-lg px-2.5 py-1.5"
                          >
                            <span className="font-semibold truncate max-w-[170px]">
                              🚘 {v.VehicleModel}
                            </span>
                            <span className="text-slate-400 text-[11px]">
                              {v.MaxPax} Pax • {v.MaxBags} Bags
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Price and Action Footer */}
                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                          Starts from
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-xl font-black text-slate-900">
                            {formatPrice(lowestPrice)}
                          </span>
                          <span className="text-[11px] text-slate-500 font-medium">/ vehicle</span>
                        </div>
                      </div>

                      <Link
                        href={`/transfers/${id}`}
                        className="rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:brightness-105 active:scale-95"
                        style={{ backgroundColor: resolvedPrimary }}
                      >
                        Choose Vehicle →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Why Book TripGoAsia Transfers Section */}
        <div className="mt-16 rounded-3xl bg-gradient-to-r from-slate-900 to-[#18214d] p-8 sm:p-10 text-white shadow-xl">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Why Travelers Trust TripGoAsia Transfers
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Reliable, punctual, and safe airport transfers across Malaysia, Indonesia, Thailand, Singapore, Japan & Vietnam.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl">🪧</span>
              <h3 className="mt-3 text-base font-bold text-white">Personal Meet & Greet</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Your driver waits at the arrival gate holding a sign with your name. No waiting in taxi queues.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl">⏱️</span>
              <h3 className="mt-3 text-base font-bold text-white">Free Flight Delay Protection</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                We monitor flight statuses in real time. If your flight is delayed, your driver adjusts pickup time at no extra charge.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl">💳</span>
              <h3 className="mt-3 text-base font-bold text-white">All-Inclusive Fixed Pricing</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                No meter surprises. Airport parking fees, expressway toll charges, fuel, and taxes are 100% covered upfront.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl">⭐</span>
              <h3 className="mt-3 text-base font-bold text-white">Premium Licensed Fleet</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Comfortable, sanitized, air-conditioned sedans, family MPVs, and luxury Alphard vans with professional drivers.
              </p>
            </div>
          </div>
        </div>

        {/* Airport Transfers FAQ */}
        <div className="mt-16 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-6">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="border-b border-slate-100 pb-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <span>📍</span> Where do I meet my driver at the airport?
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                After collecting your luggage and clearing customs, look for your driver standing in the arrival hall holding a clear TripGoAsia signboard with your lead passenger name.
              </p>
            </div>

            <div className="border-b border-slate-100 pb-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <span>✈️</span> What happens if my flight is delayed?
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Our operations team tracks your flight number continuously. 60 minutes of complimentary waiting time starts only after your flight actually touches down on the tarmac.
              </p>
            </div>

            <div className="border-b border-slate-100 pb-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <span>🛣️</span> Are expressway toll fees and parking included?
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Yes! All highway toll charges (such as the KLIA expressway or Bali Mandara toll road) and airport parking fees are completely included in the confirmed booking fare.
              </p>
            </div>

            <div className="border-b border-slate-100 pb-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <span>👶</span> Can I request a child safety seat or extra luggage room?
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Yes, during checkout on the transfer detail page you can add child safety booster seats or note bulky luggage (e.g., golf bags or surfboards) so we assign the right vehicle.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
