"use client";

import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import DestinationCard from "@/components/DestinationCard";
import { useWishlist, type UniversalWishlistItem } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { Skeleton } from "@/components/ui/Skeleton";

export default function WishlistPage() {
  const router = useRouter();
  const { wishlist, universalItems, loading, removeItem } = useWishlist();
  const { user } = useAuth();
  const { primaryColor } = useAppConfig();
  const [mounted, setMounted] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.replace("/login?returnUrl=/wishlist");
    }
  }, [mounted, user, router]);

  const brandColor = primaryColor || "#2882c5";

  // Combine items
  const combinedItems = useMemo(() => {
    const list: UniversalWishlistItem[] = [...universalItems];

    // Add backend destinations if not already in list
    wishlist.forEach((item) => {
      const dest = item.destination;
      if (!dest) return;
      if (!list.some((l) => l.id === dest.id)) {
        list.push({
          id: dest.id,
          type: "destination",
          title: dest.name,
          subtitle: `${dest.country}`,
          image: dest.imageUrl,
          price: dest.price ? `₹${dest.price.toLocaleString()}` : undefined,
          rating: dest.rating,
          link: `/destinations/${dest.id}`,
          badge: dest.tags?.[0] || "Featured",
          location: `${dest.name}, ${dest.country}`,
        });
      }
    });

    return list;
  }, [universalItems, wishlist]);

  // Filter items
  const filteredItems = useMemo(() => {
    if (selectedFilter === "ALL") return combinedItems;
    return combinedItems.filter((i) => i.type.toUpperCase() === selectedFilter);
  }, [combinedItems, selectedFilter]);

  // Counts by category
  const counts = useMemo(() => {
    const map: Record<string, number> = {
      ALL: combinedItems.length,
      HOTEL: 0,
      TOUR: 0,
      PACKAGE: 0,
      FLIGHT: 0,
      CRUISE: 0,
      TRANSFER: 0,
      VISA: 0,
      RESTAURANT: 0,
      DESTINATION: 0,
    };
    combinedItems.forEach((i) => {
      const t = i.type.toUpperCase();
      if (map[t] !== undefined) map[t] += 1;
      else map[t] = 1;
    });
    return map;
  }, [combinedItems]);

  if (!mounted || !user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-2">
          <Skeleton className="h-10 w-48 rounded-lg" />
          <Skeleton className="h-5 w-64 rounded-md" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4">
              <Skeleton className="h-52 w-full rounded-xl" />
              <div className="mt-4 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors shadow-sm"
              >
                ← Back to Home
              </Link>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                • Saved Collection
              </span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              My Wishlist
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Hotels, tours, packages, and holiday experiences saved for your next trip.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm">
              {combinedItems.length} {combinedItems.length === 1 ? "Item Saved" : "Items Saved"}
            </span>
            {!user && (
              <Link
                href="/login?returnUrl=/wishlist"
                className="rounded-full border px-4 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 shadow-sm transition"
              >
                Sign in to sync across devices
              </Link>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        {combinedItems.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2 pb-2">
            {[
              { id: "ALL", label: `All (${counts.ALL})` },
              { id: "HOTEL", label: `Hotels (${counts.HOTEL || 0})` },
              { id: "TOUR", label: `Tours (${counts.TOUR || 0})` },
              { id: "PACKAGE", label: `Packages (${counts.PACKAGE || 0})` },
              { id: "FLIGHT", label: `Flights (${counts.FLIGHT || 0})` },
              { id: "CRUISE", label: `Cruises (${counts.CRUISE || 0})` },
              { id: "TRANSFER", label: `Transfers (${counts.TRANSFER || 0})` },
              { id: "VISA", label: `Visas (${counts.VISA || 0})` },
              { id: "RESTAURANT", label: `Dining (${counts.RESTAURANT || 0})` },
              { id: "DESTINATION", label: `Destinations (${counts.DESTINATION || 0})` },
            ]
              .filter((f) => f.id === "ALL" || (counts[f.id] && counts[f.id] > 0))
              .map((tab) => {
                const active = selectedFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedFilter(tab.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all shadow-sm ${
                      active
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
          </div>
        )}

        {/* Empty State */}
        {combinedItems.length === 0 ? (
          <div className="mx-auto max-w-lg py-16 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-sm border border-slate-200">
              <span className="text-3xl">🤍</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Your wishlist is empty
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Explore our verified hotels, curated holiday tours, and travel packages.
              Tap the heart icon on any card to save it here for later booking!
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/hotels"
                className="rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                style={{ backgroundColor: brandColor }}
              >
                Explore Hotels
              </Link>
              <Link
                href="/tours"
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition"
              >
                Browse Tours
              </Link>
              <Link
                href="/packages"
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition"
              >
                Holiday Packages
              </Link>
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            No saved items in this category.
          </div>
        ) : (
          /* Cards Grid */
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  {/* Card Image */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                    {item.image && !item.image.includes("/placeholders/") ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-2xl mb-1">❤️</span>
                        <span className="text-xs font-semibold text-slate-200 line-clamp-1">{item.title}</span>
                      </div>
                    )}
                    {item.badge && (
                      <span className="absolute top-3 left-3 rounded-lg bg-black/60 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                        {item.badge}
                      </span>
                    )}
                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-rose-600 shadow-md backdrop-blur-md hover:bg-rose-50 hover:scale-110 active:scale-95 transition"
                      title="Remove from wishlist"
                    >
                      ❤️
                    </button>
                    {item.rating && (
                      <div className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-2 py-0.5 text-xs font-bold text-amber-800 shadow-sm backdrop-blur-md">
                        ★ {Number(item.rating).toFixed(1)}
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5">
                    {item.location && (
                      <p className="text-xs font-medium text-slate-500">
                        📍 {item.location}
                      </p>
                    )}
                    <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between border-t border-slate-100 p-4 pt-3">
                  <div>
                    {item.price && (
                      <>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">From</span>
                        <span className="text-base font-black text-slate-900">{item.price}</span>
                      </>
                    )}
                  </div>
                  <Link
                    href={item.link}
                    className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                    style={{ backgroundColor: brandColor }}
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
