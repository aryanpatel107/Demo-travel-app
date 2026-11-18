"use client";

import CrossSellBlock from "@/components/home/CrossSellBlock";
import ModuleHomePage from "@/components/home/ModuleHomePage";
import { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getCruises } from "@/lib/moduleDataService";
import { handleImageError, getModulePlaceholder } from "@/lib/images";

function CruisesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { branding, primaryColor, brandKey } = useAppConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice } = useLocalization();

  const destinationParam = searchParams.get("destination") || searchParams.get("search") || searchParams.get("city") || "";
  const departurePortParam = searchParams.get("departurePort") || searchParams.get("port") || "";
  const durationParam = searchParams.get("duration") || "";

  interface CruiseItem {
    Id?: string;
    id?: string;
    Title?: string;
    title?: string;
    Subtitle?: string;
    subtitle?: string;
    CruiseLine?: string;
    cruiseLine?: string;
    ShipName?: string;
    shipName?: string;
    DeparturePort?: string;
    departurePort?: string;
    Destination?: string;
    destination?: string;
    City?: string;
    city?: string;
    DurationDays?: number;
    durationDays?: number;
    DurationNights?: number;
    durationNights?: number;
    Price?: number;
    price?: number;
    PriceFrom?: number;
    priceFrom?: number;
    Currency?: string;
    currency?: string;
    Badge?: string;
    badge?: string;
    Rating?: number;
    rating?: number;
    ReviewsCount?: number;
    reviewsCount?: number;
    Images?: string[];
    images?: string[];
  }

  const [cruises, setCruises] = useState<CruiseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPort, setSelectedPort] = useState(() => departurePortParam || "All");
  const [selectedDuration, setSelectedDuration] = useState(() => durationParam || "All");
  const [searchQuery, setSearchQuery] = useState(() => destinationParam);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#0284c7";

  const hasActiveFilters = Boolean(
    (searchQuery && searchQuery.trim().length > 0) ||
    (selectedPort && selectedPort !== "All") ||
    (selectedDuration && selectedDuration !== "All") ||
    (searchParams.toString().length > 0)
  );

  useEffect(() => {
    let isMounted = true;
    getCruises(brandKey || "wanderly")
      .then((data) => {
        if (isMounted) {
          setCruises(data || []);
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

  const ports = useMemo(() => {
    const set = new Set<string>();
    cruises.forEach((c) => {
      if (c.DeparturePort) set.add(c.DeparturePort);
    });
    return ["All", ...Array.from(set)];
  }, [cruises]);

  const filteredCruises = useMemo(() => {
    return cruises.filter((c) => {
      const matchPort = selectedPort === "All" || c.DeparturePort?.toLowerCase().includes(selectedPort.toLowerCase());
      const matchDuration =
        selectedDuration === "All" ||
        (selectedDuration === "short" && (c.DurationNights || 3) <= 4) ||
        (selectedDuration === "long" && (c.DurationNights || 3) > 4);
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        c.Title?.toLowerCase().includes(q) ||
        c.ShipName?.toLowerCase().includes(q) ||
        c.DeparturePort?.toLowerCase().includes(q) ||
        c.Destination?.toLowerCase().includes(q) ||
        c.City?.toLowerCase().includes(q);

      return matchPort && matchDuration && matchSearch;
    });
  }, [cruises, selectedPort, selectedDuration, searchQuery]);

  if (!hasActiveFilters) {
    return <ModuleHomePage module="CRUISE" resolvedPrimary={resolvedPrimary} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-body">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-sky-900 via-blue-900 to-indigo-950 py-12 px-4 sm:px-6 lg:px-8 text-white shadow-md">
        <div className="mx-auto max-w-6xl">
          <nav className="text-xs text-sky-200 mb-2 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Cruises &amp; Ocean Voyages</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="rounded-full bg-sky-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-300 border border-sky-400/30">
                🚢 Premium Cruise Vacations
              </span>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-2 text-white">
                All-Inclusive Ocean &amp; Island Cruises
              </h1>
              <p className="text-xs sm:text-sm text-sky-100/80 mt-1 max-w-2xl">
                Experience world-class sailing across Singapore, Dubai Arabian Gulf, Goa &amp; Lakshadweep, and the Mediterranean with full dining and live entertainment.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-sky-100 border border-white/10">
                ⭐ {cruises.length} Curated Sailings Live
              </span>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="mt-8 rounded-2xl bg-white/10 backdrop-blur-md p-3 sm:p-4 border border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-sky-200 mb-1">
                Search Ships &amp; Destinations
              </label>
              <input
                type="text"
                placeholder="e.g. Dubai, Cordelia, Singapore..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none shadow-sm"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-sky-200 mb-1">
                Departure Port
              </label>
              <select
                value={selectedPort}
                onChange={(e) => setSelectedPort(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none shadow-sm"
              >
                {ports.map((port) => (
                  <option key={port} value={port}>{port === "All" ? "All Departure Ports" : port}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-sky-200 mb-1">
                Sailing Length
              </label>
              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none shadow-sm"
              >
                <option value="All">All Durations</option>
                <option value="short">Short Weekend Cruises (2–4 Nights)</option>
                <option value="long">Grand Voyages (5+ Nights)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Listing Grid */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200 animate-pulse space-y-3">
                <div className="h-48 w-full bg-slate-200 rounded-xl" />
                <div className="h-4 w-3/4 bg-slate-200 rounded" />
                <div className="h-4 w-1/2 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        ) : filteredCruises.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <span className="text-5xl">⚓</span>
            <h3 className="mt-3 text-lg font-bold text-slate-800">No Cruises Matching Filter</h3>
            <p className="mt-1 text-xs text-slate-500">Try selecting another departure port or clearing your search.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedPort("All");
                setSelectedDuration("All");
                setSearchQuery("");
                router.push("/cruises");
              }}
              className="mt-4 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCruises.map((cruise) => {
              const id = String(cruise.Id || cruise.id || "");
              const img = cruise.Images?.[0] || getModulePlaceholder("cruise");
              const isSaved = isWishlisted(id);
              const priceVal = Number(cruise.Price ?? cruise.PriceFrom ?? cruise.price ?? 0);

              return (
                <div
                  key={id}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-xl hover:-translate-y-1"
                >
                  <div>
                    {/* Cruise Card Image */}
                    <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                      <img
                        src={img}
                        alt={cruise.Title || "Cruise"}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => handleImageError(e, "cruise")}
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                        {cruise.DurationNights || 3} Nights • {cruise.CruiseLine || "Cruise"}
                      </span>
                      {cruise.Badge && (
                        <span className="absolute top-3 right-3 rounded-full bg-amber-500 text-white px-2.5 py-1 text-[10px] font-bold shadow-md">
                          {cruise.Badge}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          toggleItemWishlist({
                            id,
                            type: "tour",
                            title: cruise.Title || "Cruise Sailing",
                            subtitle: `${cruise.ShipName || "Cruise Ship"} • ${cruise.DeparturePort || "Port"}`,
                            image: img,
                            price: `${cruise.Currency || "₹"} ${priceVal.toLocaleString()}`,
                            rating: cruise.Rating,
                            link: `/cruises/${id}`,
                          })
                        }
                        className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-md transition hover:scale-110"
                        title={isSaved ? "Saved" : "Save to Wishlist"}
                      >
                        <span>{isSaved ? "❤️" : "🤍"}</span>
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <div className="flex items-center gap-1.5 text-xs text-sky-700 font-semibold mb-1">
                        <span>⚓ {cruise.ShipName || "Cruise Liner"}</span>
                        {cruise.DeparturePort && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span>{cruise.DeparturePort}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 group-hover:text-sky-600 transition-colors line-clamp-2">
                        {cruise.Title}
                      </h3>
                      {cruise.Subtitle && (
                        <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                          {cruise.Subtitle}
                        </p>
                      )}

                      {cruise.Rating !== undefined && cruise.Rating !== null && cruise.Rating > 0 && (
                        <div className="mt-3 flex items-center gap-1 text-xs font-bold text-amber-500">
                          <span>★ {Number(cruise.Rating).toFixed(1)}</span>
                          {cruise.ReviewsCount !== undefined && cruise.ReviewsCount !== null && cruise.ReviewsCount > 0 && (
                            <span className="text-slate-400 font-normal">({cruise.ReviewsCount} reviews)</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="p-5 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Starting From</span>
                      <span className="text-lg font-black text-slate-900">
                        {formatPrice(priceVal)}
                      </span>
                      <span className="text-[10px] text-slate-400 block">/ guest</span>
                    </div>

                    <Link
                      href={`/cruises/${id}`}
                      className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110 inline-flex items-center gap-1"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      <span>View Cabins</span>
                      <span>→</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <CrossSellBlock resolvedPrimary={resolvedPrimary} />
    </div>
  );
}

export default function CruisesListingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <CruisesContent />
    </Suspense>
  );
}
