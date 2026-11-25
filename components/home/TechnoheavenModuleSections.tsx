"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { PackageDetail } from "@/data/detailedModuleData";
import {
  getDestinations,
  getPackages,
  type DestinationSummary,
} from "@/lib/moduleDataService";
import {
  useLocalization,
  type CurrencyCode,
} from "@/components/localization/LocalizationContext";

interface TechnoheavenModuleSectionsProps {
  resolvedPrimary: string;
}

export default function TechnoheavenModuleSections({ resolvedPrimary }: TechnoheavenModuleSectionsProps) {
  const { formatPrice } = useLocalization();
  const [packages, setPackages] = useState<PackageDetail[]>([]);
  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getPackages("mytravel"), getDestinations("mytravel")])
      .then(([pkgs, dests]) => {
        if (!active) return;
        setPackages(pkgs.slice(0, 4));
        setDestinations(
          dests.filter((d) => d.brand === "mytravel" || d.brand === "techno-b2b" || !d.brand).slice(0, 4)
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const accentColor = resolvedPrimary || "#00aacf";

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* 1. Signature B2B Packages (Live from SQL Server) */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#00aacf]">
              GLOBAL CURATED EXPEDITIONS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Top Trending Travel Packages
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Hand-picked itineraries with certified guides, premium hotels, and seamless local transfers.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/packages"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-[#00aacf] hover:text-[#00aacf]"
            >
              <span>View All Packages</span>
              <span>→</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading && packages.length === 0
            ? Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-80 rounded-2xl border border-slate-200 bg-slate-100 animate-pulse" />
              ))
            : packages.map((pkg) => {
                const pkgImage = pkg.Images?.[0] || "";
                const daysText = `${pkg.DurationDays} Days / ${pkg.DurationNights} Nights`;
                const locationText = pkg.Destinations?.join(", ") || pkg.Title;
                const tags = (pkg.Inclusions?.length ? pkg.Inclusions : pkg.Destinations || []).slice(0, 3);

                return (
                  <div
                    key={pkg.Id}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div>
                      <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                        {pkgImage && !pkgImage.includes("/placeholders/") ? (
                          <Image
                            src={pkgImage}
                            alt={pkg.Title}
                            fill
                            className="object-cover transition duration-500 group-hover:scale-105"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center p-3 text-center text-white">
                            <span className="text-2xl mb-1">🏖️</span>
                            <span className="text-xs font-semibold line-clamp-1">{pkg.Title}</span>
                          </div>
                        )}
                        <div className="absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                          ★ {pkg.Rating || 4.9} ({pkg.ReviewsCount || 120})
                        </div>
                        <div className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-slate-800 backdrop-blur-sm">
                          {daysText}
                        </div>
                      </div>

                      <div className="p-4">
                        <span className="text-[11px] font-bold text-[#00aacf] block mb-1">
                          📍 {locationText}
                        </span>
                        <h3 className="font-bold text-slate-900 text-sm line-clamp-2 leading-snug">
                          {pkg.Title}
                        </h3>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {tags.map((tag, i) => (
                            <span
                              key={i}
                              className="rounded-md bg-slate-50 border border-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 line-clamp-1"
                            >
                              ✓ {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 p-4 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">From</span>
                        <span className="text-lg font-black text-slate-900">
                          {formatPrice(Number(pkg.Price || 0), (pkg.Currency || "USD") as CurrencyCode)}
                        </span>
                      </div>
                      <Link
                        href={`/packages/${pkg.Id}`}
                        className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-90"
                        style={{ backgroundColor: accentColor }}
                      >
                        Book Trip
                      </Link>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>

      {/* 2. Popular Regions Grid (Live from SQL Server) */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 p-8 sm:p-12 text-white shadow-xl">
        <div className="max-w-2xl mb-8">
          <span className="inline-block rounded-full bg-teal-400/20 px-3 py-1 text-xs font-bold text-teal-300 border border-teal-400/30 mb-3">
            POPULAR CONTINENTAL DESTINATIONS
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            Explore Iconic Regions With Technoheaven
          </h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            From the mystical Scottish highlands to the ancient wonders of Cairo and Mediterranean coasts, unlock seamless reservations across 120+ countries.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {destinations.map((dest) => (
            <Link
              key={dest.id}
              href={`/packages?destination=${encodeURIComponent(dest.name)}`}
              className="group relative h-48 overflow-hidden rounded-2xl border border-white/20 shadow-md transition hover:scale-105"
            >
              {dest.imageUrl && !dest.imageUrl.includes("/placeholders/") ? (
                <Image
                  src={dest.imageUrl}
                  alt={dest.name}
                  fill
                  className="object-cover brightness-[0.75] transition duration-500 group-hover:scale-110 group-hover:brightness-90"
                  sizes="(max-width: 640px) 50vw, 25vw"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center p-3 text-center">
                  <span className="text-2xl mb-1">📍</span>
                  <span className="text-xs font-semibold text-white">{dest.name}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <h4 className="text-base font-extrabold text-white">{dest.name}</h4>
                <p className="text-xs text-teal-200 mt-0.5">{dest.duration || dest.country}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 3. Technoheaven Trust Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-2xl mb-4 text-[#00aacf]">
            🌐
          </div>
          <h3 className="font-extrabold text-base text-slate-900">Global Travel Technology</h3>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Direct integration with world-class airlines, 500,000+ luxury and boutique hotels, and licensed tour operators.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-2xl mb-4 text-[#e7ac72]">
            ⚡
          </div>
          <h3 className="font-extrabold text-base text-slate-900">Instant Automated Vouchers</h3>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Real-time confirmation with PDF travel itineraries, e-tickets, and verified booking references.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl mb-4 text-blue-600">
            🛡️
          </div>
          <h3 className="font-extrabold text-base text-slate-900">24/7 Dedicated Assistance</h3>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Multilingual travel specialists on standby via WhatsApp and phone to assist before and during your journey.
          </p>
        </div>
      </div>
    </section>
  );
}

