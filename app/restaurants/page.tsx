"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CrossSellBlock from "@/components/home/CrossSellBlock";
import ModuleHomePage from "@/components/home/ModuleHomePage";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { getRestaurants } from "@/lib/moduleDataService";
import type { RestaurantDetail } from "@/data/detailedModuleData";
import { handleImageError, getModulePlaceholder } from "@/lib/images";

function RestaurantsListingContent() {
  const searchParams = useSearchParams();
  const { branding, primaryColor, brandKey } = useAppConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const [restaurants, setRestaurants] = useState<RestaurantDetail[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(() => {
    return (
      searchParams?.get("city") ||
      searchParams?.get("cuisine") ||
      searchParams?.get("search") ||
      searchParams?.get("q") ||
      ""
    );
  });

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    if (!searchParams) return;
    const q =
      searchParams.get("city") ||
      searchParams.get("cuisine") ||
      searchParams.get("search") ||
      searchParams.get("q") ||
      "";
    if (q.trim() && q !== "All") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchQuery(q.trim());
    }
  }, [searchParams]);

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
      if (searchQuery.trim() && searchQuery !== "All") {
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

  const hasActiveFilters = Boolean(
    searchParams?.get("city") ||
    searchParams?.get("cuisine") ||
    searchParams?.get("search") ||
    searchParams?.get("q")
  );

  if (!hasActiveFilters && (!searchParams || searchParams.toString().length === 0)) {
    return <ModuleHomePage module="RESTAURANT" resolvedPrimary={resolvedPrimary} />;
  }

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
            {filtered.map((r) => {
              const rating = Number(r.Rating || 0);
              const reviews = Number(r.ReviewsCount || 0);
              return (
                <div
                  key={r.Id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link
                    href={`/restaurants/${r.Slug || r.id || r.Id}`}
                    className="relative h-56 w-full overflow-hidden bg-slate-100 block"
                  >
                    <img
                      src={r.Images?.[0] || getModulePlaceholder("restaurant")}
                      alt={r.Name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => handleImageError(e, "restaurant")}
                    />
                    <div className="absolute top-3 left-3 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                      {r.PriceLevel} • {r.Cuisine}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleItemWishlist({
                          id: r.Id,
                          type: "restaurant",
                          title: r.Name,
                          subtitle: r.Cuisine,
                          image: r.Images[0] || "",
                          price: r.PriceLevel,
                          rating: rating > 0 ? rating : undefined,
                          link: `/restaurants/${r.Slug || r.id || r.Id}`,
                          badge: r.PriceLevel,
                          location: `${r.Address}, ${r.City}`,
                        });
                      }}
                      className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                        isWishlisted(r.Id)
                          ? "bg-rose-500 text-white"
                          : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                      }`}
                      title={isWishlisted(r.Id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill={isWishlisted(r.Id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </button>
                    {rating > 0 && (
                      <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                        <span className="text-amber-500">★</span>
                        <span>{rating.toFixed(1)}</span>
                        {reviews > 0 && (
                          <span className="text-slate-400 font-normal">({reviews})</span>
                        )}
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs font-semibold text-slate-500">
                      📍 {r.Address}, {r.City}
                    </span>
                    <Link
                      href={`/restaurants/${r.Slug || r.id || r.Id}`}
                      className="mt-1 text-base font-bold text-slate-900 hover:text-blue-600 transition-colors"
                    >
                      {r.Name}
                    </Link>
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
              );
            })}
          </div>
        )}
      </div>
      <CrossSellBlock resolvedPrimary={resolvedPrimary} />
    </div>
  );
}

export default function RestaurantsListingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 rounded-full border-b-2 border-blue-500"></div>
        </div>
      }
    >
      <RestaurantsListingContent />
    </Suspense>
  );
}

