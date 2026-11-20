"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/set-state-in-effect */

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ModuleHomePage from "@/components/home/ModuleHomePage";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import {
  getHotels,
  getTours,
  getTransfers,
  getFlightOffers,
  calculateBuildPackage,
  createRealBooking,
} from "@/lib/moduleDataService";

function BuildPackageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { branding, primaryColor, brandKey } = useAppConfig();
  const isTechnoheaven = brandKey === "mytravel";
  const portalBrandName = isTechnoheaven ? "Technoheaven" : "Gujju Tours";
  const { user } = useAuth();
  const { formatPrice, currency } = useLocalization();

  // Builder state
  const [destination, setDestination] = useState(() => {
    return searchParams?.get("destination") || "Dubai";
  });
  const [nights, setNights] = useState(() => {
    const n = Number(searchParams?.get("nights"));
    return n > 0 ? n : 4;
  });
  const [adultsCount, setAdultsCount] = useState(() => {
    const g = searchParams?.get("guests") || "";
    if (g.includes("1 Adult")) return 1;
    if (g.includes("Family")) return 4;
    return 2;
  });
  const [childrenCount] = useState(() => {
    const g = searchParams?.get("guests") || "";
    if (g.includes("Child") || g.includes("1 Child")) return 1;
    return 0;
  });

  // Available inventory components
  const [hotels, setHotels] = useState<any[]>([]);
  const [tours, setTours] = useState<any[]>([]);
  const [transfers, setTransfers] = useState<any[]>([]);
  const [flightOffers, setFlightOffers] = useState<any[]>([]);
  const [loadingInventory, setLoadingInventory] = useState(true);

  // Selected components
  const [selectedHotelId, setSelectedHotelId] = useState<string>("");
  const [selectedFlightId, setSelectedFlightId] = useState<string>("");
  const [selectedTransferId, setSelectedTransferId] = useState<string>("");
  const [selectedTourIds, setSelectedTourIds] = useState<string[]>([]);

  // Calculation results
  const [calculating, setCalculating] = useState(false);
  const [pricingBreakdown, setPricingBreakdown] = useState<any>(null);

  // Passenger state
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  });
  const [specialNotes, setSpecialNotes] = useState("Pure Veg Jain meals requested where applicable");

  // Booking result modal
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [savedBooking, setSavedBooking] = useState<any | null>(null);
  const [successModal, setSuccessModal] = useState(false);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  const isBuilderActive = Boolean(
    searchParams?.get("builder") ||
    searchParams?.get("hotel") ||
    searchParams?.get("flight") ||
    searchParams?.get("nights") ||
    searchParams?.get("guests") ||
    searchParams?.get("destination")
  );

  if (!isBuilderActive && (!searchParams || searchParams.toString().length === 0)) {
    redirect(getCanonicalModuleUrl("BUILDPACKAGE"));
  }

  useEffect(() => {
    if (user) {
      if (user.name && !leadName) setLeadName(user.name);
      if (user.email && !leadEmail) setLeadEmail(user.email);
    }
  }, [user]);

  // Load inventory from SQL Server API
  useEffect(() => {
    let isMounted = true;
    setLoadingInventory(true);

    Promise.all([
      getHotels(brandKey || "wanderly"),
      getTours(brandKey || "wanderly"),
      getTransfers(brandKey || "wanderly"),
      getFlightOffers(brandKey || "wanderly"),
    ])
      .then(([hList, tList, trList, fList]) => {
        if (isMounted) {
          setHotels(hList || []);
          setTours(tList || []);
          setTransfers(trList || []);
          setFlightOffers(fList || []);

          const firstH = hList[0]?.Id || (hList[0] as any)?.id || "";
          if (firstH) setSelectedHotelId(firstH);
          const firstF = fList[0]?.Id || (fList[0] as any)?.id || "";
          if (firstF) setSelectedFlightId(firstF);
          const firstTr = trList[0]?.Id || (trList[0] as any)?.id || "";
          if (firstTr) setSelectedTransferId(firstTr);
          const firstT = tList[0]?.Id || (tList[0] as any)?.id || "";
          if (firstT) setSelectedTourIds([firstT]);

          setLoadingInventory(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoadingInventory(false);
      });

    return () => {
      isMounted = false;
    };
  }, [brandKey]);

  // Recalculate dynamic package bundle whenever components or pax change
  useEffect(() => {
    if (!selectedHotelId && !selectedFlightId && !selectedTransferId && selectedTourIds.length === 0) return;

    let isMounted = true;
    setCalculating(true);

    calculateBuildPackage({
      destination,
      nights,
      adultsCount,
      childrenCount,
      hotelId: selectedHotelId || undefined,
      flightOfferId: selectedFlightId || undefined,
      transferServiceId: selectedTransferId || undefined,
      tourIds: selectedTourIds,
      brandId: brandKey || "wanderly",
    })
      .then((calc) => {
        if (isMounted && calc) {
          setPricingBreakdown(calc);
          setCalculating(false);
        }
      })
      .catch(() => {
        if (isMounted) setCalculating(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedHotelId, selectedFlightId, selectedTransferId, selectedTourIds, nights, adultsCount, childrenCount, brandKey]);

  const toggleTourSelection = (tourId: string) => {
    setSelectedTourIds((prev) =>
      prev.includes(tourId) ? prev.filter((id) => id !== tourId) : [...prev, tourId]
    );
  };

  const handleBookCustomPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }
    if (!leadName.trim() || !leadPhone.trim()) {
      setBookingError("Please provide the primary traveler name and contact phone number.");
      return;
    }
    if (!leadEmail.trim() || !leadEmail.includes("@")) {
      setBookingError("Please provide a valid Email Address for your custom package voucher.");
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const selectedHotel = hotels.find((h) => (h.Id || h.id) === selectedHotelId);
      const estPrice = pricingBreakdown?.grandTotal || 52000;

      const res = await createRealBooking({
        moduleType: "BUILDPACKAGE",
        itemId: "bp-custom-combo",
        itemTitle: `Custom Holiday: ${destination} (${nights} Nights)`,
        itemSubtitle: `${selectedHotel?.Name || "4-Star Resort"} + Flights + Airport Transfers + ${selectedTourIds.length} Tours`,
        itemImage: selectedHotel?.Images?.[0] || "/placeholders/package.svg",
        brandId: isTechnoheaven ? "mytravel" : "gujjutours",
        userId: user?.id,
        customerName: leadName.trim(),
        customerEmail: leadEmail.trim(),
        customerPhone: leadPhone.trim(),
        specialRequests: `${specialNotes}. Components: Hotel ${selectedHotelId}, Flight ${selectedFlightId}, Transfer ${selectedTransferId}, Tours: ${selectedTourIds.join(", ")}`,
        startDate,
        optionName: `Custom Bundle: ${nights} Nights (${adultsCount + childrenCount} Pax)`,
        guestsCount: adultsCount + childrenCount,
        adultsCount,
        childrenCount,
        infantsCount: 0,
        clientEstimatedPrice: estPrice,
        currency: currency || "INR",
        bookingDetailsJson: JSON.stringify({
          destination,
          nights,
          adultsCount,
          childrenCount,
          hotelId: selectedHotelId,
          flightId: selectedFlightId,
          transferId: selectedTransferId,
          tourIds: selectedTourIds,
          inclusions: pricingBreakdown?.inclusions || [],
          bundleDiscount: pricingBreakdown?.bundleDiscount || 0,
        }),
      });

      setSavedBooking(res);
      setSuccessModal(true);
    } catch (err: any) {
      setBookingError(err?.message || "Failed to confirm custom package in database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-body pb-24">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="mx-auto max-w-6xl">
          <nav className="text-xs text-slate-400 mb-2 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Build Your Own Holiday Package</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="rounded-full bg-orange-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-300 border border-orange-500/30">
                🧳 Dynamic Itinerary & Combo Builder
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-2 text-white">
                Customize Your Perfect Holiday Bundle
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
                Mix and match luxury stays, return flights, chauffeur airport transfers, and top-rated excursions. Enjoy an automatic 20% bundle discount on combined bookings.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-3.5 py-1.5 text-xs font-bold">
                ✓ 20% Multi-Module Bundle Savings Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Interactive Holiday Configurator */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Destination & Nights */}
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 mb-4">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-orange-100 text-xs font-black text-orange-700">1</span>
                <h2 className="text-base font-bold text-slate-900">Trip Destination & Duration</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Destination</label>
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none"
                  >
                    <option value="Dubai">Dubai, UAE</option>
                    <option value="Langkawi">Langkawi, Malaysia</option>
                    <option value="Singapore">Singapore</option>
                    <option value="Maldives">Maldives</option>
                    <option value="Kashmir">Kashmir, India</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Duration (Nights)</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setNights(Math.max(2, nights - 1))}
                      className="h-8 w-8 rounded-lg border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-slate-900 flex-1 text-center">{nights} Nights ({nights + 1} Days)</span>
                    <button
                      type="button"
                      onClick={() => setNights(nights + 1)}
                      className="h-8 w-8 rounded-lg border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Travelers</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAdultsCount(Math.max(1, adultsCount - 1))}
                      className="h-8 w-8 rounded-lg border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-slate-900 flex-1 text-center">{adultsCount} Adults</span>
                    <button
                      type="button"
                      onClick={() => setAdultsCount(adultsCount + 1)}
                      className="h-8 w-8 rounded-lg border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Choose Hotel */}
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-orange-100 text-xs font-black text-orange-700">2</span>
                  <h2 className="text-base font-bold text-slate-900">Select Hotel & Stay</h2>
                </div>
                <span className="text-xs text-slate-400 font-medium">Included in bundle</span>
              </div>

              {loadingInventory ? (
                <div className="h-24 bg-slate-100 rounded-2xl animate-pulse" />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {hotels.slice(0, 4).map((h) => {
                    const isSelected = selectedHotelId === (h.Id || h.id);
                    return (
                      <div
                        key={h.Id || h.id}
                        onClick={() => setSelectedHotelId(h.Id || h.id)}
                        className={`cursor-pointer rounded-2xl border p-3.5 transition-all flex gap-3 items-center ${
                          isSelected
                            ? "border-orange-500 bg-orange-50/50 ring-2 ring-orange-300 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <img
                          src={(h.Images && h.Images[0]) || "/placeholders/package.svg"}
                          alt={h.Name}
                          className="h-16 w-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-bold text-xs text-slate-900 truncate">{h.Name}</h4>
                          <p className="text-[10px] text-slate-500 truncate">{h.City}, {h.Country}</p>
                          <div className="mt-1 flex items-center justify-between text-[11px]">
                            <span className="text-amber-500 font-bold">★ {h.Rating || 4.8}</span>
                            <span className="font-extrabold text-slate-800">{formatPrice(h.PriceFrom || 0)}/nt</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Step 3: Flight Option */}
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-orange-100 text-xs font-black text-orange-700">3</span>
                  <h2 className="text-base font-bold text-slate-900">Select Airline & Flight Option</h2>
                </div>
                <span className="text-xs text-slate-400 font-medium">Return tickets</span>
              </div>

              <div className="space-y-2">
                {flightOffers.slice(0, 3).map((f) => {
                  const isSelected = selectedFlightId === (f.Id || f.id);
                  return (
                    <div
                      key={f.Id || f.id}
                      onClick={() => setSelectedFlightId(f.Id || f.id)}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? "border-orange-500 bg-orange-50/50 ring-2 ring-orange-300 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-xl border border-sky-100">
                          ✈️
                        </span>
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{f.Airline} ({f.FlightNumber})</h4>
                          <p className="text-[10px] text-slate-500">{f.OriginCity} ⇄ {f.DestinationCity} • {f.FlightType || "Non-stop Return"}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-extrabold text-xs text-slate-900 block">{formatPrice(f.Price || 15000)}</span>
                        <span className="text-[10px] text-slate-400">per traveler</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Airport Chauffeur */}
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-orange-100 text-xs font-black text-orange-700">4</span>
                  <h2 className="text-base font-bold text-slate-900">Airport Transfer & Chauffeur</h2>
                </div>
                <span className="text-xs text-slate-400 font-medium">Both ways</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {transfers.slice(0, 2).map((tr) => {
                  const isSelected = selectedTransferId === (tr.Id || tr.id);
                  return (
                    <div
                      key={tr.Id || tr.id}
                      onClick={() => setSelectedTransferId(tr.Id || tr.id)}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition-all flex items-center gap-3 ${
                        isSelected
                          ? "border-orange-500 bg-orange-50/50 ring-2 ring-orange-300 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-xl">
                        🚐
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xs text-slate-900 truncate">{tr.Title}</h4>
                        <p className="text-[10px] text-slate-500">Private AC Chauffeur</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 5: Attractions & Tours (Multiselect) */}
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-orange-100 text-xs font-black text-orange-700">5</span>
                  <h2 className="text-base font-bold text-slate-900">Select Tours & Activities</h2>
                </div>
                <span className="text-xs text-slate-400 font-medium">{selectedTourIds.length} Selected</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tours.slice(0, 4).map((t) => {
                  const isSelected = selectedTourIds.includes(t.Id || t.id);
                  return (
                    <div
                      key={t.Id || t.id}
                      onClick={() => toggleTourSelection(t.Id || t.id)}
                      className={`cursor-pointer rounded-2xl border p-3 transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? "border-orange-500 bg-orange-50/50 ring-2 ring-orange-300"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="rounded text-orange-600 focus:ring-0"
                        />
                        <div className="truncate">
                          <h4 className="font-bold text-xs text-slate-900 truncate">{t.Title}</h4>
                          <span className="text-[10px] text-slate-500">{t.Duration} • {t.City}</span>
                        </div>
                      </div>
                      <span className="font-bold text-xs text-slate-800 shrink-0">
                        {formatPrice(t.Price || 0)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Price Summary & Passenger Checkout */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[10px] uppercase font-bold tracking-wider text-orange-600 block">
                  Combo Calculation
                </span>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-sm font-extrabold text-slate-900">
                    Custom {destination} Bundle
                  </span>
                  <span className="rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5">
                    -20% Bundle Deal
                  </span>
                </div>
              </div>

              {/* Dynamic Inclusions List */}
              <div className="mt-4 space-y-1.5 text-xs text-slate-600 border-b border-slate-100 pb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Package Inclusions
                </span>
                {(pricingBreakdown?.inclusions || [
                  `Hotel Stay (${nights} Nights)`,
                  `Roundtrip Flights for ${adultsCount} Travelers`,
                  "Private Airport Chauffeur",
                  `${selectedTourIds.length} Signature Guided Excursions`,
                ]).map((inc: string, idx: number) => (
                  <div key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span className="text-slate-700 text-[11px] leading-tight">{inc}</span>
                  </div>
                ))}
              </div>

              {/* Price Calculation Details */}
              <div className="mt-4 rounded-2xl bg-slate-50 p-3.5 text-xs border border-slate-200/80 space-y-2">
                <div className="flex justify-between text-slate-500">
                  <span>Regular Subtotal:</span>
                  <span>{formatPrice(pricingBreakdown?.subtotal || 65000)}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Bundle Discount (20%):</span>
                  <span>- {formatPrice(pricingBreakdown?.bundleDiscount || 13000)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Taxes & Tourism Fees:</span>
                  <span>Included</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between font-extrabold text-slate-900 text-base">
                  <span>Package Total:</span>
                  <span className="text-orange-600">
                    {formatPrice(pricingBreakdown?.grandTotal || 52000)}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 text-right">
                  Approx {formatPrice(pricingBreakdown?.perPersonPrice || 26000)} / traveler
                </div>
              </div>

              {/* Passenger Checkout Form */}
              <form onSubmit={handleBookCustomPackage} className="mt-5 space-y-3">
                {!user && (
                  <div className="rounded-xl bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
                    <span className="text-base leading-none">🔒</span>
                    <div>
                      <p className="font-bold">Login Required</p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Please log in to your {portalBrandName} account to book this custom holiday bundle.
                      </p>
                    </div>
                  </div>
                )}

                {bookingError && (
                  <div className="rounded-xl bg-red-50 p-2.5 text-xs font-semibold text-red-700 border border-red-200">
                    ⚠️ {bookingError}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Lead Traveler Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Full Name as per Passport"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">WhatsApp Mobile</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 9875095616"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Travel Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || calculating}
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {isSubmitting
                    ? isTechnoheaven
                      ? "Reserving Custom Package..."
                      : "Reserving Custom Package in DB..."
                    : !user
                    ? `🔒 Sign In to Book with ${portalBrandName}`
                    : "Book Custom Holiday Bundle"}
                </button>
              </form>

              {!isTechnoheaven && (
                <div className="mt-3 text-center text-[10px] text-slate-400">
                  🔒 Guaranteed Net Rates • Persistent SQL Server Booking
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {successModal && savedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-3 text-xl font-black text-slate-900">Custom Package Booked!</h3>
            <p className="mt-1 text-xs text-slate-500">
              Your customized holiday package to <span className="font-bold text-slate-800">{destination}</span> is successfully confirmed{isTechnoheaven ? "." : " and stored in SQL Server."}
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-left text-xs text-slate-700 border border-slate-200 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-blue-600">{savedBooking.bookingReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Voucher Reference:</span>
                <span className="font-mono font-bold text-emerald-600">{savedBooking.voucherNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{savedBooking.bookingStatus}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold">
                <span>Total Amount:</span>
                <span>{formatPrice(savedBooking.totalPrice || 0)}</span>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <Link
                href="/my-bookings"
                className="flex-1 rounded-xl py-2.5 text-xs font-bold text-white shadow-sm inline-flex items-center justify-center"
                style={{ backgroundColor: resolvedPrimary }}
              >
                View in My Bookings
              </Link>
              <button
                type="button"
                onClick={() => setSuccessModal(false)}
                className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BuildPackagePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 rounded-full border-b-2 border-blue-500"></div>
        </div>
      }
    >
      <BuildPackageContent />
    </Suspense>
  );
}
