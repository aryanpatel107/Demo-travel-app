"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getRestaurants } from "@/lib/moduleDataService";
import type { RestaurantDetail } from "@/data/detailedModuleData";

export default function RestaurantsListingPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const [restaurants, setRestaurants] = useState<RestaurantDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    let isMounted = true;
    getRestaurants(brandKey || undefined)
      .then((data) => {
        if (isMounted) {
          setRestaurants(data);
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

  const filtered = useMemo(() => {
    return restaurants.filter((r) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.Name.toLowerCase().includes(q) ||
          r.Cuisine.toLowerCase().includes(q) ||
          r.City.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [restaurants, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="relative bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white">
        <div className="mx-auto max-w-6xl">
          <nav className="text-xs text-slate-400 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Indian & Veg Dining</span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Curated Indian, Jain & Pure Veg Restaurants
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Savor authentic North Indian, Gujarati thalis, Kathiyawadi cuisine and 100% pure vegetarian Jain dining across global tourist hubs.
          </p>

          <div className="mt-6 max-w-md">
            <input
              type="text"
              placeholder="Search restaurant, cuisine (e.g. Jain Thali, Dubai, Bali)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <p className="text-sm font-semibold text-slate-600">
            Showing <span className="font-bold text-slate-900">{filtered.length}</span> curated restaurants
          </p>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-white p-4 shadow-sm animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-12 text-center py-16 bg-white rounded-3xl border border-slate-200">
            <span className="text-4xl">🍽️</span>
            <h3 className="mt-3 text-lg font-bold text-slate-800">No restaurants found</h3>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {filtered.map((r) => (
              <div
                key={r.Id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                  <img
                    src={r.Images[0]}
                    alt={r.Name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    {r.PriceLevel} • {r.Cuisine}
                  </div>
                  <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                    <span className="text-amber-500">★</span>
                    <span>{r.Rating.toFixed(1)}</span>
                    <span className="text-slate-400 font-normal">({r.ReviewsCount})</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-semibold text-slate-500">
                    📍 {r.Address}, {r.City}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {r.Name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    🕒 Hours: <span className="font-semibold text-slate-700">{r.OpeningHours}</span>
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.Features.map((f, fidx) => (
                      <span key={fidx} className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-100">
                        🌱 {f}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-700">
                      📞 {r.Phone}
                    </span>

                    <Link
                      href={`/restaurants/${r.Id}`}
                      className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:scale-105"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      View Menu & Reserve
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
