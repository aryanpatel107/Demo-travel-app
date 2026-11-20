"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { ModuleShell } from "@/components/shell/ModuleShell";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getCanonicalModuleUrl } from "@/lib/navigation";

export interface ResultsLayoutProps<T> {
  module: string;
  endpoint: string;
  renderCard: (item: T, index: number) => React.ReactNode;
  itemKey?: (item: T, index: number) => string;
  gridClassName?: string;
  title?: string;
  defaultSort?: string;
}

export function ResultsLayout<T extends object>({
  module,
  endpoint,
  renderCard,
  itemKey,
  gridClassName = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
  title,
  defaultSort = "rating",
}: ResultsLayoutProps<T>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { branding, primaryColor, brandKey } = useAppConfig();
  const resolvedPrimary = primaryColor || branding?.primaryColor || "#0284c7";

  // Parse initialValues from URL searchParams
  const initialValues = useMemo(() => {
    if (!searchParams) return {};
    const parsed: Record<string, unknown> = {};
    searchParams.forEach((value, key) => {
      parsed[key] = value;
    });
    return parsed;
  }, [searchParams]);

  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [alternatives, setAlternatives] = useState<
    Array<{ id: string; name: string; count?: number }>
  >([]);

  const currentSort = (searchParams?.get("sortBy") as string) || defaultSort;
  const destinationQuery =
    (searchParams?.get("destination") as string) ||
    (searchParams?.get("destinationId") as string) ||
    (searchParams?.get("city") as string) ||
    (searchParams?.get("origin") as string) ||
    "";

  // Fetch results whenever searchParams changes
  const fetchResults = useCallback(
    async (pageNum = 1, append = false) => {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      try {
        const params = new URLSearchParams(searchParams ? searchParams.toString() : "");
        if (!params.has("sortBy")) {
          params.set("sortBy", currentSort);
        }
        params.set("page", String(pageNum));
        const pageSize = 12;
        params.set("pageSize", String(pageSize));
        params.set("limit", String(pageSize));

        const targetBrand = brandKey || "wanderly";
        params.set("brand", targetBrand);

        const qs = params.toString();
        const primaryUrl = `${endpoint}${endpoint.includes("?") ? "&" : "?"}${qs}`;

        let data: T[] | null = null;
        try {
          const res = await fetch(primaryUrl, {
            headers: { "X-Brand": targetBrand },
          });
          if (res.ok) {
            data = await res.json();
          }
        } catch {
          // Fallback to direct localhost port 5019 if relative URL failed
          if (primaryUrl.startsWith("/")) {
            const fallbackUrl = `http://localhost:5019${primaryUrl}`;
            const resFallback = await fetch(fallbackUrl, {
              headers: { "X-Brand": targetBrand },
            });
            if (resFallback.ok) {
              data = await resFallback.json();
            }
          }
        }

        if (Array.isArray(data)) {
          if (append) {
            setItems((prev) => [...prev, ...(data as T[])]);
          } else {
            setItems(data);
          }
          setHasMore(data.length >= pageSize);
          setPage(pageNum);
        } else {
          throw new Error("Invalid response received from server");
        }
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to load results. Please try again.";
        setError(msg);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [searchParams, currentSort, endpoint, brandKey]
  );

  useEffect(() => {
    fetchResults(1, false);
  }, [fetchResults]);

  // Fetch alternative destinations when query yields 0 results
  useEffect(() => {
    if (!loading && !error && items.length === 0) {
      const fetchAlternatives = async () => {
        try {
          const targetBrand = brandKey || "wanderly";
          const url = `/api/locations/suggest?module=${encodeURIComponent(module)}&brand=${encodeURIComponent(targetBrand)}`;
          let list: Array<{ id: string; name: string; count?: number }> = [];
          try {
            const res = await fetch(url, { headers: { "X-Brand": targetBrand } });
            if (res.ok) list = await res.json();
          } catch {
            const resFallback = await fetch(`http://localhost:5019${url}`, {
              headers: { "X-Brand": targetBrand },
            });
            if (resFallback.ok) list = await resFallback.json();
          }
          if (Array.isArray(list)) {
            const filtered = list.filter(
              (x) =>
                (x.count === undefined || x.count > 0) &&
                x.name.toLowerCase() !== destinationQuery.toLowerCase()
            );
            setAlternatives(filtered.slice(0, 8));
          }
        } catch {
          // ignore error in suggestion fetching
        }
      };
      fetchAlternatives();
    }
  }, [loading, error, items.length, module, brandKey, destinationQuery]);

  const handleSortChange = (newSort: string) => {
    const params = new URLSearchParams(searchParams ? searchParams.toString() : "");
    params.set("sortBy", newSort);
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleClearFilters = () => {
    const canonical = getCanonicalModuleUrl(module);
    router.push(canonical);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchResults(page + 1, true);
    }
  };

  const moduleDisplayName =
    title ||
    (module === "HOTEL"
      ? "Hotels & Stays"
      : module === "TOUR"
      ? "Tours & Experiences"
      : module === "PACKAGE"
      ? "Holiday Packages"
      : module === "FLIGHT"
      ? "Flights & Routes"
      : module === "TRANSFER"
      ? "Chauffeur & Transfers"
      : module === "VISA"
      ? "Visa Services"
      : module === "RESTAURANT"
      ? "Restaurants"
      : module === "CRUISE"
      ? "Cruises & Sailings"
      : module === "BUILDPACKAGE"
      ? "Custom Packages"
      : `${module} Results`);

  const resultsTitle =
    title ||
    (module === "HOTEL"
      ? destinationQuery
        ? `Hotels in ${destinationQuery}`
        : "Hotels & Stays"
      : destinationQuery
      ? `${moduleDisplayName} in ${destinationQuery}`
      : `Available ${moduleDisplayName}`);

  return (
    <div className="min-h-screen bg-slate-50 font-body pb-24">
      {/* 1. Universal ModuleShell with pre-filled initialValues and compact hero */}
      <ModuleShell module={module} initialValues={initialValues} compact={true} />

      {/* 2. Results Area */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-10">
        {/* Results Header: Count & Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {resultsTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {loading ? (
                <span>Searching verified inventory...</span>
              ) : (
                <span>
                  Showing <strong className="text-slate-900">{items.length}</strong> verified options
                </span>
              )}
            </p>
          </div>

          {/* Sort Control */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label
              htmlFor="results-sort"
              className="text-xs font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap"
            >
              Sort by:
            </label>
            <select
              id="results-sort"
              value={currentSort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="h-10 px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="rating">Top Rated ⭐</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="reviews">Most Reviewed</option>
            </select>
          </div>
        </div>

        {/* 3. States: Loading Skeleton */}
        {loading && (
          <div className={`mt-8 ${gridClassName}`}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-80 rounded-2xl bg-white border border-slate-200 shadow-2xs p-4 animate-pulse flex flex-col justify-between"
              >
                <div className="h-44 bg-slate-200 rounded-xl w-full" />
                <div className="space-y-2 mt-4">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
                <div className="h-8 bg-slate-200 rounded-lg w-full mt-4" />
              </div>
            ))}
          </div>
        )}

        {/* 4. States: Error State with Retry */}
        {!loading && error && (
          <div className="mt-12 rounded-3xl border border-rose-200 bg-rose-50/60 p-8 text-center max-w-xl mx-auto shadow-sm">
            <div className="w-12 h-12 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-xl font-bold mb-3">
              ⚠️
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Couldn&apos;t load {moduleDisplayName.toLowerCase()}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              {error}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fetchResults(1, false)}
                className="px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-sm hover:opacity-95 transition-all cursor-pointer"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Retry Search
              </button>
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2.5 rounded-xl font-semibold text-xs text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}

        {/* 5. States: Empty State */}
        {!loading && !error && items.length === 0 && (
          <div className="mt-12 rounded-3xl border border-slate-200 bg-white p-10 text-center max-w-xl mx-auto shadow-sm">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center text-3xl mb-4">
              🔍
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              No results for {destinationQuery ? `"${destinationQuery}"` : "your search criteria"}
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
              We couldn&apos;t find any {moduleDisplayName.toLowerCase()} matching your exact filters.
              Try adjusting your travel dates, destination keyword, or clearing the facet filters.
            </p>

            {/* Alternative Destinations that DO have items */}
            {alternatives.length > 0 && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Destinations with available {moduleDisplayName.toLowerCase()}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {alternatives.map((alt) => (
                    <button
                      key={alt.id}
                      type="button"
                      onClick={() => {
                        const p = new URLSearchParams(
                          searchParams ? searchParams.toString() : ""
                        );
                        p.set("destination", alt.name);
                        p.set("destinationId", alt.id);
                        p.delete("city");
                        router.push(`${pathname}?${p.toString()}`);
                      }}
                      className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 text-xs font-bold text-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <span>📍</span>
                      <span>{alt.name}</span>
                      {alt.count ? (
                        <span className="text-[10px] text-slate-400 font-semibold">
                          ({alt.count})
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-6 py-2.5 rounded-xl font-bold text-xs text-white shadow-md hover:opacity-95 transition-all cursor-pointer"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Clear filters
              </button>
            </div>
          </div>
        )}

        {/* 6. Results Grid */}
        {!loading && !error && items.length > 0 && (
          <>
            <div className={`mt-8 ${gridClassName}`}>
              {items.map((item, idx) => (
                <React.Fragment
                  key={
                    itemKey
                      ? itemKey(item, idx)
                      : String(
                          (item as Record<string, unknown>).id ||
                            (item as Record<string, unknown>).Id ||
                            (item as Record<string, unknown>).slug ||
                            (item as Record<string, unknown>).Slug ||
                            idx
                        )
                  }
                >
                  {renderCard(item, idx)}
                </React.Fragment>
              ))}
            </div>

            {/* Pagination / Load More */}
            {hasMore && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="px-8 py-3 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 shadow-sm hover:bg-slate-50 disabled:opacity-50 transition-all flex items-center gap-2 cursor-pointer"
                >
                  {loadingMore ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                      <span>Loading more...</span>
                    </>
                  ) : (
                    <span>Load More Results</span>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default ResultsLayout;