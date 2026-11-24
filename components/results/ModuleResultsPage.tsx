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
import ModuleSearchSummaryBar from "@/components/results/ModuleSearchSummaryBar";
import ModuleFilterColumn from "@/components/results/ModuleFilterColumn";
import ModuleCardSkeleton from "@/components/results/ModuleCardSkeleton";
import { ModuleResultsConfig } from "@/app/api/module-home/[module]/results-config/route";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { useAppConfig } from "@/components/RemoteConfigProvider";

// Card Imports
import HotelResultCard from "@/components/hotels/HotelResultCard";
import TourCard from "@/components/tours/TourCard";
import PackageCard from "@/components/packages/PackageCard";
import VehicleCard from "@/components/home/cards/VehicleCard";
import FlightCard from "@/components/flights/FlightCard";
import FlightResultRow from "@/components/flights/FlightResultRow";
import CruiseCard from "@/components/home/cards/CruiseCard";
import VisaCard from "@/components/home/cards/VisaCard";
import RestaurantCard from "@/components/home/cards/RestaurantCard";
import VehicleOptionCard from "@/components/transfers/VehicleOptionCard";
import Link from "next/link";

interface ModuleResultsPageProps {
  module: string;
}

export function ModuleResultsPageContent({ module }: ModuleResultsPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const { branding, primaryColor, brandKey } = useAppConfig();
  const resolvedPrimary = primaryColor || branding?.primaryColor || "#0284c7";
  const { currency } = useLocalization();

  const normalizedModule = (module || "HOTEL").toUpperCase();

  // 1. Module Results Config State
  const [config, setConfig] = useState<ModuleResultsConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);

  useEffect(() => {
    let isCancelled = false;
    async function loadConfig() {
      setConfigLoading(true);
      try {
        const res = await fetch(`/api/module-home/${normalizedModule}/results-config`);
        if (res.ok) {
          const cfg = await res.json();
          if (!isCancelled) setConfig(cfg);
        }
      } catch (err) {
        console.warn(`Could not load results-config for ${normalizedModule}:`, err);
      } finally {
        if (!isCancelled) setConfigLoading(false);
      }
    }
    loadConfig();
    return () => {
      isCancelled = true;
    };
  }, [normalizedModule]);

  // Search parameters from URL
  const pickupParam = searchParams?.get("pickup") || "";
  const dropoffParam = searchParams?.get("dropoff") || searchParams?.get("drop") || "";
  const transferRouteTitle =
    pickupParam && dropoffParam
      ? `${pickupParam} → ${dropoffParam}`
      : pickupParam || dropoffParam;

  const destination =
    transferRouteTitle ||
    searchParams?.get("destination") ||
    searchParams?.get("city") ||
    searchParams?.get("to") ||
    "Dubai";
  const destinationId = searchParams?.get("destinationId") || "";
  const currentQ = searchParams?.get("q") || "";
  const currentSort = searchParams?.get("sortBy") || searchParams?.get("sort") || "recommended";
  const currentView = (searchParams?.get("view") || "grid") as "grid" | "list";

  // Dynamic Date / Duration summary text
  const checkIn = searchParams?.get("checkIn") || searchParams?.get("date") || searchParams?.get("startDate") || "";
  const checkOut = searchParams?.get("checkOut") || searchParams?.get("endDate") || "";
  const nightsParam = searchParams?.get("nights") || searchParams?.get("duration") || "";
  const adults = Number(searchParams?.get("adults") || "2");
  const children = Number(searchParams?.get("children") || "0");
  const rooms = Number(searchParams?.get("rooms") || "1");
  const nationality = searchParams?.get("nationality") || "";

  // Results State
  const [items, setItems] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [facets, setFacets] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [alternatives, setAlternatives] = useState<Array<{ id: string; name: string; count?: number }>>([]);

  // Debounced search input inside toolbar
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

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== currentQ) {
        updateQueryParam("q", searchInput.trim() || null);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, currentQ, updateQueryParam]);

  // Fetch Items
  const fetchItems = useCallback(
    async (isLoadMore = false) => {
      if (!config) return;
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
        queryParams.set("limit", "12");
        const targetPage = isLoadMore ? page + 1 : 1;
        queryParams.set("page", String(targetPage));
        queryParams.set("brand", brandKey || "wanderly");

        const targetEndpoint = config.endpoint;
        const res = await fetch(`${targetEndpoint}?${queryParams.toString()}`);
        if (!res.ok) {
          throw new Error(`Failed to load results (${res.status})`);
        }

        const data = await res.json();
        const rawItems = Array.isArray(data) ? data : data.items || [];
        const total = typeof data.total === "number" ? data.total : rawItems.length;

        if (isLoadMore) {
          setItems((prev) => [...prev, ...rawItems]);
          setPage(targetPage);
        } else {
          setItems(rawItems);
          setTotalCount(total);
          setPage(1);
        }
      } catch (err: unknown) {
        console.error(`Error fetching ${normalizedModule} results:`, err);
        setError(
          err instanceof Error
            ? err.message
            : `Could not load ${normalizedModule} results. Please try again.`
        );
      } finally {
        setLoading(false);
        setIsLoadingMore(false);
      }
    },
    [config, searchParams, page, brandKey, normalizedModule]
  );

  // Fetch Facets
  const fetchFacets = useCallback(async () => {
    if (!config?.facetsEndpoint) return;
    try {
      const params = new URLSearchParams();
      if (destinationId) params.set("destinationId", destinationId);
      if (destination) params.set("destination", destination);
      params.set("brand", brandKey || "wanderly");

      const res = await fetch(`${config.facetsEndpoint}?${params.toString()}`);
      if (res.ok) {
        const fData = await res.json();
        setFacets(fData || {});
      }
    } catch (e) {
      console.warn(`Could not load facets for ${normalizedModule}:`, e);
    }
  }, [config, destination, destinationId, brandKey, normalizedModule]);

  // Fetch alternatives when 0 results
  useEffect(() => {
    if (!loading && !error && items.length === 0) {
      async function loadSuggestions() {
        try {
          const res = await fetch(
            `/api/locations/suggest?module=${encodeURIComponent(normalizedModule)}&brand=${encodeURIComponent(brandKey || "wanderly")}`
          );
          if (res.ok) {
            const list = await res.json();
            if (Array.isArray(list)) {
              setAlternatives(
                list.filter(
                  (x: any) =>
                    (x.count === undefined || x.count > 0) &&
                    String(x.name || "").toLowerCase() !== destination.toLowerCase()
                ).slice(0, 8)
              );
            }
          }
        } catch {
          // ignore
        }
      }
      loadSuggestions();
    }
  }, [loading, error, items.length, normalizedModule, brandKey, destination]);

  // Trigger data fetches on searchParams / config change
  useEffect(() => {
    if (config) {
      fetchItems(false);
      fetchFacets();
    }
  }, [config, searchParams]);

  // Active filter items for tag pills
  const activeFilters = useMemo(() => {
    if (!config) return [];
    const list: Array<{ key: string; val: string; label: string }> = [];

    config.filterGroups.forEach((group) => {
      const rawVal = searchParams?.get(group.paramName);
      if (!rawVal) return;

      if (group.type === "multiselect") {
        rawVal.split(",").forEach((v) => {
          const trimmed = v.trim();
          if (trimmed) {
            list.push({
              key: group.paramName,
              val: trimmed,
              label: group.key === "stars" ? `${trimmed} Star` : trimmed,
            });
          }
        });
      } else if (group.type === "singleselect") {
        list.push({
          key: group.paramName,
          val: rawVal,
          label: `${rawVal}+ Rating`,
        });
      } else if (group.type === "boolean") {
        list.push({
          key: group.paramName,
          val: rawVal,
          label: "Free Cancellation",
        });
      } else if (group.type === "search") {
        list.push({
          key: group.paramName,
          val: rawVal,
          label: `"${rawVal}"`,
        });
      }
    });

    return list;
  }, [config, searchParams]);

  const removeFilter = (key: string, val: string) => {
    const current = searchParams?.get(key) || "";
    if (current.includes(",")) {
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
      "city",
      "checkIn",
      "checkOut",
      "date",
      "startDate",
      "adults",
      "children",
      "rooms",
      "occupancy",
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

  // Format detail text for sticky summary bar
  const summaryDetails = useMemo(() => {
    if (normalizedModule === "TRANSFER") {
      const parts: string[] = [];
      const timeParam = searchParams?.get("time");
      const passengersParam = searchParams?.get("passengers");
      const tripTypeParam = searchParams?.get("tripType");
      const returnDateParam = searchParams?.get("returnDate");
      const returnTimeParam = searchParams?.get("returnTime");

      const datePart = checkIn ? (timeParam ? `${checkIn}, ${timeParam}` : checkIn) : "";
      if (datePart) parts.push(datePart);

      const p = parseInt(passengersParam || "2", 10);
      const pCount = !isNaN(p) && p > 0 ? p : 2;
      parts.push(`${pCount} ${pCount === 1 ? "passenger" : "passengers"}`);

      if (tripTypeParam === "roundtrip") {
        if (returnDateParam) {
          parts.push(`Return: ${returnDateParam}${returnTimeParam ? `, ${returnTimeParam}` : ""}`);
        } else {
          parts.push("Round Trip");
        }
      }

      return parts.join(" · ");
    }

    const parts: string[] = [];
    if (checkIn && checkOut) {
      parts.push(`${checkIn} – ${checkOut}`);
    } else if (checkIn) {
      parts.push(checkIn);
    } else if (nightsParam) {
      parts.push(`${nightsParam} Nights`);
    } else {
      parts.push("Flexible Dates");
    }

    if (adults > 0) {
      parts.push(
        `${adults} ${adults === 1 ? "Guest" : "Guests"}${rooms > 1 ? `, ${rooms} Rooms` : ""}`
      );
    }

    if (nationality) {
      parts.push(nationality.toUpperCase());
    }

    return parts.join(" · ");
  }, [normalizedModule, searchParams, checkIn, checkOut, nightsParam, adults, rooms, nationality]);

  // Card Dispatcher
  const renderCard = (item: any, index: number) => {
    const key = item.id || item.Id || item.slug || item.Slug || `item-${index}`;
    const cardType = config?.cardType || "HotelResultCard";

    switch (cardType) {
      case "TourCard":
      case "tour":
        return <TourCard key={key} item={item} resolvedPrimary={resolvedPrimary} />;
      case "PackageCard":
      case "package":
        return <PackageCard key={key} item={item} resolvedPrimary={resolvedPrimary} />;
      case "VehicleOptionCard":
      case "vehicle-option":
        return <VehicleOptionCard key={key} item={item} resolvedPrimary={resolvedPrimary} />;
      case "VehicleCard":
      case "transfer":
        if (normalizedModule === "TRANSFER") {
          return <VehicleOptionCard key={key} item={item} resolvedPrimary={resolvedPrimary} />;
        }
        return <VehicleCard key={key} item={item} resolvedPrimary={resolvedPrimary} />;
      case "FlightResultRow":
      case "flight":
      case "FLIGHT":
        return <FlightResultRow key={key} item={item} resolvedPrimary={resolvedPrimary} />;
      case "CruiseCard":
      case "cruise":
      case "CRUISE":
        return <CruiseCard key={key} item={item} resolvedPrimary={resolvedPrimary} />;
      case "VisaCard":
      case "visa":
        return <VisaCard key={key} item={item} resolvedPrimary={resolvedPrimary} />;
      case "RestaurantCard":
      case "restaurant":
        return <RestaurantCard key={key} item={item} resolvedPrimary={resolvedPrimary} />;
      case "HotelResultCard":
      case "hotel":
      default:
        return <HotelResultCard key={key} hotel={item} viewMode={currentView} />;
    }
  };

  const isRowLayout = config?.layoutMode === "rows";

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16 font-body">
      {/* 1. Sticky Search Summary Bar */}
      <ModuleSearchSummaryBar
        module={normalizedModule}
        destination={destination}
        details={summaryDetails}
        totalCount={totalCount}
        activeFilterCount={activeFilters.length}
        onOpenMobileFilters={() => setMobileFilterOpen(true)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-7 items-start">
          {/* 2. Left Sticky Filter Column (Desktop) */}
          <aside
            className="hidden lg:block sticky z-20 transition-[top] duration-200 ease-out"
            style={{ top: "calc(var(--header-h, 68px) + 12px)" }}
          >
            {config ? (
              <ModuleFilterColumn
                filterGroups={config.filterGroups}
                facets={facets}
                totalItems={totalCount}
              />
            ) : (
              <div className="h-96 bg-white rounded-2xl border border-neutral-200 animate-pulse" />
            )}
          </aside>

          {/* 3. Main Results Column */}
          <main className="space-y-4 min-w-0">
            {/* Smart Search Insights Card */}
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
                    Analysis of {totalCount || items.length}+ verified {config?.singularName || "option"}s ready with best available rates.
                  </p>
                </div>
              </div>
            </div>

            {/* Results Header: Count & Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {totalCount} {config?.title || "Results in"} {destination}
                </h1>
                <p className="text-xs text-neutral-500 font-medium mt-0.5">
                  {summaryDetails}
                </p>
              </div>

              {/* Toolbar Controls: Search, View Mode, Sort */}
              <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
                {/* Search in results input */}
                <div className="relative w-full sm:w-56">
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={`Search ${config?.singularName || "name"}...`}
                    className="w-full h-9 pl-8 pr-3 text-xs rounded-xl border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                  <svg
                    className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2"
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
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 text-xs font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Grid / List view toggle (unless forced rows) */}
                {!isRowLayout && (
                  <div className="hidden sm:flex items-center rounded-xl border border-neutral-200 p-0.5 bg-neutral-100/80">
                    <button
                      type="button"
                      onClick={() => updateQueryParam("view", "grid")}
                      className={`p-1.5 rounded-lg transition-all ${
                        currentView === "grid"
                          ? "bg-white shadow-xs text-slate-900 font-bold"
                          : "text-neutral-500 hover:text-neutral-800"
                      }`}
                      title="Grid view"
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
                      className={`p-1.5 rounded-lg transition-all ${
                        currentView === "list"
                          ? "bg-white shadow-xs text-slate-900 font-bold"
                          : "text-neutral-500 hover:text-neutral-800"
                      }`}
                      title="List view"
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
                )}

                {/* Sort dropdown */}
                {config?.sortOptions && config.sortOptions.length > 0 && (
                  <div className="relative shrink-0">
                    <select
                      value={currentSort}
                      onChange={(e) => updateQueryParam("sortBy", e.target.value)}
                      className="h-9 pl-3 pr-7 text-xs font-semibold rounded-xl border border-neutral-200 bg-white text-slate-700 hover:border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer appearance-none"
                    >
                      {config.sortOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          Sort: {opt.label}
                        </option>
                      ))}
                    </select>
                    <svg
                      className="w-3.5 h-3.5 text-neutral-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* Active Filter Chips Strip */}
            {activeFilters.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mr-1">
                  Active Filters:
                </span>
                {activeFilters.map((flt) => (
                  <span
                    key={`${flt.key}-${flt.val}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200"
                  >
                    <span>{flt.label}</span>
                    <button
                      type="button"
                      onClick={() => removeFilter(flt.key, flt.val)}
                      className="text-sky-600 hover:text-sky-900 font-bold ml-0.5 cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-blue-600 hover:underline ml-2 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* 4. Results List / Grid */}
            {loading && !isLoadingMore ? (
              <div
                className={
                  isRowLayout || currentView === "list"
                    ? "space-y-4"
                    : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
                }
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <ModuleCardSkeleton
                    key={i}
                    cardType={config?.cardType}
                    viewMode={isRowLayout ? "rows" : currentView}
                  />
                ))}
              </div>
            ) : error ? (
              <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 mx-auto flex items-center justify-center text-xl font-bold">
                  !
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Failed to load results
                </h3>
                <p className="text-xs text-neutral-500 max-w-md mx-auto">{error}</p>
                <button
                  type="button"
                  onClick={() => fetchItems(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  Try Again
                </button>
              </div>
            ) : items.length === 0 ? (
              /* Empty State */
              <div className="bg-white rounded-2xl border border-neutral-200 p-8 sm:p-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-neutral-100 text-neutral-400 mx-auto flex items-center justify-center text-2xl">
                  {normalizedModule === "TRANSFER" ? "🚐" : "🔍"}
                </div>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {normalizedModule === "TRANSFER"
                      ? "No vehicles with sufficient capacity found"
                      : `No results found in ${destination}`}
                  </h3>
                  <p className="text-xs text-neutral-500 max-w-md mx-auto">
                    {normalizedModule === "TRANSFER"
                      ? `No standard vehicles matching your filters or passenger count (${searchParams?.get("passengers") || 2} passengers) were found for this route. For larger groups requiring a van, minibus, or private coach, please request a custom transfer quote.`
                      : "We could not find any available verified options matching your search criteria. Try removing some filters or exploring nearby destinations."}
                  </p>
                </div>

                {normalizedModule === "TRANSFER" && (
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                      href={`/contact?subject=${encodeURIComponent(`Transfer Quote: ${destination} (${searchParams?.get("passengers") || 2} passengers)`)}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-90 transition-all cursor-pointer"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      <span>Request a Quote</span>
                      <span>→</span>
                    </Link>
                    {activeFilters.length > 0 && (
                      <button
                        type="button"
                        onClick={clearAllFilters}
                        className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-neutral-200 text-slate-700 hover:bg-neutral-50 transition-colors"
                      >
                        Clear Active Filters
                      </button>
                    )}
                  </div>
                )}

                {normalizedModule !== "TRANSFER" && activeFilters.length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      Clear All Filters
                    </button>
                  </div>
                )}

                {alternatives.length > 0 && (
                  <div className="pt-6 border-t border-neutral-100 text-left">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 text-center sm:text-left">
                      Explore Other Destinations:
                    </h4>
                    <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                      {alternatives.map((alt) => (
                        <button
                          key={alt.id}
                          type="button"
                          onClick={() => {
                            updateQueryParam("destination", alt.name);
                            updateQueryParam("destinationId", alt.id);
                          }}
                          className="px-3 py-1.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold text-slate-700 shadow-2xs cursor-pointer transition-colors"
                        >
                          {alt.name}
                          {typeof alt.count === "number" && (
                            <span className="text-neutral-400 ml-1.5">
                              ({alt.count})
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Items Display */
              <div className="space-y-6">
                <div
                  className={
                    isRowLayout || currentView === "list"
                      ? "space-y-4"
                      : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
                  }
                >
                  {items.map((item, idx) => renderCard(item, idx))}
                </div>

                {/* Pagination / Load More */}
                {items.length < totalCount && normalizedModule !== "TRANSFER" && (
                  <div className="pt-6 flex flex-col items-center justify-center space-y-3">
                    <p className="text-xs text-neutral-500 font-medium">
                      Showing {items.length} of {totalCount} {config?.singularName || "option"}s
                    </p>
                    <button
                      type="button"
                      onClick={() => fetchItems(true)}
                      disabled={isLoadingMore}
                      className="px-6 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      {isLoadingMore ? "Loading more..." : "Load More Results"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* 5. Mobile Bottom Sheet */}
      {mobileFilterOpen && config && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-full max-h-[85vh] bg-white rounded-t-3xl shadow-2xl flex flex-col z-10 animate-slideUp overflow-hidden">
            <div className="relative p-4 border-b border-neutral-200 flex items-center justify-between shrink-0">
              <div className="w-10 h-1 bg-neutral-300 rounded-full mx-auto absolute top-2.5 left-1/2 -translate-x-1/2" />
              <h3 className="text-sm font-bold text-slate-900 mt-1">Filters</h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 hover:text-slate-800"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <ModuleFilterColumn
                filterGroups={config.filterGroups}
                facets={facets}
                totalItems={totalCount}
                onCloseMobile={() => setMobileFilterOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ModuleResultsPage({ module }: ModuleResultsPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50/50" />}>
      <ModuleResultsPageContent module={module} />
    </Suspense>
  );
}
