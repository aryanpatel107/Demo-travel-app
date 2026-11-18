"use client";

import CrossSellBlock from "@/components/home/CrossSellBlock";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { getTours } from "@/lib/moduleDataService";
import type { TourDetail } from "@/data/detailedModuleData";
import { handleImageError, getModulePlaceholder } from "@/lib/images";
import ModuleHomePage from "@/components/home/ModuleHomePage";

function ToursListingContent() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const searchParams = useSearchParams();
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [tours, setTours] = useState<TourDetail[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters initialized from searchParams
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams?.get("destination") || searchParams?.get("search") || searchParams?.get("q") || ""
  );
  const [selectedCity, setSelectedCity] = useState(
    () => searchParams?.get("city") || "All"
  );
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams?.get("category") || "All"
  );
  const [selectedDuration, setSelectedDuration] = useState("All");
  const [sortBy, setSortBy] = useState<"recommended" | "price-asc" | "price-desc" | "rating" | "reviews">("recommended");

  const resolvedPrimary = primaryColor || branding?.primaryColor || "#FF932C";

  useEffect(() => {
    let isMounted = true;
    getTours(brandKey || "travelpro")
      .then((data) => {
        if (isMounted) {
          setTours(data);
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
    tours.forEach((t) => {
      if (t.City) set.add(t.City);
    });
    return ["All", ...Array.from(set)];
  }, [tours]);

  // Unique categories list
  const categories = useMemo(() => {
    const set = new Set<string>();
    tours.forEach((t) => {
      if (t.Category) set.add(t.Category);
    });
    return ["All", ...Array.from(set)];
  }, [tours]);

  // Filtered and sorted tours
  const filteredTours = useMemo(() => {
    const result = tours.filter((t) => {
      // City filter
      if (selectedCity !== "All" && t.City.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      // Category filter
      if (selectedCategory !== "All" && t.Category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }

      // Duration filter
      if (selectedDuration !== "All") {
        const dur = (t.Duration || "").toLowerCase();
        if (selectedDuration === "short" && !(dur.includes("1") || dur.includes("2") || dur.includes("3"))) return false;
        if (selectedDuration === "half" && !(dur.includes("4") || dur.includes("5") || dur.includes("6"))) return false;
        if (selectedDuration === "full" && !(dur.includes("7") || dur.includes("8") || dur.includes("day"))) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          t.Title.toLowerCase().includes(q) ||
          t.Subtitle.toLowerCase().includes(q) ||
          t.City.toLowerCase().includes(q) ||
          t.Country.toLowerCase().includes(q) ||
          t.Category.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });

    // Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => Number(a.Price || 0) - Number(b.Price || 0));
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => Number(b.Price || 0) - Number(a.Price || 0));
    } else if (sortBy === "rating") {
      result.sort((a, b) => (b.Rating || 0) - (a.Rating || 0));
    } else if (sortBy === "reviews") {
      result.sort((a, b) => (b.ReviewsCount || 0) - (a.ReviewsCount || 0));
    }

    return result;
  }, [tours, selectedCity, selectedCategory, selectedDuration, searchQuery, sortBy]);

  // Active filter check - if no active filters & no search params, render GujjuTours ModuleHomePage
  const hasActiveFilters = Boolean(
    searchQuery.trim().length > 0 ||
    selectedCity !== "All" ||
    selectedCategory !== "All" ||
    selectedDuration !== "All"
  );

  if (!hasActiveFilters && (!searchParams || searchParams.toString().length === 0)) {
    return <ModuleHomePage module="TOUR" resolvedPrimary={resolvedPrimary} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24">
      {/* Hero Banner Section */}
      <div className="relative bg-gradient-to-r from-slate-900 via-[#18214d] to-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white shadow-md">
        <div className="mx-auto max-w-7xl">
          {/* Breadcrumbs */}
          <nav className="text-xs text-slate-400 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Attractions & Day Tours</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md text-[#FF932C] mb-2">
                <span>🎡</span>
                <span>
                  {brandKey === "mytravel"
                    ? "Technoheaven Curated Tours & Experiences"
                    : "TripGoAsia Top Handpicked Experiences"}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
                Attractions, Day Tours & Island Safaris
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
                {brandKey === "mytravel"
                  ? "Skip ticket lines with instant mobile vouchers. Explore iconic landmarks, sunset island cruises, private guided excursions, and cultural day tours worldwide."
                  : "Skip ticket lines with instant mobile vouchers. Explore Langkawi SkyCab, island hopping boat safaris, sunset cruises, UNESCO geoparks, and Asian theme parks."}
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-center px-3">
                <span className="block text-2xl font-black text-[#FF932C]">100%</span>
                <span className="text-[11px] text-slate-300">Instant Mobile QR</span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-3">
                <span className="block text-2xl font-black text-white">24h</span>
                <span className="text-[11px] text-slate-300">Free Cancellation</span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-3">
                <span className="block text-2xl font-black text-[#FF932C]">Best</span>
                <span className="text-[11px] text-slate-300">Price Guarantee</span>
              </div>
            </div>
          </div>

          {/* Interactive Search & Filter Card */}
          <div className="mt-8 rounded-3xl bg-white p-4 sm:p-6 shadow-2xl text-slate-900 border border-slate-100">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {/* Keyword Search */}
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Search Attraction or Activity
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-400">🔍</span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search SkyCab, island hopping, mangrove safari, sunset cruise..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:border-[#FF932C] focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Destination City */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Destination Hub
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-400">📍</span>
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  >
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city === "All" ? "All Asian Cities" : city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Experience Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "All" ? "All Categories" : cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Listing Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        {/* City Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setSelectedCity(city)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all whitespace-nowrap shadow-sm ${selectedCity === city
                ? "text-white shadow-md"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              style={{ backgroundColor: selectedCity === city ? resolvedPrimary : undefined }}
            >
              {city === "All" ? "🌏 All Destinations" : `📍 ${city}`}
            </button>
          ))}
        </div>

        {/* Filters Bar & Results Header */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900">
              Showing {filteredTours.length} attractions & activities
            </span>
            {selectedCity !== "All" && (
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                in {selectedCity}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Duration Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-semibold">Duration:</span>
              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
              >
                <option value="All">Any Duration</option>
                <option value="short">Under 3 Hours</option>
                <option value="half">Half Day (3-6 Hours)</option>
                <option value="full">Full Day (6+ Hours)</option>
              </select>
            </div>

            {/* Sort Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-semibold">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "recommended" | "price-asc" | "price-desc" | "rating" | "reviews")}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
              >
                <option value="recommended">Recommended</option>
                <option value="rating">Highest Rated</option>
                <option value="reviews">Most Reviewed</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tour Cards Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 rounded-3xl bg-white p-4 shadow-sm animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : filteredTours.length === 0 ? (
          <div className="mt-12 text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-5xl">🧭</span>
            <h3 className="mt-4 text-xl font-bold text-slate-800">No tours match your current filters</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search keywords, city selection, or resetting all filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCity("All");
                setSelectedCategory("All");
                setSelectedDuration("All");
                setSearchQuery("");
              }}
              className="mt-5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTours.map((tour) => {
              const coverImage = tour.Images?.[0] || getModulePlaceholder("tour");
              const targetSlug = tour.Slug || tour.Id;
              const currency = tour.Currency || "USD";
              const currencySymbol = currency === "USD" ? "$" : currency === "MYR" ? "RM" : "$";
              const priceNum = Number(tour.Price || 0);
              const rating =
                tour.Rating !== undefined && tour.Rating !== null && Number(tour.Rating) > 0
                  ? Number(tour.Rating)
                  : null;
              const reviewsCount =
                tour.ReviewsCount !== undefined && tour.ReviewsCount !== null && Number(tour.ReviewsCount) > 0
                  ? Number(tour.ReviewsCount)
                  : null;

              return (
                <div
                  key={tour.Id}
                  className="group flex flex-col overflow-hidden rounded-3xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-slate-200"
                >
                  {/* Image Cover */}
                  <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                    <img
                      src={coverImage}
                      alt={tour.Title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => handleImageError(e, "tour")}
                    />

                    {/* Duration Badge */}
                    {tour.Duration ? (
                      <div className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md shadow-sm">
                        ⏱ {tour.Duration}
                      </div>
                    ) : null}

                    {/* Wishlist Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleItemWishlist({
                          id: tour.Id,
                          type: "tour",
                          title: tour.Title,
                          subtitle: `${tour.City}, ${tour.Country}`,
                          image: coverImage,
                          price: `${currencySymbol}${priceNum}`,
                          rating: rating ?? undefined,
                          link: `/tours/${targetSlug}`,
                          badge: tour.Category,
                          location: `${tour.City}, ${tour.Country}`,
                        });
                      }}
                      className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-md transition-all ${isWishlisted(tour.Id)
                        ? "bg-rose-500 text-white"
                        : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                        }`}
                      title={isWishlisted(tour.Id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill={isWishlisted(tour.Id) ? "currentColor" : "none"}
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
                    {rating !== null && (
                      <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                        <span className="text-amber-500">★</span>
                        <span>{rating.toFixed(1)}</span>
                        {reviewsCount !== null && (
                          <span className="text-slate-400 font-normal">({reviewsCount})</span>
                        )}
                      </div>
                    )}

                    {/* Instant Confirmation Badge */}
                    <div className="absolute bottom-3 left-3 rounded-lg bg-emerald-600/90 text-white px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                      ✓ Instant Mobile QR
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-bold text-slate-700">📍 {tour.City}, {tour.Country}</span>
                      <span>•</span>
                      <span className="text-[11px] text-[#3542bd] font-extrabold uppercase tracking-wide">
                        {tour.Category}
                      </span>
                    </div>

                    <Link
                      href={`/tours/${targetSlug}`}
                      className="text-base font-black text-slate-900 group-hover:text-[#3542bd] transition-colors line-clamp-1"
                    >
                      {tour.Title}
                    </Link>

                    <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {tour.Subtitle}
                    </p>

                    {/* Highlights Pills */}
                    {tour.Highlights && tour.Highlights.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {tour.Highlights.slice(0, 2).map((h, hIdx) => (
                          <span
                            key={hIdx}
                            className="rounded-lg bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 border border-slate-100 flex items-center gap-1"
                          >
                            <span>✨</span>
                            <span className="truncate max-w-[190px]">{h}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Free Cancellation Notice */}
                    <div className="mt-3 text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                      <span>✓</span> Free cancellation up to 24 hrs
                    </div>

                    {/* Price and Action Footer */}
                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                          From
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-xl font-black text-slate-900">
                            {currencySymbol}{priceNum}
                          </span>
                          <span className="text-[11px] text-slate-500 font-medium">/ person</span>
                        </div>
                      </div>

                      <Link
                        href={`/tours/${targetSlug}`}
                        className="rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:brightness-105 active:scale-95"
                        style={{ backgroundColor: resolvedPrimary }}
                      >
                        Book Now →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Why Book TripGoAsia Tours Section */}
        <div className="mt-16 rounded-3xl bg-gradient-to-r from-slate-900 to-[#18214d] p-8 sm:p-10 text-white shadow-xl">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Why Book Tours With TripGoAsia?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Trusted local operators, guaranteed departures, and verified traveler reviews across Asia.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl">📱</span>
              <h3 className="mt-3 text-base font-bold text-white">Instant QR Vouchers</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Receive instant ticket confirmations directly on your phone. Skip physical ticket queues at popular attractions.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl">💰</span>
              <h3 className="mt-3 text-base font-bold text-white">Best Price Guarantee</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Direct partnerships with attraction providers in Langkawi and Asia ensure the most competitive retail fares.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl">🗣️</span>
              <h3 className="mt-3 text-base font-bold text-white">Certified English Guides</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Knowledgeable licensed local tour leaders dedicated to delivering safe, engaging, and culturally rich excursions.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
              <span className="text-3xl">🛡️</span>
              <h3 className="mt-3 text-base font-bold text-white">Flexible Cancellation</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Change of plans? Enjoy free cancellation up to 24 hours prior to activity start on most tours.
              </p>
            </div>
          </div>
        </div>

        {/* Tours FAQs */}
        <div className="mt-16 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-6">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="border-b border-slate-100 pb-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <span>🎟️</span> How do I redeem my tour tickets?
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Upon booking confirmation, your electronic QR voucher is issued instantly. Simply show the voucher on your smartphone at the attraction entrance or to your tour guide.
              </p>
            </div>

            <div className="border-b border-slate-100 pb-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <span>🚐</span> Are hotel pickups included in day tours?
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Most guided island tours and cruises (like the Langkawi Sunset Cruise or Mangrove Boat Tour) include complimentary hotel transfers in central tourist zones. Details are specified on each tour page.
              </p>
            </div>

            <div className="border-b border-slate-100 pb-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <span>🌧️</span> What happens if there is bad weather?
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                If an outdoor boat or cable car activity is cancelled due to adverse sea or wind conditions, our team will reschedule your activity for the next available slot or provide a 100% full refund.
              </p>
            </div>

            <div className="border-b border-slate-100 pb-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <span>👶</span> Are children and senior tickets discounted?
              </h4>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Yes, infants under 3 typically join free of charge, and discounted youth/child passes are automatically selectable during checkout.
              </p>
            </div>
          </div>
        </div>
      </div>
      <CrossSellBlock resolvedPrimary={resolvedPrimary} />
    </div>
  );
}

export default function ToursListingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 rounded-full border-b-2 border-orange-500"></div>
        </div>
      }
    >
      <ToursListingContent />
    </Suspense>
  );
}
