"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getTours } from "@/lib/moduleDataService";
import type { TourDetail } from "@/data/detailedModuleData";

export default function ToursListingPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const [tours, setTours] = useState<TourDetail[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCity, setSelectedCity] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    let isMounted = true;
    getTours(brandKey || undefined)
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

  const cities = useMemo(() => {
    const list = Array.from(new Set(tours.map((t) => t.City))).filter(Boolean);
    return ["All", ...list];
  }, [tours]);

  const categories = useMemo(() => {
    const list = Array.from(new Set(tours.map((t) => t.Category))).filter(Boolean);
    return ["All", ...list];
  }, [tours]);

  const filteredTours = useMemo(() => {
    return tours.filter((t) => {
      if (selectedCity !== "All" && t.City.toLowerCase() !== selectedCity.toLowerCase()) return false;
      if (selectedCategory !== "All" && t.Category.toLowerCase() !== selectedCategory.toLowerCase()) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.Title.toLowerCase().includes(q) ||
          t.City.toLowerCase().includes(q) ||
          t.Subtitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tours, selectedCity, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Banner */}
      <div className="relative bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white">
        <div className="mx-auto max-w-6xl">
          <nav className="text-xs text-slate-400 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Tours & Activities</span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Curated Sightseeing, Desert Safaris & Day Tours
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Explore world-class desert adventures, observation decks, luxury yacht cruises, and theme parks with English & Gujarati guided assistance.
          </p>

          {/* Search Bar */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-2xl bg-white/10 p-3 backdrop-blur-md border border-white/15">
            <input
              type="text"
              placeholder="Search desert safari, Burj Khalifa, yacht cruise..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none"
            />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full rounded-xl bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm focus:outline-none"
            >
              {cities.map((c) => (
                <option key={c} value={c}>{c === "All" ? "All Cities" : c}</option>
              ))}
            </select>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat === "All" ? "All Categories" : cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Listing */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <p className="text-sm font-semibold text-slate-600">
            Showing <span className="font-bold text-slate-900">{filteredTours.length}</span> top experiences
          </p>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-white p-4 shadow-sm animate-pulse" />
            ))}
          </div>
        ) : filteredTours.length === 0 ? (
          <div className="mt-12 text-center py-16 bg-white rounded-3xl border border-slate-200">
            <span className="text-4xl">🧭</span>
            <h3 className="mt-3 text-lg font-bold text-slate-800">No tours found matching criteria</h3>
            <button
              type="button"
              onClick={() => {
                setSelectedCity("All");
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
            {filteredTours.map((tour) => (
              <div
                key={tour.Id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                  <img
                    src={tour.Images[0]}
                    alt={tour.Title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                    ⏱ {tour.Duration}
                  </div>
                  <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                    <span className="text-amber-500">★</span>
                    <span>{tour.Rating.toFixed(1)}</span>
                    <span className="text-slate-400 font-normal">({tour.ReviewsCount})</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="text-xs font-semibold text-slate-500">
                    📍 {tour.City}, {tour.Country}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {tour.Title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                    {tour.Subtitle}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tour.Highlights.slice(0, 2).map((h, idx) => (
                      <span key={idx} className="rounded-lg bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-100">
                        ✨ {h}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Price</span>
                      <span className="text-lg font-black text-slate-900">
                        {tour.Currency} {tour.Price.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-500"> / person</span>
                    </div>

                    <Link
                      href={`/tours/${tour.Id}`}
                      className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:scale-105"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      Book Tour
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
