"use client";

import CrossSellBlock from "@/components/home/CrossSellBlock";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getTransfers } from "@/lib/moduleDataService";
import type { TransferDetail } from "@/data/detailedModuleData";
import TransferCard from "@/components/transfers/TransferCard";
import TransferSkeletonCard from "@/components/transfers/TransferSkeletonCard";
import TransferSearchForm from "@/components/transfers/TransferSearchForm";
import ModuleHomePage from "@/components/home/ModuleHomePage";

function TransfersListingContent() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const searchParams = useSearchParams();

  const [transfers, setTransfers] = useState<TransferDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filters state initialized from searchParams
  const [pickup, setPickup] = useState(
    () => searchParams?.get("pickup") || searchParams?.get("from") || ""
  );
  const [drop, setDrop] = useState(
    () => searchParams?.get("drop") || searchParams?.get("dropoff") || searchParams?.get("destination") || searchParams?.get("search") || ""
  );
  const [date, setDate] = useState(
    () => searchParams?.get("date") || "2026-11-20"
  );
  const [time, setTime] = useState(
    () => searchParams?.get("time") || "10:00"
  );
  const [vehicleType, setVehicleType] = useState(
    () => searchParams?.get("vehicleType") || searchParams?.get("vehicle") || "All"
  );
  const [sortBy, setSortBy] = useState<"recommended" | "price-asc" | "price-desc" | "rating">("recommended");

  const resolvedPrimary = primaryColor || branding?.primaryColor || "#2563EB";

  // Load transfers from API
  useEffect(() => {
    let ignore = false;
    Promise.resolve().then(() => {
      if (!ignore) {
        setLoading(true);
        setError(null);
      }
    });
    getTransfers(brandKey || "travelpro")
      .then((data) => {
        if (!ignore) {
          setTransfers(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!ignore) {
          console.error("Failed to load transfers:", err);
          setError("Unable to load transfer routes right now. Please check your connection and retry.");
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [brandKey]);

  const loadTransfers = () => {
    setLoading(true);
    setError(null);
    getTransfers(brandKey || "travelpro")
      .then((data) => {
        setTransfers(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        console.error("Failed to load transfers:", err);
        setError("Unable to load transfer routes right now. Please check your connection and retry.");
        setLoading(false);
      });
  };

  // Filter transfers based on search inputs
  const filteredTransfers = useMemo(() => {
    let list = transfers.filter((t) => {
      // Pickup filter
      if (pickup && pickup !== "All") {
        const q = pickup.toLowerCase();
        const fromName = (t.From?.Name || t.from?.name || "").toLowerCase();
        const fromCity = (t.From?.City || t.from?.city || t.City || t.city || "").toLowerCase();
        const fromCode = (t.From?.Code || t.from?.code || "").toLowerCase();
        const title = (t.Title || t.title || "").toLowerCase();
        const route = (t.Route || t.route || "").toLowerCase();
        if (
          !fromName.includes(q) &&
          !fromCity.includes(q) &&
          !fromCode.includes(q) &&
          !title.includes(q) &&
          !route.includes(q)
        ) {
          return false;
        }
      }

      // Drop filter
      if (drop.trim()) {
        const q = drop.toLowerCase();
        const toName = (t.To?.Name || t.to?.name || "").toLowerCase();
        const toCity = (t.To?.City || t.to?.city || "").toLowerCase();
        const toCode = (t.To?.Code || t.to?.code || "").toLowerCase();
        const title = (t.Title || t.title || "").toLowerCase();
        const route = (t.Route || t.route || "").toLowerCase();
        if (
          !toName.includes(q) &&
          !toCity.includes(q) &&
          !toCode.includes(q) &&
          !title.includes(q) &&
          !route.includes(q)
        ) {
          return false;
        }
      }

      // Vehicle type filter
      if (vehicleType && vehicleType !== "All") {
        const vt = vehicleType.toLowerCase();
        const vehicles = t.VehicleTypes || t.vehicleTypes || [];
        const hasMatch = vehicles.some((v) => {
          const model = (v.VehicleModel || v.vehicleModel || "").toLowerCase();
          const cat = (v.Category || v.category || "").toLowerCase();
          if (vt === "sedan") {
            return cat.includes("sedan") || model.includes("sedan") || model.includes("dzire") || model.includes("camry") || model.includes("etios");
          }
          if (vt === "mpv") {
            return cat.includes("mpv") || cat.includes("suv") || model.includes("innova") || model.includes("hycross") || model.includes("crysta") || model.includes("ertiga") || model.includes("avanza");
          }
          if (vt === "van") {
            return cat.includes("van") || cat.includes("minibus") || model.includes("tempo") || model.includes("traveller") || model.includes("hiace") || model.includes("commuter");
          }
          if (vt === "luxury") {
            return cat.includes("luxury") || cat.includes("vip") || model.includes("mercedes") || model.includes("v-class") || model.includes("e-class") || model.includes("alphard");
          }
          return cat.includes(vt) || model.includes(vt);
        });
        if (!hasMatch) return false;
      }

      return true;
    });

    // Sorting
    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => {
        const priceA = Number(a.Price ?? a.price ?? a.VehicleTypes?.[0]?.Price ?? 0);
        const priceB = Number(b.Price ?? b.price ?? b.VehicleTypes?.[0]?.Price ?? 0);
        return priceA - priceB;
      });
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => {
        const priceA = Number(a.Price ?? a.price ?? a.VehicleTypes?.[0]?.Price ?? 0);
        const priceB = Number(b.Price ?? b.price ?? b.VehicleTypes?.[0]?.Price ?? 0);
        return priceB - priceA;
      });
    } else if (sortBy === "rating") {
      list = [...list].sort((a, b) => {
        const ratingA = Number(a.Rating ?? a.rating ?? 0);
        const ratingB = Number(b.Rating ?? b.rating ?? 0);
        return ratingB - ratingA;
      });
    }

    return list;
  }, [transfers, pickup, drop, vehicleType, sortBy]);

  // Categorize into Airport vs Intercity
  const airportTransfers = useMemo(() => {
    return filteredTransfers.filter(
      (t) => (t.TransferType || t.transferType || t.Type || t.type || "AIRPORT").toUpperCase() === "AIRPORT"
    );
  }, [filteredTransfers]);

  const intercityTransfers = useMemo(() => {
    return filteredTransfers.filter(
      (t) => (t.TransferType || t.transferType || t.Type || t.type || "AIRPORT").toUpperCase() === "INTERCITY"
    );
  }, [filteredTransfers]);

  const handleClearFilters = () => {
    setPickup("");
    setDrop("");
    setVehicleType("All");
  };

  const hasActiveFilters = Boolean(
    (pickup && pickup !== "All") || drop || (vehicleType && vehicleType !== "All")
  );

  if (!hasActiveFilters && (!searchParams || searchParams.toString().length === 0)) {
    return <ModuleHomePage module="TRANSFER" resolvedPrimary={resolvedPrimary} />;
  }

  return (
    <main
      className="min-h-screen bg-slate-50 text-slate-800"
      style={{ paddingBottom: "clamp(48px, 8vw, 96px)" }}
    >
      {/* Hero Header */}
      <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white shadow-md">
        <div className="mx-auto max-w-7xl">
          {/* Breadcrumb Navigation */}
          <nav className="text-xs text-slate-400 mb-4 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-white font-medium">Transfers</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md text-amber-400 mb-3 border border-white/10">
                <span>✈️</span>
                <span>Verified Chauffeur & Airport Fleet</span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
                Airport & Intercity Private Transfers
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Meet & greet at arrival gates, real-time flight tracking, 60 minutes complimentary airport wait time, clean sanitized AC vehicles, and 100% fixed prices with zero hidden tolls.
              </p>
            </div>

            {/* Feature Highlights Pills */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm self-start lg:self-auto">
              <div className="text-center px-3">
                <span className="block text-2xl font-black text-amber-400">60 Min</span>
                <span className="text-[11px] text-slate-300">Free Flight Wait</span>
              </div>
              <div className="h-8 w-px bg-white/20 hidden sm:block" />
              <div className="text-center px-3">
                <span className="block text-2xl font-black text-white">100%</span>
                <span className="text-[11px] text-slate-300">Tolls Included</span>
              </div>
              <div className="h-8 w-px bg-white/20 hidden sm:block" />
              <div className="text-center px-3">
                <span className="block text-2xl font-black text-amber-400">24/7</span>
                <span className="text-[11px] text-slate-300">Chauffeur Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8 space-y-10">
        {/* Module Search Form (Pickup, Drop, Date & Time, Vehicle Type) */}
        <TransferSearchForm
          pickup={pickup}
          setPickup={setPickup}
          drop={drop}
          setDrop={setDrop}
          date={date}
          setDate={setDate}
          time={time}
          setTime={setTime}
          vehicleType={vehicleType}
          setVehicleType={setVehicleType}
          onClearFilters={handleClearFilters}
          totalResults={filteredTransfers.length}
        />

        {/* Results Bar & Sort Control */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-900">
              Showing {filteredTransfers.length} transfer {filteredTransfers.length === 1 ? "route" : "routes"}
            </span>
            {(pickup || drop || vehicleType !== "All") && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs text-blue-600 hover:text-blue-800 font-semibold underline underline-offset-2 ml-2"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs font-semibold text-slate-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "recommended" | "price-asc" | "price-desc" | "rating")}
              className="rounded-lg border border-slate-200 bg-white py-1 px-2.5 text-xs font-semibold text-slate-700 shadow-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Error State with Retry Button */}
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
            <div className="text-3xl mb-2">⚠️</div>
            <h3 className="font-bold text-base mb-1">Failed to load transfer routes</h3>
            <p className="text-xs text-red-600 mb-4">{error}</p>
            <button
              type="button"
              onClick={loadTransfers}
              className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow transition-all"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredTransfers.length === 0 && (
          <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-slate-300 bg-white shadow-sm">
            <div className="text-5xl mb-3">🚗</div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900">
              No transfers found matching your filters
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
              We couldn&apos;t find any routes matching your current search. Try picking a different vehicle class or clearing your pickup and drop points.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow transition-all"
              style={{ backgroundColor: resolvedPrimary }}
            >
              View all available transfers
            </button>
          </div>
        )}

        {/* Section 1: Most Booked Airport Transfers */}
        {(loading || airportTransfers.length > 0) && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-5 pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-700 text-sm font-black">
                    ✈️
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Most Booked Airport Transfers
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Chauffeur meet & greet at arrival gates with name sign assistance & complimentary 60-min flight delay wait
                </p>
              </div>
              <span className="text-xs font-bold text-slate-400 shrink-0">
                {airportTransfers.length} {airportTransfers.length === 1 ? "route" : "routes"} available
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {loading
                ? [1, 2, 3, 4].map((i) => <TransferSkeletonCard key={i} />)
                : airportTransfers.map((trf) => (
                    <TransferCard key={trf.Id || trf.id} transfer={trf} />
                  ))}
            </div>
          </div>
        )}

        {/* Section 2: Popular Intercity Transfers */}
        {(loading || intercityTransfers.length > 0) && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-5 pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 text-purple-700 text-sm font-black">
                    🛣️
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Popular Intercity Transfers
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Fixed-rate private highway transfers with all expressway tolls and state border taxes 100% included
                </p>
              </div>
              <span className="text-xs font-bold text-slate-400 shrink-0">
                {intercityTransfers.length} {intercityTransfers.length === 1 ? "route" : "routes"} available
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {loading
                ? [1, 2, 3, 4].map((i) => <TransferSkeletonCard key={i} />)
                : intercityTransfers.map((trf) => (
                    <TransferCard key={trf.Id || trf.id} transfer={trf} />
                  ))}
            </div>
          </div>
        )}
      </div>
      <CrossSellBlock resolvedPrimary={resolvedPrimary} />
    </main>
  );
}

export default function TransfersListingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 p-8 flex items-center justify-center">
          <div className="text-slate-400 text-sm font-medium">Loading transfer routes...</div>
        </div>
      }
    >
      <TransfersListingContent />
    </Suspense>
  );
}
