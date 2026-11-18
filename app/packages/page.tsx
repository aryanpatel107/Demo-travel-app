"use client";

import CrossSellBlock from "@/components/home/CrossSellBlock";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getPackages } from "@/lib/moduleDataService";
import type { PackageDetail } from "@/data/detailedModuleData";
import { handleImageError, getModulePlaceholder } from "@/lib/images";
import ModuleHomePage from "@/components/home/ModuleHomePage";

function PackagesListingContent() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const searchParams = useSearchParams();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice } = useLocalization();
  const [packages, setPackages] = useState<PackageDetail[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters initialized from searchParams
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams?.get("destination") || searchParams?.get("search") || searchParams?.get("q") || ""
  );
  const [selectedDestination, setSelectedDestination] = useState(
    () => searchParams?.get("city") || searchParams?.get("dest") || "All"
  );

  const resolvedPrimary = primaryColor || branding?.primaryColor || "#2882c5";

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
          (pkg.Theme || "").toLowerCase().includes(q) ||
          pkg.Destinations.some((d) => d.toLowerCase().includes(q)) ||
          (pkg.Highlights || []).some((h) => h.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [packages, selectedDestination, searchQuery]);

  // Active filter check - if no active filters & no search params, render GujjuTours ModuleHomePage
  const hasActiveFilters = Boolean(
    searchQuery.trim().length > 0 ||
    selectedDestination !== "All"
  );

  if (!hasActiveFilters && (!searchParams || searchParams.toString().length === 0)) {
    return <ModuleHomePage module="PACKAGE" resolvedPrimary={resolvedPrimary} />;
  }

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
            {brandKey === "mytravel"
              ? "All-inclusive global holiday itineraries with curated hotels, daily breakfast, private airport transfers, and local guided tours."
              : "All-inclusive holiday itineraries with top hotel stays, daily breakfast, private sightseeing transfers, and Gujarati/Jain food arrangements."}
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
                <Link
                  href={`/packages/${pkg.Slug || pkg.id || pkg.Id}`}
                  className="relative h-56 w-full overflow-hidden bg-slate-100 block"
                >
                  <img
                    src={pkg.Images?.[0] || getModulePlaceholder("package")}
                    alt={pkg.Title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => handleImageError(e, "package")}
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      {pkg.DurationDays}D / {pkg.DurationNights}N
                    </span>
                    {pkg.Badge && (
                      <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-sm">
                        {pkg.Badge}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: pkg.Id,
                        type: "package",
                        title: pkg.Title,
                        subtitle: pkg.Destinations.join(" • "),
                        image: pkg.Images[0] || "",
                        price: `${pkg.Currency || "₹"} ${Number(pkg.Price ?? 0).toLocaleString()}`,
                        rating: pkg.Rating && Number(pkg.Rating) > 0 ? Number(pkg.Rating) : undefined,
                        link: `/packages/${pkg.Slug || pkg.id || pkg.Id}`,
                        badge: pkg.Badge,
                        location: pkg.Destinations.join(" • "),
                      });
                    }}
                    className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                      isWishlisted(pkg.Id)
                        ? "bg-rose-500 text-white"
                        : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                    }`}
                    title={isWishlisted(pkg.Id) ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill={isWishlisted(pkg.Id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                  {pkg.Rating && Number(pkg.Rating) > 0 ? (
                    <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                      <span className="text-amber-500">★</span>
                      <span>{Number(pkg.Rating).toFixed(1)}</span>
                      {pkg.ReviewsCount && Number(pkg.ReviewsCount) > 0 ? (
                        <span className="text-slate-400 font-normal">({pkg.ReviewsCount})</span>
                      ) : null}
                    </div>
                  ) : null}
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <div className="text-xs font-semibold text-slate-500">
                    📍 {pkg.Destinations.join(" • ")}
                  </div>
                  <Link
                    href={`/packages/${pkg.Slug || pkg.id || pkg.Id}`}
                    className="mt-1 text-base font-bold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1"
                  >
                    {pkg.Title}
                  </Link>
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
                        {formatPrice(Number(pkg.Price ?? 0))}
                      </span>
                      <span className="text-xs text-slate-500"> / person</span>
                    </div>

                    <Link
                      href={`/packages/${pkg.Slug || pkg.id || pkg.Id}`}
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
      <CrossSellBlock resolvedPrimary={resolvedPrimary} />
    </div>
  );
}

export default function PackagesListingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 rounded-full border-b-2 border-blue-500"></div>
        </div>
      }
    >
      <PackagesListingContent />
    </Suspense>
  );
}
