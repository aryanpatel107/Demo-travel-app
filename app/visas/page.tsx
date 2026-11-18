"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CrossSellBlock from "@/components/home/CrossSellBlock";
import ModuleHomePage from "@/components/home/ModuleHomePage";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getVisas } from "@/lib/moduleDataService";
import { handleImageError } from "@/lib/images";
import type { VisaDetail } from "@/data/detailedModuleData";

function VisasListingContent() {
  const searchParams = useSearchParams();
  const { branding, primaryColor, brandKey } = useAppConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice } = useLocalization();
  const [visas, setVisas] = useState<VisaDetail[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(() => {
    return (
      searchParams?.get("destination") ||
      searchParams?.get("search") ||
      searchParams?.get("country") ||
      ""
    );
  });

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    if (!searchParams) return;
    const q =
      searchParams.get("destination") ||
      searchParams.get("search") ||
      searchParams.get("country") ||
      "";
    if (q.trim() && q !== "All") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchQuery(q.trim());
    }
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;
    getVisas(brandKey || undefined)
      .then((data) => {
        if (isMounted) {
          setVisas(data);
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

  const filteredVisas = useMemo(() => {
    return visas.filter((v) => {
      if (searchQuery.trim() && searchQuery !== "All") {
        const q = searchQuery.toLowerCase();
        return (
          v.Country.toLowerCase().includes(q) ||
          v.Title.toLowerCase().includes(q) ||
          v.Description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [visas, searchQuery]);

  const hasActiveFilters = Boolean(
    searchParams?.get("destination") ||
    searchParams?.get("search") ||
    searchParams?.get("country") ||
    searchParams?.get("nationality") ||
    searchParams?.get("livingCountry")
  );

  if (!hasActiveFilters && (!searchParams || searchParams.toString().length === 0)) {
    return <ModuleHomePage module="VISA" resolvedPrimary={resolvedPrimary} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Banner */}
      <div className="relative bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white">
        <div className="mx-auto max-w-6xl">
          <nav className="text-xs text-slate-400 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Tourist Visas & Document Assistance</span>
          </nav>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Express Tourist & Business E-Visas
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            99.4% approval rate with step-by-step document verification, government fee transparency, and express 24-72 hour visa issuance.
          </p>

          <div className="mt-6 max-w-md">
            <input
              type="text"
              placeholder="Search visa country (e.g. Dubai, Singapore, Thailand)..."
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
            Showing <span className="font-bold text-slate-900">{filteredVisas.length}</span> destinations with express visa processing
          </p>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-white p-4 shadow-sm animate-pulse" />
            ))}
          </div>
        ) : filteredVisas.length === 0 ? (
          <div className="mt-12 text-center py-16 bg-white rounded-3xl border border-slate-200">
            <span className="text-4xl">🛂</span>
            <h3 className="mt-3 text-lg font-bold text-slate-800">No visa destinations found</h3>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {filteredVisas.map((visa) => {
              const visaTypes = Array.isArray(visa.VisaTypes) ? visa.VisaTypes : [];
              const lowestFee =
                visaTypes.length > 0
                  ? Math.min(...visaTypes.map((vt) => vt.Fees || 0))
                  : 0;
              const firstType = visaTypes[0];
              return (
                <div
                  key={visa.Id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link
                    href={`/visas/${visa.Slug || visa.id || visa.Id}`}
                    className="relative h-56 w-full overflow-hidden bg-slate-100 block"
                  >
                    <img
                      src={visa.HeroImage}
                      alt={visa.Country}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => handleImageError(e, "VISA")}
                    />
                    <div className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      {visa.Country} Tourist E-Visa
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleItemWishlist({
                          id: visa.Id,
                          type: "visa",
                          title: visa.Title,
                          subtitle: `${visa.Country} Tourist E-Visa`,
                          image: visa.HeroImage || "",
                          price: `${firstType?.Currency || "₹"} ${lowestFee.toLocaleString()}`,
                          link: `/visas/${visa.Slug || visa.id || visa.Id}`,
                          badge: `${visa.SuccessRate}% Approval`,
                          location: visa.Country,
                        });
                      }}
                      className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                        isWishlisted(visa.Id)
                          ? "bg-rose-500 text-white"
                          : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                      }`}
                      title={isWishlisted(visa.Id) ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill={isWishlisted(visa.Id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </button>
                    <div className="absolute bottom-3 right-3 rounded-xl bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white shadow-md flex items-center gap-1">
                      <span>✓</span>
                      <span>{visa.SuccessRate}% Approval Rate</span>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <Link
                      href={`/visas/${visa.Slug || visa.id || visa.Id}`}
                      className="text-base font-bold text-slate-900 hover:text-blue-600 transition-colors"
                    >
                      {visa.Title}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                      {visa.Description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {visaTypes.map((vt, vidx) => (
                        <span key={vidx} className="rounded-lg bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-100">
                          🛂 {vt.Name} ({vt.ProcessingTime})
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Visa Fees from</span>
                        <span className="text-lg font-black text-slate-900">
                          {formatPrice(lowestFee)}
                        </span>
                        <span className="text-xs text-slate-500"> / applicant</span>
                      </div>

                      <Link
                        href={`/visas/${visa.Id}`}
                        className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:scale-105"
                        style={{ backgroundColor: resolvedPrimary }}
                      >
                        Apply E-Visa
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

export default function VisasListingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 rounded-full border-b-2 border-blue-500"></div>
        </div>
      }
    >
      <VisasListingContent />
    </Suspense>
  );
}

