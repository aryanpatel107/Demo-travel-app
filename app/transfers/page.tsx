"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getTransfers } from "@/lib/moduleDataService";
import type { TransferDetail } from "@/data/detailedModuleData";

export default function TransfersListingPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const [transfers, setTransfers] = useState<TransferDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    let isMounted = true;
    getTransfers(brandKey || undefined)
      .then((data) => {
        if (isMounted) {
          setTransfers(data);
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

  const filteredTransfers = useMemo(() => {
    return transfers.filter((t) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.Title.toLowerCase().includes(q) ||
          t.Route.toLowerCase().includes(q) ||
          t.City.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transfers, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Banner */}
      <div className="relative bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white">
        <div className="mx-auto max-w-6xl">
          <nav className="text-xs text-slate-400 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Airport & Intercity Transfers</span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Private Airport & City Chauffeur Transfers
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Clean air-conditioned sedans, SUVs, and luxury vans with flight tracking, 60 minutes free airport waiting, and professional English-speaking drivers.
          </p>

          <div className="mt-6 max-w-lg">
            <input
              type="text"
              placeholder="Search route (e.g. Dubai DXB to Downtown, Bali Airport)..."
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
            Showing <span className="font-bold text-slate-900">{filteredTransfers.length}</span> private transfer routes
          </p>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-white p-4 shadow-sm animate-pulse" />
            ))}
          </div>
        ) : filteredTransfers.length === 0 ? (
          <div className="mt-12 text-center py-16 bg-white rounded-3xl border border-slate-200">
            <span className="text-4xl">🚗</span>
            <h3 className="mt-3 text-lg font-bold text-slate-800">No transfer routes found</h3>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {filteredTransfers.map((item) => {
              const vehicles = item.VehicleTypes || (item as any).vehicleTypes || [];
              const lowestPrice =
                vehicles.length > 0
                  ? Math.min(...vehicles.map((v: any) => Number(v.Price ?? v.price ?? 0)))
                  : 0;
              const firstVehicle = vehicles[0] || {};
              const images = item.Images || (item as any).images || [];
              const title = item.Title || (item as any).title || "Private Transfer";
              const city = item.City || (item as any).city || "";
              const country = item.Country || (item as any).country || "";
              const rating = Number(item.Rating ?? (item as any).rating ?? 4.8);
              const reviewsCount = Number(item.ReviewsCount ?? (item as any).reviewsCount ?? 0);
              const route = item.Route || (item as any).route || "";
              const id = item.Id || (item as any).id || "";
              const mainImage = images[0] || (firstVehicle as any).ImageUrl || (firstVehicle as any).imageUrl || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80";

              return (
                <div
                  key={id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                    <img
                      src={mainImage}
                      alt={title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      📍 {city}, {country}
                    </div>
                    <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                      <span className="text-amber-500">★</span>
                      <span>{rating.toFixed(1)}</span>
                      <span className="text-slate-400 font-normal">({reviewsCount})</span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      🛣️ Route: <span className="font-semibold text-slate-700">{route}</span>
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {vehicles.map((v: any, vidx: number) => (
                        <span key={vidx} className="rounded-lg bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-100">
                          🚘 {v.VehicleModel || v.vehicleModel} ({v.MaxPax || v.maxPax} Pax)
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Starts from</span>
                        <span className="text-lg font-black text-slate-900">
                          {(firstVehicle as any).Currency || (firstVehicle as any).currency || "₹"} {lowestPrice.toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-500"> / vehicle</span>
                      </div>

                      <Link
                        href={`/transfers/${id}`}
                        className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:scale-105"
                        style={{ backgroundColor: resolvedPrimary }}
                      >
                        Choose Vehicle
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
