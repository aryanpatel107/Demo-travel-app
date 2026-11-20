"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useTransition,
  Suspense,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SearchSummaryBar from "@/components/hotels/SearchSummaryBar";
import HotelFilterColumn, {
  HotelFacetsData,
} from "@/components/hotels/HotelFilterColumn";
import HotelResultCard, {
  HotelResultItem,
} from "@/components/hotels/HotelResultCard";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { useAppConfig } from "@/components/RemoteConfigProvider";

function HotelsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = primaryColor || branding?.primaryColor || "#0284c7";
  const { currency, formatPrice } = useLocalization();

  // Search parameters from URL
  const destination = searchParams?.get("destination") || "Dubai";
  const destinationId = searchParams?.get("destinationId") || "";
  const checkIn = searchParams?.get("checkIn") || "";
  const checkOut = searchParams?.get("checkOut") || "";
  const adults = Number(searchParams?.get("adults") || "2");
  const children = Number(searchParams?.get("children") || "0");
  const rooms = Number(searchParams?.get("rooms") || "1");
  const nationality = searchParams?.get("nationality") || "IN";
  const currentQ = searchParams?.get("q") || "";
  const currentSort = searchParams?.get("sort") || "recommended";
  const currentView = (searchParams?.get("view") || "grid") as "grid" | "list";

  // Calculate nights
  let nights = 1;
  if (checkIn && checkOut) {
    const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    if (!isNaN(diff) && diff > 0) {
      nights = Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
    }
  }

  // Local state
  const [hotels, setHotels] = useState<HotelResultItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [facets, setFacets] = useState<HotelFacetsData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Debounced hotel name search
  const [searchInput, setSearchInput] = useState(currentQ);
  useEffect(() => {
    setSearchInput(currentQ);
  }, [currentQ]);

  // Update URL helper
  const updateQueryParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams?.toString() || "");
      if (value && value.trim().length > 0) {
        params.set(key, value.trim());
      } else {
        params.delete(key);
      }
      params.delete("page");
      startTransition(() => {
        router.replace(`?${params.toString()}`, { scroll: false });
      });
    },
    [router, searchParams]
  );

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== currentQ) {
        updateQueryParam("q", searchInput.trim() || null);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, currentQ, updateQueryParam]);

  // Fetch hotels data
  const fetchHotels = useCallback(
    async (isLoadMore = false) => {
      if (isLoadMore) {
        setIsLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const queryParams = new URLSearchParams(searchParams?.toString() || "");
        queryParams.set("format", "envelope");
        queryParams.set("pageSize", "12");
        if (isLoadMore) {
          queryParams.set("page", String(page + 1));
        } else {
          queryParams.set("page", "1");
        }

        const res = await fetch(`/api/hotels?${queryParams.toString()}`);
        if (!res.ok) {
          throw new Error(`Failed to load hotels (${res.status})`);
        }

        const data = await res.json();
        const items = data.items || data || [];
        const total = typeof data.total === "number" ? data.total : items.length;

        if (isLoadMore) {
          setHotels((prev) => [...prev, ...items]);
          setPage((p) => p + 1);
        } else {
          setHotels(items);
          setTotalCount(total);
          setPage(1);
        }
      } catch (err: unknown) {
        console.error("Error fetching hotels:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Could not load hotels. Please check your connection and try again."
        );
      } finally {
        setLoading(false);
        setIsLoadingMore(false);
      }
    },
    [searchParams, page]
  );

  // Fetch facets
  const fetchFacets = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (destinationId) params.set("destinationId", destinationId);
      if (destination) params.set("destination", destination);
      const res = await fetch(`/api/hotels/facets?${params.toString()}`);
      if (res.ok) {
        const fData = await res.json();
        setFacets(fData);
      }
    } catch (e) {
      console.warn("Could not load hotel facets:", e);
    }
  }, [destination, destinationId]);

  // Trigger data fetches on searchParams change
  useEffect(() => {
    fetchHotels(false);
    fetchFacets();
  }, [searchParams]);

  // Active filter items for tag pills
  const activeFilters = useMemo(() => {
    const list: Array<{ key: string; val: string; label: string }> = [];
    const stars = searchParams?.get("stars");
    if (stars) {
      stars.split(",").forEach((s) => {
        if (s.trim()) {
          list.push({ key: "stars", val: s.trim(), label: `${s.trim()} Star` });
        }
      });
    }
    const types = searchParams?.get("types") || searchParams?.get("category");
    if (types) {
      types.split(",").forEach((t) => {
        if (t.trim()) {
          list.push({ key: "types", val: t.trim(), label: t.trim() });
        }
      });
    }
    const refundable = searchParams?.get("refundable");
    if (refundable) {
      list.push({
        key: "refundable",
        val: refundable,
        label:
          refundable === "1" || refundable === "true" || refundable === "refundable"
            ? "Free Cancellation"
            : "Non-Refundable",
      });
    }
    const meal = searchParams?.get("meal");
    if (meal) {
      list.push({
        key: "meal",
        val: meal,
        label: meal === "breakfast" ? "Breakfast Included" : "Room Only",
      });
    }
    const landmark = searchParams?.get("landmark");
    if (landmark) {
      list.push({
        key: "landmark",
        val: landmark,
        label: `Near ${landmark}`,
      });
    }
    const minRating =
      searchParams?.get("minRating") || searchParams?.get("guestRating");
    if (minRating) {
      list.push({
        key: "minRating",
        val: minRating,
        label: `${minRating}+ Rating`,
      });
    }
    const amenities = searchParams?.get("amenities");
    if (amenities) {
      amenities.split(",").forEach((a) => {
        if (a.trim()) {
          list.push({ key: "amenities", val: a.trim(), label: a.trim() });
        }
      });
    }
    return list;
  }, [searchParams]);

  const removeFilter = (key: string, val: string) => {
    if (key === "stars" || key === "types" || key === "amenities") {
      const current = searchParams?.get(key) || "";
      const remaining = current
        .split(",")
        .map((s) => s.trim())
        .filter((item) => item && item !== val);
      updateQueryParam(key, remaining.length > 0 ? remaining.join(",") : null);
    } else {
      updateQueryParam(key, null);
    }
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    const preserveKeys = [
      "destination",
      "destinationId",
      "destType",
      "checkIn",
      "checkOut",
      "adults",
      "children",
      "rooms",
      "nationality",
      "module",
    ];
    for (const key of Array.from(params.keys())) {
      if (!preserveKeys.includes(key)) {
        params.delete(key);
      }
    }
    startTransition(() => {
      router.replace(`?${params.toString()}`, { scroll: false });
    });
  };

  // Format date display
  const formatDateDisplay = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formattedIn = formatDateDisplay(checkIn);
  const formattedOut = formatDateDisplay(checkOut);
  const dateHeadingText =
    formattedIn && formattedOut
      ? `${formattedIn} – ${formattedOut}`
      : "Upcoming Dates";

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      {/* 1. Sticky Search Summary Bar (NO hero, NO tab bar) */}
      <SearchSummaryBar
        destination={destination}
        checkIn={checkIn}
        checkOut={checkOut}
        adults={adults}
        children={children}
        rooms={rooms}
        nationality={nationality}
        nights={nights}
        totalCount={totalCount}
        activeFilterCount={activeFilters.length}
        onOpenMobileFilters={() => setMobileFilterOpen(true)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-7 items-start">
          {/* 2. Left Sticky Filter Column (Desktop) */}
          <aside className="hidden lg:block sticky top-20 z-20">
            <HotelFilterColumn
              facets={facets}
              totalHotels={totalCount}
            />
          </aside>

          {/* 3. Main Results Column */}
          <main className="space-y-4 min-w-0">
            {/* Smart Search Insights Card (Inspired by GujjuTours UI) */}
            <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50/80 via-blue-50/50 to-white p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-100/90 text-blue-600 flex items-center justify-center shrink-0">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                    Smart Search Insights
                  </h3>
                  <p className="text-[11px] text-neutral-500 font-medium">
                    Analysis of {totalCount || hotels.length}+ properties ready with best available rates.
                  </p>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-amber-800 bg-amber-100/80 shrink-0">
                <span>⚡ Best Rates Guaranteed</span>
              </span>
            </div>

            {/* Results Title and Date Chip */}
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {totalCount} Hotels in {destination}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-neutral-500">
                <span className="flex items-center gap-1 bg-white border border-neutral-200 px-2.5 py-1 rounded-md">
                  <span>📅</span>
                  <span>{dateHeadingText}</span>
                </span>
                <span className="bg-neutral-200/80 text-neutral-700 uppercase tracking-wider text-[10px] font-extrabold px-2 py-1 rounded-md">
                  {nights} {nights === 1 ? "NIGHT STAY" : "NIGHTS STAY"}
                </span>
              </div>
            </div>

            {/* Results Toolbar: Name Search, View Toggle, Sort Dropdown */}
            <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-xs p-3 space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {/* Search by Hotel Name Input */}
                <div className="relative flex-1 min-w-0">
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search by hotel name..."
                    className="w-full h-10 pl-9 pr-3 text-xs sm:text-sm rounded-xl border border-neutral-200 bg-neutral-50/60 text-slate-900 placeholder-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                  <svg
                    className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => setSearchInput("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  {/* Grid / List View Toggle */}
                  <div className="flex items-center rounded-xl border border-neutral-200 p-0.5 bg-neutral-50">
                    <button
                      type="button"
                      onClick={() => updateQueryParam("view", "grid")}
                      className={`p-1.5 rounded-lg text-xs transition-colors ${
                        currentView === "grid"
                          ? "bg-white text-blue-600 shadow-xs"
                          : "text-neutral-500 hover:text-neutral-900"
                      }`}
                      aria-label="Grid view"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                        />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQueryParam("view", "list")}
                      className={`p-1.5 rounded-lg text-xs transition-colors ${
                        currentView === "list"
                          ? "bg-white text-blue-600 shadow-xs"
                          : "text-neutral-500 hover:text-neutral-900"
                      }`}
                      aria-label="List view"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6h16M4 12h16M4 18h16"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Sort Dropdown */}
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-neutral-400 font-bold uppercase tracking-wider text-[10px] hidden sm:inline">
                      SORT BY
                    </span>
                    <select
                      value={currentSort}
                      onChange={(e) => updateQueryParam("sort", e.target.value)}
                      className="h-10 px-3 py-1.5 rounded-xl border border-neutral-200 bg-neutral-50 text-slate-800 font-semibold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
                    >
                      <option value="recommended">Recommended</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                      <option value="rating">Guest Rating</option>
                      <option value="stars">Star Rating</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Active Filter Chips */}
              {activeFilters.length > 0 && (
                <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mr-1">
                    Active Filters:
                  </span>
                  {activeFilters.map((flt, idx) => (
                    <span
                      key={`${flt.key}-${flt.val}-${idx}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-700 border border-neutral-200"
                    >
                      <span>{flt.label}</span>
                      <button
                        type="button"
                        onClick={() => removeFilter(flt.key, flt.val)}
                        className="text-neutral-400 hover:text-neutral-700 ml-0.5 cursor-pointer"
                        aria-label={`Remove filter ${flt.label}`}
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 ml-2 hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              )}
            </div>

            {/* Loading Skeleton */}
            {loading && (
              <div
                className={`grid gap-5 ${
                  currentView === "list"
                    ? "grid-cols-1"
                    : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-neutral-200/80 bg-white p-4 space-y-3 animate-pulse"
                  >
                    <div className="aspect-[4/3] w-full rounded-xl bg-neutral-200" />
                    <div className="h-4 bg-neutral-200 rounded w-3/4" />
                    <div className="h-3 bg-neutral-200 rounded w-1/2" />
                    <div className="h-16 bg-neutral-100 rounded-xl" />
                    <div className="flex justify-between items-center pt-2">
                      <div className="h-5 bg-neutral-200 rounded w-1/3" />
                      <div className="h-8 bg-neutral-200 rounded-xl w-24" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 mx-auto flex items-center justify-center">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-red-900">
                  Could not load hotel results
                </h3>
                <p className="text-xs text-red-700 max-w-md mx-auto">{error}</p>
                <button
                  type="button"
                  onClick={() => fetchHotels(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  Retry Search
                </button>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && hotels.length === 0 && (
              <div className="bg-white border border-neutral-200/80 rounded-2xl p-10 text-center space-y-4 shadow-xs">
                <div className="w-14 h-14 rounded-full bg-neutral-100 text-neutral-400 mx-auto flex items-center justify-center">
                  <svg
                    className="w-7 h-7"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    No results found for &ldquo;{destination}&rdquo;
                  </h3>
                  <p className="text-xs text-neutral-500 max-w-md mx-auto mt-1">
                    We couldn&apos;t find any hotels matching your current filters. Try relaxing your filters or exploring our top destinations.
                  </p>
                </div>
                {/* Suggestions */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="text-xs font-semibold text-neutral-400">
                    Try searching:
                  </span>
                  {["Dubai", "Bali", "Bangkok", "Singapore"].map((dest) => (
                    <button
                      key={dest}
                      type="button"
                      onClick={() => {
                        updateQueryParam("destination", dest);
                        updateQueryParam("destinationId", `city-${dest.toLowerCase()}`);
                      }}
                      className="px-3 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-slate-800 hover:bg-neutral-200 transition-colors"
                    >
                      {dest}
                    </button>
                  ))}
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            )}

            {/* Results Grid / List */}
            {!loading && !error && hotels.length > 0 && (
              <div
                className={`grid gap-5 ${
                  currentView === "list"
                    ? "grid-cols-1"
                    : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {hotels.map((hotel) => (
                  <HotelResultCard
                    key={hotel.id || hotel.Id || hotel.slug || hotel.Slug}
                    hotel={hotel}
                    viewMode={currentView}
                  />
                ))}
              </div>
            )}

            {/* Load More Pagination */}
            {!loading && !error && hotels.length < totalCount && (
              <div className="pt-6 text-center space-y-2">
                <p className="text-xs text-neutral-500 font-medium">
                  Showing {hotels.length} of {totalCount} hotels
                </p>
                <div className="max-w-xs mx-auto h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (hotels.length / totalCount) * 100)}%`,
                      backgroundColor: resolvedPrimary,
                    }}
                  />
                </div>
                <button
                  type="button"
                  disabled={isLoadingMore}
                  onClick={() => fetchHotels(true)}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-800 bg-white border border-neutral-300 shadow-xs hover:bg-neutral-50 active:scale-95 transition-all disabled:opacity-50"
                >
                  {isLoadingMore ? "Loading more..." : "Load More Hotels"}
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileFilterOpen(false)}
          />
          {/* Drawer content */}
          <div className="relative bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto p-4 sm:p-6 shadow-2xl z-10 animate-slideUp">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-4">
              <h2 className="text-base font-bold text-slate-900">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 text-neutral-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>
            <HotelFilterColumn
              facets={facets}
              totalHotels={totalCount}
              onCloseMobile={() => setMobileFilterOpen(false)}
            />
            <div className="sticky bottom-0 pt-3 pb-1 bg-white border-t border-neutral-100 mt-4">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 rounded-xl text-xs font-bold text-white shadow-xs"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Apply Filters ({totalCount} Hotels)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HotelsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 animate-pulse" />}>
      <HotelsPageContent />
    </Suspense>
  );
}
