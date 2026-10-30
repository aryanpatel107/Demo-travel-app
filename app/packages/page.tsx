"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getPackages } from "@/lib/moduleDataService";
import type { PackageDetail } from "@/data/detailedModuleData";

export default function PackagesListingPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const [packages, setPackages] = useState<PackageDetail[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedDestination, setSelectedDestination] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    let isMounted = true;
    getPackages(brandKey || undefined)
      .then((data) => {
        if (isMounted) {
          setPackages(data);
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

  const allDestinations = useMemo(() => {
    const set = new Set<string>();
    packages.forEach((p) => p.Destinations.forEach((d) => set.add(d)));
    return ["All", ...Array.from(set)];
  }, [packages]);

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      if (
        selectedDestination !== "All" &&
        !pkg.Destinations.some((d) => d.toLowerCase() === selectedDestination.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          pkg.Title.toLowerCase().includes(q) ||
          pkg.Subtitle.toLowerCase().includes(q) ||
          pkg.Destinations.some((d) => d.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [packages, selectedDestination, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Banner */}
      <div className="relative bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white">
        <div className="mx-auto max-w-6xl">
          <nav className="text-xs text-slate-400 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Holiday Packages</span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Curated Domestic & International Holiday Packages
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            All-inclusive holiday itineraries with top hotel stays, daily breakfast, private sightseeing transfers, and Gujarati/Jain food arrangements.
          </p>

          {/* Quick Search */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-2xl bg-white/10 p-3 backdrop-blur-md border border-white/15">
            <input
              type="text"
              placeholder="Search package (e.g. Dubai, Bali, Kashmir, Thailand)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="sm:col-span-2 w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none"
            />
            <select
              value={selectedDestination}
              onChange={(e) => setSelectedDestination(e.target.value)}
              className="w-full rounded-xl bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm focus:outline-none"
            >
              {allDestinations.map((d) => (
                <option key={d} value={d}>{d === "All" ? "All Destinations" : d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Listing */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <p className="text-sm font-semibold text-slate-600">
            Showing <span className="font-bold text-slate-900">{filteredPackages.length}</span> verified holiday packages
          </p>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-white p-4 shadow-sm animate-pulse" />
            ))}
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="mt-12 text-center py-16 bg-white rounded-3xl border border-slate-200">
            <span className="text-4xl">📦</span>
            <h3 className="mt-3 text-lg font-bold text-slate-800">No packages found</h3>
            <button
              type="button"
              onClick={() => {
                setSelectedDestination("All");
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
            {filteredPackages.map((pkg) => (
              <div
                key={pkg.Id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                  <img
                    src={pkg.Images[0]}
                    alt={pkg.Title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                    {pkg.DurationDays}D / {pkg.DurationNights}N
                  </div>
                  {pkg.Badge && (
                    <div className="absolute top-3 right-3 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-sm">
                      {pkg.Badge}
                    </div>
                  )}
                  <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                    <span className="text-amber-500">★</span>
                    <span>{pkg.Rating.toFixed(1)}</span>
                    <span className="text-slate-400 font-normal">({pkg.ReviewsCount})</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="text-xs font-semibold text-slate-500">
                    📍 {pkg.Destinations.join(" • ")}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {pkg.Title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                    {pkg.Subtitle}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {pkg.Inclusions.slice(0, 3).map((inc, idx) => (
                      <span key={idx} className="rounded-lg bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-100">
                        ✓ {inc}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Total Package</span>
                      <span className="text-lg font-black text-slate-900">
                        {pkg.Currency} {pkg.Price.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-500"> / person</span>
                    </div>

                    <Link
                      href={`/packages/${pkg.Id}`}
                      className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:scale-105"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      View Itinerary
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
