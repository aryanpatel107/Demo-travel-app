"use client";

import CrossSellBlock from "@/components/home/CrossSellBlock";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getHotels } from "@/lib/moduleDataService";
import type { HotelDetail } from "@/data/detailedModuleData";
import { handleImageError, getModulePlaceholder } from "@/lib/images";

export default function HotelsListingPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, t } = useLocalization();
  const [hotels, setHotels] = useState<HotelDetail[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCity, setSelectedCity] = useState<string>("All");
  const [selectedStar, setSelectedStar] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchDates, setSearchDates] = useState<{ checkIn?: string; checkOut?: string; guests?: string }>({});

  const isTechnoheaven = brandKey === "mytravel";
  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get("destination") || sp.get("search") || "";
    if (q.trim()) setSearchQuery(q.trim());
    const checkIn = sp.get("checkIn") || undefined;
    const checkOut = sp.get("checkOut") || undefined;
    const guests = sp.get("guests") || undefined;
    if (checkIn || checkOut || guests) {
      setSearchDates({ checkIn, checkOut, guests });
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    getHotels(brandKey || undefined)
      .then((data) => {
        if (isMounted) {
          setHotels(data);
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

  // Cities extracted dynamically
  const cities = useMemo(() => {
    const list = Array.from(new Set(hotels.map((h) => h.City))).filter(Boolean);
    return ["All", ...list];
  }, [hotels]);

  // Filtered hotels
  const filteredHotels = useMemo(() => {
    return hotels.filter((h) => {
      if (selectedCity !== "All" && h.City.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }
      if (selectedStar !== "All" && !h.StarRating.includes(selectedStar.replace("★", ""))) {
        return false;
      }
      if (
        selectedCategory !== "All" &&
        !h.PropertyCategory.toLowerCase().includes(selectedCategory.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = h.Name.toLowerCase().includes(q);
        const matchesCity = h.City.toLowerCase().includes(q);
        const matchesCountry = (h.Country || "").toLowerCase().includes(q);
        const matchesAddress = (h.Address || "").toLowerCase().includes(q);
        const matchesDesc = h.Description.toLowerCase().includes(q);
        if (!matchesName && !matchesCity && !matchesCountry && !matchesAddress && !matchesDesc) return false;
      }
      return true;
    });
  }, [hotels, selectedCity, selectedStar, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Hero Header */}
      <div className="relative bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white">
        <div className="mx-auto max-w-6xl">
          <nav className="text-xs text-slate-400 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Hotels</span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Find Top Hotels & Luxury Stays
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            {isTechnoheaven
              ? "Verified global hotel inventory with luxury city, mountain, and coastal stays, direct instant confirmation, and 100% transparent pricing."
              : "Verified hotel inventory with curated vegetarian & family care, direct instant confirmation, and 100% transparent pricing."}
          </p>
          {(searchDates.checkIn || searchDates.guests) && (
            <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-cyan-200 border border-white/15">
              {searchDates.checkIn && (
                <span>
                  Stay: {searchDates.checkIn}
                  {searchDates.checkOut ? ` -> ${searchDates.checkOut}` : ""}
                </span>
              )}
              {searchDates.guests && <span>• {searchDates.guests}</span>}
            </div>
          )}

          {/* Quick Search Bar */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-4 rounded-2xl bg-white/10 p-3 backdrop-blur-md border border-white/15">
            <div className="sm:col-span-2">
              <input
                type="text"
                placeholder="Search hotel name, location or landmark..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none"
              />
            </div>
            <div>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm focus:outline-none"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c === "All" ? "All Destinations" : c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={selectedStar}
                onChange={(e) => setSelectedStar(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm focus:outline-none"
              >
                <option value="All">All Star Ratings</option>
                <option value="5">5★ Luxury</option>
                <option value="4">4★ Premium</option>
                <option value="3">3★ Standard</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <p className="text-sm font-semibold text-slate-600">
            Showing <span className="font-bold text-slate-900">{filteredHotels.length}</span> verified properties
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 hidden sm:inline">Category:</span>
            {["All", "Hotel", "Resort", "Villa"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Hotel Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-white p-4 shadow-sm animate-pulse" />
            ))}
          </div>
        ) : filteredHotels.length === 0 ? (
          <div className="mt-12 text-center py-16 bg-white rounded-3xl border border-slate-200">
            <span className="text-4xl">🏨</span>
            <h3 className="mt-3 text-lg font-bold text-slate-800">No properties matched your criteria</h3>
            <p className="mt-1 text-sm text-slate-500">Try clearing filters or search for another destination.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCity("All");
                setSelectedStar("All");
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHotels.map((hotel) => (
              <div
                key={hotel.Id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Hero Image */}
                <Link
                  href={`/hotels/${hotel.Slug || hotel.id || hotel.Id}`}
                  className="relative h-52 w-full overflow-hidden bg-slate-100 block"
                >
                  <img
                    src={hotel.Images?.[0] || getModulePlaceholder("hotel")}
                    alt={hotel.Name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => handleImageError(e, "hotel")}
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      {hotel.StarRating}
                    </span>
                    {hotel.Badge && (
                      <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-sm">
                        {hotel.Badge}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: hotel.Id,
                        type: "hotel",
                        title: hotel.Name,
                        subtitle: `${hotel.City}, ${hotel.Country}`,
                        image: hotel.Images[0] || "",
                        price: `${hotel.Currency} ${Number(hotel.PriceFrom ?? (hotel as any).price ?? 0).toLocaleString()}`,
                        rating: hotel.Rating,
                        link: `/hotels/${hotel.Slug || hotel.id || hotel.Id}`,
                        badge: hotel.Badge,
                        location: `${hotel.City}, ${hotel.Country}`,
                      });
                    }}
                    className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                      isWishlisted(hotel.Id)
                        ? "bg-rose-500 text-white"
                        : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                    }`}
                    title={isWishlisted(hotel.Id) ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill={isWishlisted(hotel.Id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                  <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                    <span className="text-amber-500">★</span>
                    <span>{Number(hotel.Rating ?? (hotel as any).rating ?? 4.8).toFixed(1)}</span>
                    <span className="text-slate-400 font-normal">({hotel.ReviewsCount ?? (hotel as any).reviewsCount ?? 0})</span>
                  </div>
                </Link>

                {/* Body Content */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <span>📍</span>
                    <span>{hotel.City}, {hotel.Country}</span>
                  </div>
                  <Link
                    href={`/hotels/${hotel.Slug || hotel.id || hotel.Id}`}
                    className="mt-1 text-base font-bold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1"
                  >
                    {hotel.Name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {hotel.Description}
                  </p>

                  {/* Amenity Badges */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {hotel.Amenities.slice(0, 3).map((amenity, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-100"
                      >
                        ✓ {amenity}
                      </span>
                    ))}
                    {hotel.Amenities.length > 3 && (
                      <span className="rounded-lg bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-400 font-medium">
                        +{hotel.Amenities.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Pricing and Action */}
                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Starts from</span>
                      <span className="text-lg font-black text-slate-900">
                        {formatPrice(hotel.PriceFrom ?? (hotel as any).priceFrom ?? 0)}
                      </span>
                      <span className="text-xs text-slate-500"> / night</span>
                    </div>

                    <Link
                      href={`/hotels/${hotel.Slug || hotel.id || hotel.Id}`}
                      className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:scale-105"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <CrossSellBlock resolvedPrimary={resolvedPrimary} />
    </div>
  );
}
