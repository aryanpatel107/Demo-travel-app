"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DemoModuleItem } from "@/data/moduleDemoData";
import type {
  HotelDetail,
  PackageDetail,
  RestaurantDetail,
  TourDetail,
  TransferDetail,
  VisaDetail,
} from "@/data/detailedModuleData";
import {
  getBuildPackages,
  getCruises,
  getDestinations,
  getFlightOffers,
  getHotels,
  getPackages,
  getRestaurants,
  getTours,
  getTransfers,
  getVisas,
  type DestinationSummary,
} from "@/lib/moduleDataService";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import {
  useLocalization,
  type CurrencyCode,
} from "@/components/localization/LocalizationContext";

interface BookedTripItem {
  id: string;
  destinationName: string;
  startDate: string;
  endDate: string;
  travelers: number;
  paymentStatus?: string;
}

interface GujjuModuleSectionsProps {
  activeTab: string;
  resolvedPrimary: string;
  demoItems: DemoModuleItem[];
  userTrips: BookedTripItem[];
  loadingUserTrips: boolean;
  user: unknown;
  onSelectCityFilter: (city: string) => void;
  onBookNow: (item: DemoModuleItem) => void;
}

export default function GujjuModuleSections({
  activeTab,
  resolvedPrimary,
  demoItems,
  userTrips,
  loadingUserTrips,
  user,
  onSelectCityFilter,
  onBookNow,
}: GujjuModuleSectionsProps) {
  const router = useRouter();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, language, t } = useLocalization();

  const handleWishlistToggle = (item: Parameters<typeof toggleItemWishlist>[0]) => {
    if (!user) {
      router.push("/login");
      return;
    }
    toggleItemWishlist(item);
  };

  // Filter states
  const [selectedTourCountry, setSelectedTourCountry] = useState("All");
  const [selectedActivityCategory, setSelectedActivityCategory] = useState("All");
  const [selectedFlightRoute, setSelectedFlightRoute] = useState("All");
  const [selectedTransferType, setSelectedTransferType] = useState("All");
  const [selectedVisaRegion, setSelectedVisaRegion] = useState("All");
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [activeVideoModal, setActiveVideoModal] = useState<{ title: string; subtitle: string; videoUrl: string } | null>(null);

  // Live SQL Server Backend Catalog States (100% Dynamic)
  const [sqlHotels, setSqlHotels] = useState<HotelDetail[]>([]);
  const [sqlTours, setSqlTours] = useState<TourDetail[]>([]);
  const [sqlPackages, setSqlPackages] = useState<PackageDetail[]>([]);
  const [sqlFlights, setSqlFlights] = useState<any[]>([]);
  const [sqlTransfers, setSqlTransfers] = useState<TransferDetail[]>([]);
  const [sqlVisas, setSqlVisas] = useState<VisaDetail[]>([]);
  const [sqlRestaurants, setSqlRestaurants] = useState<RestaurantDetail[]>([]);
  const [sqlBuildPackages, setSqlBuildPackages] = useState<any[]>([]);
  const [sqlCruises, setSqlCruises] = useState<any[]>([]);
  const [sqlDestinations, setSqlDestinations] = useState<DestinationSummary[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getHotels("gujjutours"),
      getTours("gujjutours"),
      getPackages("gujjutours"),
      getFlightOffers("gujjutours"),
      getTransfers("gujjutours"),
      getVisas("gujjutours"),
      getRestaurants("gujjutours"),
      getBuildPackages("gujjutours"),
      getCruises("gujjutours"),
      getDestinations("gujjutours"),
    ]).then(([hotels, tours, pkgs, flights, transfers, visas, restaurants, buildPkgs, cruises, dests]) => {
      if (!active) return;
      setSqlHotels(hotels);
      setSqlTours(tours);
      setSqlPackages(pkgs);
      setSqlFlights(flights);
      setSqlTransfers(transfers);
      setSqlVisas(visas);
      setSqlRestaurants(restaurants);
      setSqlBuildPackages(buildPkgs);
      setSqlCruises(cruises);
      setSqlDestinations(dests);
    });
    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // 1) HOTELS MODULE CONTENT (Live from SQL Server)
  // ==========================================
  if (activeTab === "HOTEL") {
    const dubaiStays = sqlHotels
      .filter((h) => (h.City || "").toLowerCase().includes("dubai"))
      .slice(0, 5)
      .map((h) => ({
        id: h.Id,
        title: h.Name,
        subtitle: h.Address || `${h.City}, ${h.Country}`,
        location: `${h.City}, ${h.Country}`,
        price: formatPrice(Number(h.PriceFrom || 0), (h.Currency || "INR") as CurrencyCode),
        rating: h.Rating || 4.8,
        stars: h.StarRating || "4★",
        reviews: h.ReviewsCount || 180,
        badge: h.Badge || "Featured Stay",
        image: h.Images?.[0] || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      }));

    const domesticStays = sqlHotels
      .filter((h) => !(h.City || "").toLowerCase().includes("dubai"))
      .slice(0, 6)
      .map((h) => ({
        id: h.Id,
        title: h.Name,
        subtitle: h.Address || `${h.City}, ${h.Country}`,
        location: `${h.City}, ${h.Country}`,
        price: formatPrice(Number(h.PriceFrom || 0), (h.Currency || "INR") as CurrencyCode),
        rating: h.Rating || 4.9,
        stars: h.StarRating || "5★",
        reviews: h.ReviewsCount || 240,
        badge: h.Badge || "Heritage & Island",
        image: h.Images?.[0] || "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
      }));

    const cityBuckets = new Map<string, { name: string; count: string; image: string }>();
    for (const h of sqlHotels) {
      if (!h.City) continue;
      if (!cityBuckets.has(h.City)) {
        const count = sqlHotels.filter((x) => x.City === h.City).length;
        cityBuckets.set(h.City, {
          name: h.City,
          count: `${count}+ Curated Stays`,
          image: h.Images?.[0] || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
        });
      }
    }
    for (const d of sqlDestinations) {
      if (d.name && !cityBuckets.has(d.name)) {
        cityBuckets.set(d.name, {
          name: d.name,
          count: d.duration || "Featured Destination",
          image: d.imageUrl || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
        });
      }
    }
    const topCities = Array.from(cityBuckets.values()).slice(0, 5);

    const videoStories = [
      {
        title: "Singapore & Malaysia Couple Trip",
        subtitle: "Experience the magic of twin destinations",
        image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=600&q=80",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-beautiful-resort-with-sea-and-swimming-pool-42521-large.mp4",
      },
      {
        title: "Dubai Group Tour Testimonial",
        subtitle: "Client review of 5D4N luxury package",
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-night-sky-above-a-modern-city-with-skyscrapers-43187-large.mp4",
      },
      {
        title: "Dubai Tour Package from India",
        subtitle: "Dubai Family Trip Client Review",
        image: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=600&q=80",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4",
      },
      {
        title: "Dubai Tour Package Customer Review",
        subtitle: "Desert safari and Burj Khalifa memories",
        image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80",
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-view-of-the-waterfall-in-the-forest-22134-large.mp4",
      },
    ];

    return (
      <div className="space-y-12">
        {/* Recent Search Card */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Your recent searches
            </h4>
            <span className="text-[11px] text-slate-400">Pick up where you left off</span>
          </div>
          <div
            onClick={() => onSelectCityFilter("Dubai")}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white hover:bg-slate-50 cursor-pointer transition-all border border-slate-200/70 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600 text-lg">
                📍
              </span>
              <div>
                <p className="font-extrabold text-sm text-slate-900">Dubai, United Arab Emirates</p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">28 Oct – 02 Nov 2026 • 2 Guests, 1 Room</p>
              </div>
            </div>
            <button
              type="button"
              className="text-xs font-bold px-3.5 py-1.5 rounded-lg text-white self-start sm:self-auto shadow-sm"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Search Again →
            </button>
          </div>
        </div>


        {/* Big Promo Brand Banner (Book Now, Pay Later) */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-600 via-blue-700 to-indigo-900 p-8 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 max-w-xl">
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white mb-3 backdrop-blur-sm">
              FLEXIBLE TRAVEL OPTIONS
            </span>
            <h3 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              BOOK NOW, <br />
              <span className="text-amber-300">PAY LATER</span>
            </h3>
            <p className="mt-2 text-sm sm:text-base text-sky-100 leading-relaxed">
              Plan your dream holiday today with flexible payment options, 100% verified hotels, and pure veg & Jain meal care.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectCityFilter("Dubai")}
                className="rounded-xl bg-amber-400 px-6 py-2.5 text-xs font-black text-slate-950 shadow-md hover:bg-amber-300 transition-all"
              >
                BOOK NOW →
              </button>
            </div>
          </div>
        </div>


        {/* Perfect Stays in Dubai City (5 Exact Hotels - Screenshot 2) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Perfect Stays in Dubai City
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Top rated luxury resorts & business stays with pure veg and Jain dining convenience
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/hotels")}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              View all stays →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {dubaiStays.map((stay) => (
              <div
                key={stay.id}
                onClick={() => router.push(`/hotels/${stay.id}`)}
                className="group rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer"
              >
                <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                  <img
                    src={stay.image}
                    alt={stay.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2 left-2 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-black text-amber-600 shadow">
                    ★ {stay.rating} ({stay.stars})
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWishlistToggle({
                        id: stay.id,
                        type: "hotel",
                        title: stay.title,
                        subtitle: stay.subtitle,
                        image: stay.image,
                        price: stay.price,
                        rating: stay.rating,
                        link: `/hotels/${stay.id}`,
                        location: stay.location,
                      });
                    }}
                    className={`absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                      isWishlisted(stay.id)
                        ? "bg-rose-500 text-white"
                        : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                    }`}
                    title={isWishlisted(stay.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(stay.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 group-hover:text-blue-600 line-clamp-1 transition-colors">
                      {stay.title}
                    </h4>
                    <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{stay.subtitle}</p>
                    <p className="text-[10px] text-slate-400 mt-1">📍 {stay.location}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 block font-medium">From</span>
                      <span className="text-xs font-black text-slate-900">{stay.price}</span>
                    </div>
                    <span className="text-[11px] font-bold text-blue-600 group-hover:underline">View →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Royal Indian Heritage Stays & Luxury Palaces (Goa & Kashmir) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Royal Indian Heritage Stays & Palaces
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Exquisite lakeside retreats and private beachfront sanctuaries in Srinagar & South Goa with Jain dining
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/hotels")}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Explore all 8 hotels →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {domesticStays.map((stay) => (
              <div
                key={stay.id}
                onClick={() => router.push(`/hotels/${stay.id}`)}
                className="group rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer"
              >
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={stay.image}
                    alt={stay.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2 left-2 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-black text-amber-600 shadow">
                    ★ {stay.rating} ({stay.stars})
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWishlistToggle({
                        id: stay.id,
                        type: "hotel",
                        title: stay.title,
                        subtitle: stay.subtitle,
                        image: stay.image,
                        price: stay.price,
                        rating: stay.rating,
                        link: `/hotels/${stay.id}`,
                        location: stay.location,
                      });
                    }}
                    className={`absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                      isWishlisted(stay.id)
                        ? "bg-rose-500 text-white"
                        : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                    }`}
                    title={isWishlisted(stay.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(stay.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-blue-600 line-clamp-1 transition-colors">
                      {stay.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{stay.subtitle}</p>
                    <p className="text-[10px] text-slate-400 mt-1">📍 {stay.location}</p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 block font-medium">Starting from</span>
                      <span className="text-xs sm:text-sm font-black text-slate-900">{stay.price} <span className="text-[10px] font-normal text-slate-400">/night</span></span>
                    </div>
                    <span className="text-xs font-bold text-blue-600 group-hover:underline">View Hotel →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dual Promotional Cards (International & Domestic Holidays) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            onClick={() => router.push("/packages")}
            className="group relative h-48 sm:h-56 overflow-hidden rounded-3xl bg-slate-900 cursor-pointer shadow-md"
          >
            <img
              src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80"
              alt="International Holidays"
              className="h-full w-full object-cover opacity-65 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-6 flex flex-col justify-end">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400">
                Exclusive Deals
              </span>
              <h4 className="text-xl sm:text-2xl font-black text-white">INTERNATIONAL HOLIDAYS</h4>
              <p className="text-xs text-slate-200 mt-0.5">Dubai, Singapore, Bali, Thailand & Maldives</p>
              <div className="mt-3">
                <span className="inline-block rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-extrabold text-slate-950 shadow">
                  BOOK NOW →
                </span>
              </div>
            </div>
          </div>

          <div
            onClick={() => router.push("/packages")}
            className="group relative h-48 sm:h-56 overflow-hidden rounded-3xl bg-slate-900 cursor-pointer shadow-md"
          >
            <img
              src="https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80"
              alt="Domestic Holidays"
              className="h-full w-full object-cover opacity-65 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-6 flex flex-col justify-end">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                Incredible India
              </span>
              <h4 className="text-xl sm:text-2xl font-black text-white">DOMESTIC HOLIDAYS</h4>
              <p className="text-xs text-slate-200 mt-0.5">Kashmir, Kerala, Goa, Himachal & Rajasthan</p>
              <div className="mt-3">
                <span className="inline-block rounded-xl bg-emerald-400 px-4 py-1.5 text-xs font-extrabold text-slate-950 shadow">
                  BOOK NOW →
                </span>
              </div>
            </div>
          </div>
        </div>


        {/* Find Top Stays in Cities */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Find Top Stays in Cities
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Browse popular travel destinations with direct wholesale rates
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {topCities.map((city) => (
              <div
                key={city.name}
                onClick={() => router.push(`/hotels?destination=${encodeURIComponent(city.name)}`)}
                className="group relative h-40 rounded-2xl overflow-hidden cursor-pointer shadow-sm border border-slate-200/80 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <img
                  src={city.image}
                  alt={city.name}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-[0.82]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 flex flex-col justify-end text-white">
                  <h4 className="font-extrabold text-sm">{city.name}</h4>
                  <p className="text-[11px] text-slate-300 font-medium">{city.count}</p>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Watch Top Travel Experiences (Matching Screenshot 2) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Watch Top Travel Experiences
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Real customer video reviews and holiday moments with GujjuTours
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {videoStories.map((v, i) => (
              <div
                key={i}
                onClick={() => setActiveVideoModal(v)}
                className="group relative h-64 rounded-2xl overflow-hidden bg-slate-900 shadow-md cursor-pointer border border-slate-200/60 transition-all hover:scale-[1.02] hover:shadow-xl"
              >
                <img src={v.image} alt={v.title} className="h-full w-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-4 flex flex-col justify-between">
                  <div className="self-end h-9 w-9 rounded-full bg-white/25 hover:bg-white/40 backdrop-blur-md flex items-center justify-center text-white text-xs shadow-md transition-all">
                    ▶
                  </div>
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-sky-500/80 text-white text-[9px] font-bold uppercase tracking-wider mb-1">
                      Live Video Review
                    </span>
                    <h5 className="font-extrabold text-xs sm:text-sm text-white line-clamp-2">{v.title}</h5>
                    <p className="text-[10px] text-slate-300 line-clamp-1 mt-0.5">{v.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Video Player Modal */}
        {activeVideoModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setActiveVideoModal(null)}
          >
            <div
              className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-950 shadow-2xl border border-white/20"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white">
                <div>
                  <h4 className="font-bold text-sm sm:text-base">{activeVideoModal.title}</h4>
                  <p className="text-xs text-slate-400">{activeVideoModal.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideoModal(null)}
                  className="rounded-full bg-white/10 hover:bg-white/20 p-2 text-white text-sm"
                >
                  ✕
                </button>
              </div>
              <div className="relative aspect-video w-full bg-black">
                <video
                  src={activeVideoModal.videoUrl}
                  autoPlay
                  controls
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // 2) TOUR MODULE CONTENT (Screenshot 1: Cleaned of all white boxes & duplicate items)
  // ==========================================
  if (activeTab === "TOUR") {
    const countries = [
      "All",
      ...Array.from(new Set(sqlTours.map((t) => t.Country).filter(Boolean))),
    ];

    const destCityList = sqlDestinations.map((d) => ({
      title: `Things to do in ${d.name}`,
      city: d.name,
      image: d.imageUrl || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
    }));
    const bestCities = destCityList.slice(0, 6);

    const filteredTours =
      selectedTourCountry === "All"
        ? sqlTours
        : sqlTours.filter((t) => (t.Country || "").toLowerCase() === selectedTourCountry.toLowerCase());

    const mapTourCard = (t: TourDetail) => ({
      id: t.Id,
      title: t.Title,
      price: formatPrice(Number(t.Price || 0), (t.Currency || "INR") as CurrencyCode),
      rating: t.Rating || 4.9,
      badge: t.Category || "Featured Tour",
      tag: t.Category || "Sightseeing",
      image: t.Images?.[0] || "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=600&q=80",
      city: t.City,
    });

    const topWorldwideTours = filteredTours.slice(0, 4).map(mapTourCard);

    const dubaiSpotlights = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("dubai"))
      .slice(0, 3)
      .map(mapTourCard);

    const singaporeSpotlights = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("singapore") || (t.Country || "").toLowerCase().includes("singapore"))
      .slice(0, 3)
      .map(mapTourCard);

    const baliSpotlights = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("bali") || (t.Country || "").toLowerCase().includes("indonesia"))
      .slice(0, 3)
      .map(mapTourCard);

    const indiaSpotlights = sqlTours
      .filter((t) => (t.Country || "").toLowerCase() === "india")
      .slice(0, 3)
      .map(mapTourCard);

    return (
      <div className="space-y-12">
        {/* Country Filter Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 no-scrollbar">
          {countries.map((c) => {
            const isSelected = selectedTourCountry === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedTourCountry(c)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-all shadow-sm ${
                  isSelected
                    ? "text-white shadow"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
                style={isSelected ? { backgroundColor: resolvedPrimary } : undefined}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* Best Cities to Visit */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Best Cities to Visit
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Top worldwide holiday destinations handpicked for families and culture lovers
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {bestCities.map((item) => (
              <div
                key={item.city}
                onClick={() => onSelectCityFilter(item.city)}
                className="group relative h-40 rounded-2xl overflow-hidden cursor-pointer shadow-sm border border-slate-200/80 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-[0.82]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 flex flex-col justify-end text-white">
                  <h4 className="font-extrabold text-xs sm:text-sm leading-tight">{item.title}</h4>
                  <p className="text-[10px] text-slate-300 font-medium mt-0.5">{item.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Top Things To Do Worldwide (4 Distinct Unique Tours) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Top Things To Do Worldwide
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Iconic safaris, observation decks, island adventures and guided sightseeing
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topWorldwideTours.map((tour) => (
              <div
                key={tour.id}
                onClick={() => router.push(`/tours/${tour.id}`)}
                className="group rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm hover:shadow-lg cursor-pointer transition-all duration-300 flex flex-col justify-between"
              >
                <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                  <img
                    src={tour.image}
                    alt={tour.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span
                    className="absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow-md uppercase tracking-wider"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    {tour.badge}
                  </span>
                  <span className="absolute top-2.5 right-2.5 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-black text-amber-600 shadow">
                    ★ {tour.rating}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWishlistToggle({
                        id: tour.id,
                        type: "tour",
                        title: tour.title,
                        subtitle: tour.city,
                        image: tour.image,
                        price: tour.price,
                        rating: tour.rating,
                        link: `/tours/${tour.id}`,
                        location: tour.city,
                      });
                    }}
                    className={`absolute bottom-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                      isWishlisted(tour.id)
                        ? "bg-rose-500 text-white"
                        : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                    }`}
                    title={isWishlisted(tour.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill={isWishlisted(tour.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {tour.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{tour.city}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-900">{tour.price}</span>
                    <button
                      type="button"
                      onClick={() => router.push(`/tours/${tour.id}`)}
                      className="rounded-lg px-2.5 py-1 text-xs font-bold text-white shadow-sm hover:opacity-95"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      Book Tour
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Things to do in Dubai (No outer white box or lines) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🏙️</span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Things to Do in Dubai
              </h3>
            </div>
            <button
              type="button"
              onClick={() => router.push("/tours")}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Explore Dubai →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {dubaiSpotlights.map((spot) => (
              <div
                key={spot.id}
                onClick={() => router.push(`/tours/${spot.id}`)}
                className="group flex gap-3 p-3 rounded-2xl bg-white border border-slate-200/70 shadow-sm hover:shadow-md cursor-pointer transition-all"
              >
                <img
                  src={spot.image}
                  alt={spot.title}
                  className="h-16 w-20 rounded-xl object-cover group-hover:scale-105 transition-transform shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-sky-600 uppercase tracking-wider">{spot.tag}</span>
                    <h5 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                      {spot.title}
                    </h5>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs font-black text-slate-900">{spot.price}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWishlistToggle({
                          id: spot.id,
                          type: "tour",
                          title: spot.title,
                          subtitle: spot.tag,
                          image: spot.image,
                          price: spot.price,
                          link: `/tours/${spot.id}`,
                        });
                      }}
                      className={`flex h-6 w-6 items-center justify-center rounded-full transition-all ${
                        isWishlisted(spot.id) ? "text-rose-600 bg-rose-50" : "text-slate-400 hover:text-rose-500 hover:bg-slate-100"
                      }`}
                      title={isWishlisted(spot.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(spot.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Must-Do Activities in Singapore (No outer white box or lines) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🦁</span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Must-Do Activities in Singapore
              </h3>
            </div>
            <button
              type="button"
              onClick={() => router.push("/tours")}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Explore Singapore →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {singaporeSpotlights.map((spot) => (
              <div
                key={spot.id}
                onClick={() => router.push(`/tours/${spot.id}`)}
                className="group flex gap-3 p-3 rounded-2xl bg-white border border-slate-200/70 shadow-sm hover:shadow-md cursor-pointer transition-all"
              >
                <img
                  src={spot.image}
                  alt={spot.title}
                  className="h-16 w-20 rounded-xl object-cover group-hover:scale-105 transition-transform shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">{spot.tag}</span>
                    <h5 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                      {spot.title}
                    </h5>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs font-black text-slate-900">{spot.price}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWishlistToggle({
                          id: spot.id,
                          type: "tour",
                          title: spot.title,
                          subtitle: spot.tag,
                          image: spot.image,
                          price: spot.price,
                          link: `/tours/${spot.id}`,
                        });
                      }}
                      className={`flex h-6 w-6 items-center justify-center rounded-full transition-all ${
                        isWishlisted(spot.id) ? "text-rose-600 bg-rose-50" : "text-slate-400 hover:text-rose-500 hover:bg-slate-100"
                      }`}
                      title={isWishlisted(spot.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(spot.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Island Adventures in Bali (No outer white box or lines) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🌴</span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Island Adventures in Bali
              </h3>
            </div>
            <button
              type="button"
              onClick={() => router.push("/tours")}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Explore Bali →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {baliSpotlights.map((spot) => (
              <div
                key={spot.id}
                onClick={() => router.push(`/tours/${spot.id}`)}
                className="group flex gap-3 p-3 rounded-2xl bg-white border border-slate-200/70 shadow-sm hover:shadow-md cursor-pointer transition-all"
              >
                <img
                  src={spot.image}
                  alt={spot.title}
                  className="h-16 w-20 rounded-xl object-cover group-hover:scale-105 transition-transform shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">{spot.tag}</span>
                    <h5 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                      {spot.title}
                    </h5>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs font-black text-slate-900">{spot.price}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWishlistToggle({
                          id: spot.id,
                          type: "tour",
                          title: spot.title,
                          subtitle: spot.tag,
                          image: spot.image,
                          price: spot.price,
                          link: `/tours/${spot.id}`,
                        });
                      }}
                      className={`flex h-6 w-6 items-center justify-center rounded-full transition-all ${
                        isWishlisted(spot.id) ? "text-rose-600 bg-rose-50" : "text-slate-400 hover:text-rose-500 hover:bg-slate-100"
                      }`}
                      title={isWishlisted(spot.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(spot.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Incredible India Holiday Highlights */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🦚</span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Incredible India Domestic Experiences
              </h3>
            </div>
            <button
              type="button"
              onClick={() => router.push("/tours")}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Explore India →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {indiaSpotlights.map((spot) => (
              <div
                key={spot.id}
                onClick={() => router.push(`/tours/${spot.id}`)}
                className="group flex gap-3 p-3 rounded-2xl bg-white border border-slate-200/70 shadow-sm hover:shadow-md cursor-pointer transition-all"
              >
                <img
                  src={spot.image}
                  alt={spot.title}
                  className="h-16 w-20 rounded-xl object-cover group-hover:scale-105 transition-transform shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">{spot.tag}</span>
                    <h5 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                      {spot.title}
                    </h5>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs font-black text-slate-900">{spot.price}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWishlistToggle({
                          id: spot.id,
                          type: "tour",
                          title: spot.title,
                          subtitle: spot.tag,
                          image: spot.image,
                          price: spot.price,
                          link: `/tours/${spot.id}`,
                        });
                      }}
                      className={`flex h-6 w-6 items-center justify-center rounded-full transition-all ${
                        isWishlisted(spot.id) ? "text-rose-600 bg-rose-50" : "text-slate-400 hover:text-rose-500 hover:bg-slate-100"
                      }`}
                      title={isWishlisted(spot.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(spot.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }

  // ==========================================
  // 3) PACKAGE MODULE CONTENT (Screenshot 1: 100% Unique destinations & packages)
  // ==========================================
  if (activeTab === "PACKAGE") {
    const mapPackageEscape = (p: PackageDetail) => ({
      pkgId: p.Id,
      name: p.Destinations?.[0] || p.Title,
      subtitle: p.Subtitle || `${p.DurationDays}D / ${p.DurationNights}N`,
      image: p.Images?.[0] || "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80",
    });

    const scenicEscapes = sqlPackages.slice(0, 6).map(mapPackageEscape);

    const spiritualEscapes = (
      sqlPackages.filter((p) =>
        p.Destinations?.some((d) => /kashmir|kerala|rajasthan|india/i.test(d))
      ).length > 0
        ? sqlPackages.filter((p) =>
            p.Destinations?.some((d) => /kashmir|kerala|rajasthan|india/i.test(d))
          )
        : sqlPackages
    )
      .slice(0, 6)
      .map(mapPackageEscape);

    const visaFreeEscapes = (
      sqlPackages.filter((p) =>
        p.Destinations?.some((d) => /bali|thailand|singapore|malaysia|maldives|vietnam|dubai/i.test(d))
      ).length > 0
        ? sqlPackages.filter((p) =>
            p.Destinations?.some((d) => /bali|thailand|singapore|malaysia|maldives|vietnam|dubai/i.test(d))
          )
        : sqlPackages
    )
      .slice(0, 6)
      .map(mapPackageEscape);

    return (
      <div className="space-y-12">
        {/* Dubai Budget Escape Promo Banner */}
        <div
          onClick={() => router.push("/packages/pkg-dubai-grand-delight")}
          className="group relative overflow-hidden rounded-3xl bg-slate-900 cursor-pointer shadow-xl border border-slate-800"
        >
          <img
            src="https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80"
            alt="Dubai Grand Escape"
            className="h-64 sm:h-72 w-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent p-6 sm:p-10 flex flex-col justify-center">
            <div className="max-w-md">
              <span className="inline-block rounded-full bg-amber-400 px-3 py-1 text-[11px] font-black text-slate-900 uppercase tracking-wider mb-2">
                Exclusive Holiday Deal
              </span>
              <h3 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                Dubai Grand Escape <span className="text-amber-400">5 Days</span>
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-200">
                ✓ Smart Travel. Big Memories. Experience Dubai with Desert Safari, Marina Dhow Cruise & 4★ Hotel.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/packages/pkg-dubai-grand-delight")}
                  className="rounded-xl px-5 py-2.5 text-xs font-black text-white shadow-lg transition-transform group-hover:scale-105"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  Explore Now »
                </button>
              </div>
            </div>
          </div>
        </div>


        {/* Explore Scenic Escapes Across India & Beyond */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Explore Scenic Escapes Across India & Beyond
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Special offers on top mountain, beach, and nature destinations
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {scenicEscapes.map((esc) => (
              <div
                key={esc.name}
                onClick={() => router.push(`/packages/${esc.pkgId}`)}
                className="group relative h-48 rounded-2xl overflow-hidden cursor-pointer shadow-sm border border-slate-200/80 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <img
                  src={esc.image}
                  alt={esc.name}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-[0.85]"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleWishlistToggle({
                      id: esc.pkgId,
                      type: "package",
                      title: `${esc.name} Holiday Package`,
                      subtitle: esc.subtitle,
                      image: esc.image,
                      link: `/packages/${esc.pkgId}`,
                    });
                  }}
                  className={`absolute top-2 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                    isWishlisted(esc.pkgId) ? "bg-rose-500 text-white" : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                  }`}
                  title={isWishlisted(esc.pkgId) ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(esc.pkgId) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </button>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3.5 flex flex-col justify-end text-white">
                  <h4 className="font-extrabold text-sm">{esc.name}</h4>
                  <p className="text-[10px] text-slate-300 font-medium">{esc.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Spiritual Escapes at Best Prices */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Spiritual Escapes at Best Prices
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Book your pilgrimage tour with exclusive pure veg and senior-friendly arrangements
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {spiritualEscapes.map((sp) => (
              <div
                key={sp.name}
                onClick={() => router.push(`/packages?destination=${encodeURIComponent(sp.name)}`)}
                className="group relative h-48 rounded-2xl overflow-hidden cursor-pointer shadow-sm border border-slate-200/80 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <img
                  src={sp.image}
                  alt={sp.name}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-[0.85]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3.5 flex flex-col justify-end text-white">
                  <h4 className="font-extrabold text-xs sm:text-sm leading-tight">{sp.name}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Discover Visa-Free Escapes */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Discover Visa-Free Escapes
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Stunning international destinations with hassle-free entry for Indian passport holders
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {visaFreeEscapes.map((vf) => (
              <div
                key={vf.name}
                onClick={() => router.push(`/packages/${vf.pkgId}`)}
                className="group relative h-48 rounded-2xl overflow-hidden cursor-pointer shadow-sm border border-slate-200/80 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <img
                  src={vf.image}
                  alt={vf.name}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-[0.85]"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleWishlistToggle({
                      id: vf.pkgId,
                      type: "package",
                      title: `${vf.name} Visa-Free Vacation`,
                      subtitle: "Visa-Free Entry",
                      image: vf.image,
                      link: `/packages/${vf.pkgId}`,
                    });
                  }}
                  className={`absolute top-2 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                    isWishlisted(vf.pkgId) ? "bg-rose-500 text-white" : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                  }`}
                  title={isWishlisted(vf.pkgId) ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(vf.pkgId) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </button>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3.5 flex flex-col justify-end text-white">
                  <h4 className="font-extrabold text-sm">{vf.name}</h4>
                  <p className="text-[10px] text-emerald-400 font-bold">Visa-Free Entry</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }


  // ==========================================
  // 5) FLIGHT MODULE CONTENT
  // ==========================================
  if (activeTab === "FLIGHT") {
    const popularRoutes = sqlFlights.slice(0, 6).map((f) => ({
      id: f.Id || f.id,
      from: f.OriginCity || f.originCity,
      to: f.DestinationCity || f.destinationCity,
      time: `${f.Stops || "Non-stop"} • ${f.Duration || ""}`,
      price: formatPrice(Number(f.Price || 0), f.Currency || "INR"),
      airline: f.Airline || f.airline || "Airline",
      image: f.AirlineLogo || f.Image || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
    }));

    return (
      <div className="space-y-12">
        {/* Flight Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-sky-950 to-blue-900 p-8 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block rounded-full bg-sky-400/20 px-3 py-1 text-xs font-bold text-sky-300 border border-sky-400/30 mb-3">
              OFFICIAL WHOLESALE AIRFARES
            </span>
            <h3 className="text-3xl sm:text-5xl font-black tracking-tight">
              Fly Worldwide with GujjuTours
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed">
              Instant PNR booking, zero hidden fees, special group fares, and guaranteed Hindu Vegetarian / Jain meal pre-booking on all international carriers.
            </p>
          </div>
        </div>


        {/* Popular Routes */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Popular Non-Stop Flight Routes
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Best airline fares from Gujarat and top Indian metropolitan airports
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularRoutes.map((rt, idx) => (
              <div
                key={idx}
                onClick={() => router.push("/flights")}
                className="group p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md cursor-pointer transition-all flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                    <span>{rt.from}</span>
                    <span className="text-blue-500">➔</span>
                    <span>{rt.to}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{rt.time} • {rt.airline}</p>
                  <p className="text-xs font-black text-blue-600 mt-2">{rt.price}</p>
                </div>
                <div className="h-12 w-12 rounded-xl overflow-hidden shrink-0">
                  <img src={rt.image} alt={rt.to} className="h-full w-full object-cover group-hover:scale-110 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }

  // ==========================================
  // 6) TRANSFER MODULE CONTENT
  // ==========================================
  if (activeTab === "TRANSFER") {
    const airportTransfers = sqlTransfers.slice(0, 4).map((t) => {
      const baseVeh = t.VehicleTypes?.[0];
      return {
        id: t.Id,
        name: t.Title,
        vehicle: baseVeh?.VehicleModel || t.Route || "Private Chauffeur Vehicle",
        price: formatPrice(Number(baseVeh?.Price || 1800), (baseVeh?.Currency || "INR") as CurrencyCode),
        image: t.Images?.[0] || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
        city: t.City,
      };
    });

    return (
      <div className="space-y-12">
        {/* Transfer Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-zinc-900 to-amber-950 p-8 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-400/30 mb-3">
              PRIVATE CHAUFFEURS & AIRPORT CARS
            </span>
            <h3 className="text-3xl sm:text-5xl font-black tracking-tight">
              Airport & Intercity Transfers
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed">
              Arrive relaxed. Courteous English and Hindi speaking drivers, sanitized luxury AC vehicles, and complimentary flight delay tracking.
            </p>
          </div>
        </div>


        {/* Airport Transfers Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Most Booked Airport Transfers
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Direct chauffeur meet & greet at arrival gates with name sign assistance
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {airportTransfers.map((trf) => (
              <div
                key={trf.id}
                onClick={() => router.push(`/transfers/${trf.id}`)}
                className="group rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm hover:shadow-lg cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                  <img src={trf.image} alt={trf.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                  <span className="absolute top-2.5 right-2.5 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-black text-slate-900 shadow">
                    {trf.price}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWishlistToggle({
                        id: trf.id,
                        type: "transfer",
                        title: trf.name,
                        subtitle: trf.vehicle,
                        image: trf.image,
                        price: trf.price,
                        link: `/transfers/${trf.id}`,
                        location: trf.city,
                      });
                    }}
                    className={`absolute bottom-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                      isWishlisted(trf.id) ? "bg-rose-500 text-white" : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                    }`}
                    title={isWishlisted(trf.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(trf.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                      {trf.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1">{trf.vehicle}</p>
                  </div>
                  <span className="mt-3 text-xs font-bold text-blue-600 group-hover:underline">
                    Book Transfer →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }

  // ==========================================
  // 7) VISA MODULE CONTENT
  // ==========================================
  if (activeTab === "VISA") {
    const visaCountries = sqlVisas.slice(0, 5).map((v) => {
      const baseType = v.VisaTypes?.[0];
      return {
        id: v.Id,
        name: v.Title,
        time: baseType?.ProcessingTime || "2 to 4 Working Days",
        price: formatPrice(Number(baseType?.Fees || 2900), (baseType?.Currency || "INR") as CurrencyCode),
        badge: `${v.SuccessRate || 99}% Approval`,
        image: v.HeroImage || "https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=1200&q=80",
        city: v.Country,
      };
    });

    return (
      <div className="space-y-12">
        {/* Visa Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950 via-sky-900 to-indigo-950 p-8 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-400/30 mb-3">
              99.4% VISA APPROVAL RATE
            </span>
            <h3 className="text-3xl sm:text-5xl font-black tracking-tight">
              Fast, Paperless Tourist Visas
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed">
              No embassy visits or tedious physical queues. Submit your documents conveniently over WhatsApp, receive expert pre-screening, and download verified e-visas fast.
            </p>
          </div>
        </div>


        {/* Visas Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Most Popular Tourist Visas for Indian Travelers
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Official electronic travel authorizations with verified turnaround times
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {visaCountries.map((visa) => (
              <div
                key={visa.id}
                onClick={() => router.push(`/visas/${visa.id}`)}
                className="group rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm hover:shadow-lg cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                  <img src={visa.image} alt={visa.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                  <span className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-[9px] font-black text-white shadow" style={{ backgroundColor: resolvedPrimary }}>
                    {visa.badge}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWishlistToggle({
                        id: visa.id,
                        type: "visa",
                        title: visa.name,
                        subtitle: visa.time,
                        image: visa.image,
                        price: visa.price,
                        link: `/visas/${visa.id}`,
                        location: visa.city,
                      });
                    }}
                    className={`absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                      isWishlisted(visa.id) ? "bg-rose-500 text-white" : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                    }`}
                    title={isWishlisted(visa.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(visa.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 group-hover:text-blue-600 line-clamp-1">
                      {visa.name}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">⏱️ {visa.time}</p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-black text-slate-900">{visa.price}</span>
                    <span className="text-[11px] font-bold text-blue-600">Apply →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }

  // ==========================================
  // 8) RESTAURANT MODULE CONTENT (gujjutours.com/en/restaurants)
  // ==========================================
  if (activeTab === "RESTAURANT") {
    const dubaiRestaurants = sqlRestaurants.slice(0, 5).map((r) => ({
      id: r.Id,
      name: r.Name,
      cuisine: r.Cuisine,
      rating: r.Rating || 4.8,
      reviews: r.ReviewsCount || 280,
      badge: r.PriceLevel || "Pure Veg & Jain",
      city: `${r.City}, ${r.Country}`,
      price: r.PriceLevel || "Pure Veg Dining",
      image: r.Images?.[0] || "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=1200&q=80",
      tag: r.Features?.[0] || "Pure Veg",
    }));

    return (
      <div className="space-y-12">
        {/* Restaurant Banner (gujjutours.com/en/restaurants) */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-950 via-orange-950 to-red-950 p-8 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-400/30 mb-3">
              100% PURE VEG & JAIN DINING GUARANTEE
            </span>
            <h3 className="text-3xl sm:text-5xl font-black tracking-tight">
              Delicious Home Flavors Worldwide
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed">
              Never worry about finding authentic vegetarian or Jain food abroad! Enjoy unlimited Gujarati Thalis, Kathiyawadi dining, hot farsan, and strict satvik preparations in Dubai, Thailand, Singapore, and Bali.
            </p>
          </div>
        </div>


        {/* Featured Restaurants */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Top Pure Veg & Jain Restaurants in Dubai & Asia
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Loved by Gujarati families for authentic thalis, sweets, and warm Indian hospitality
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {dubaiRestaurants.map((rest) => (
              <div
                key={rest.id}
                onClick={() => router.push(`/restaurants/${rest.id}`)}
                className="group relative h-48 rounded-2xl overflow-hidden cursor-pointer shadow-sm border border-slate-200/80 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <img
                  src={rest.image}
                  alt={rest.name}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-[0.85]"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleWishlistToggle({
                      id: rest.id,
                      type: "restaurant",
                      title: rest.name,
                      subtitle: rest.cuisine,
                      image: rest.image,
                      price: rest.price,
                      rating: rest.rating,
                      link: `/restaurants/${rest.id}`,
                      location: (rest as any).area || rest.city,
                    });
                  }}
                  className={`absolute top-2 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                    isWishlisted(rest.id) ? "bg-rose-500 text-white" : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                  }`}
                  title={isWishlisted(rest.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill={isWishlisted(rest.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </button>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 flex flex-col justify-end text-white">
                  <span className="text-[9px] font-bold text-amber-400 uppercase tracking-wider">{rest.tag}</span>
                  <h4 className="font-extrabold text-xs sm:text-sm leading-tight">{rest.name}</h4>
                  <p className="text-[10px] text-slate-300">{(rest as any).area || rest.city}</p>
                  <p className="text-[11px] font-extrabold text-amber-300 mt-1">{rest.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }

  // ==========================================
  // 9) BUILD PACKAGE MODULE CONTENT
  // ==========================================
  if (activeTab === "BUILDPACKAGE") {
    const packageCombos = sqlBuildPackages.slice(0, 4).map((p) => ({
      id: p.Id || p.id,
      title: p.Title || p.title,
      desc: p.Subtitle || p.subtitle || `${p.IncludedHotel} + ${p.IncludedFlight}`,
      price: formatPrice(Number(p.FinalPrice ?? p.finalPrice ?? 0), p.Currency || "INR"),
      save: `Save ${p.DiscountPercentage ?? 20}%`,
      image: p.Images?.[0] || p.images?.[0] || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
    }));

    return (
      <div className="space-y-12">
        {/* Build Package Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-950 to-purple-950 p-8 sm:p-12 text-white shadow-xl">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block rounded-full bg-purple-400/20 px-3 py-1 text-xs font-bold text-purple-300 border border-purple-400/30 mb-3">
              TAILOR-MADE CUSTOM HOLIDAYS
            </span>
            <h3 className="text-3xl sm:text-5xl font-black tracking-tight">
              Build Your Dream Holiday in 4 Easy Steps
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed">
              Combine luxury hotels, return flights, private chauffeurs, signature sightseeing, and pure veg meal plans with up to 25% bundle savings.
            </p>
            <div className="mt-6">
              <Link
                href="/build-package"
                className="inline-block rounded-xl px-5 py-2.5 text-xs font-black text-white shadow-lg transition-transform hover:scale-105"
                style={{ backgroundColor: resolvedPrimary }}
              >
                + Start Custom Package Builder
              </Link>
            </div>
          </div>
        </div>


        {/* Trending Custom Combos */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Trending Custom Package Blueprints
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Popular pre-configured packages ready for one-click customization
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {packageCombos.map((combo, idx) => (
              <div
                key={idx}
                className="group rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                  <img src={combo.image} alt={combo.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                  <span className="absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[10px] font-black text-white shadow bg-emerald-500">
                    {combo.save}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                      {combo.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{combo.desc}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-black text-slate-900">{combo.price}</span>
                    <Link
                      href="/build-package"
                      className="px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-sm"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      Customize →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }

  // ==========================================
  // 10) CRUISES MODULE CONTENT
  // ==========================================
  if (activeTab === "CRUISE") {
    const cruiseItems = sqlCruises.slice(0, 6).map((c) => ({
      id: c.Id || c.id,
      title: c.Title || c.title,
      subtitle: c.Subtitle || c.subtitle || c.CruiseLine || "Ocean Cruise",
      nights: `${c.DurationNights ?? c.durationNights ?? 4} Nights`,
      price: formatPrice(Number(c.Price ?? c.price ?? 0), c.Currency || "INR"),
      badge: c.Badge || c.badge || "Luxury Sailing",
      rating: c.Rating || c.rating || 4.9,
      image: c.Images?.[0] || c.images?.[0] || "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=800&q=80",
    }));

    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="rounded-full bg-sky-100 text-sky-800 text-[10px] font-bold px-2.5 py-0.5 uppercase tracking-wider">
              🚢 Ocean Liner Vacations
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Curated Cruise Sailings & Ocean Escapes
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              All meals, entertainment, casino lounge, and shore excursions included
            </p>
          </div>
          <Link
            href="/cruises"
            className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm inline-flex items-center gap-1.5 self-start sm:self-auto"
            style={{ backgroundColor: resolvedPrimary }}
          >
            <span>Explore All Cruises</span>
            <span>→</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cruiseItems.map((cr) => (
            <div
              key={cr.id}
              className="group rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <img src={cr.image} alt={cr.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-bold text-white">
                    {cr.nights}
                  </span>
                  <span className="absolute top-3 right-3 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-bold text-white">
                    {cr.badge}
                  </span>
                </div>
                <div className="p-5">
                  <div className="text-xs font-bold text-sky-700 mb-1">{cr.subtitle}</div>
                  <h4 className="font-extrabold text-slate-900 text-sm group-hover:text-sky-600 transition-colors">
                    {cr.title}
                  </h4>
                  <div className="mt-2 flex items-center gap-1 text-xs text-amber-500 font-bold">
                    <span>★ {cr.rating}</span>
                    <span className="text-slate-400 font-normal">• Verified Sailing</span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Starting From</span>
                  <span className="text-lg font-black text-slate-900">{cr.price}</span>
                  <span className="text-[10px] text-slate-400 block">/ guest</span>
                </div>
                <Link
                  href={`/cruises/${cr.id}`}
                  className="rounded-xl px-3.5 py-1.5 text-xs font-bold text-white shadow-sm inline-flex items-center gap-1"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  <span>Book Cabin</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
