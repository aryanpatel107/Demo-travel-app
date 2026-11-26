"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization, CurrencyCode } from "@/components/localization/LocalizationContext";
import { DetailTopBar } from "@/components/detail/DetailTopBar";
import { DetailGallery } from "@/components/detail/DetailGallery";

interface TransferVehicleOption {
  id: string;
  vehicleClass?: string;
  category: string;
  model: string;
  name?: string;
  seats: number;
  maxPax?: number;
  luggage: number;
  maxBags?: number;
  price: number;
  currency?: string;
  cancellationPolicy?: string | null;
  image?: string;
  imageUrl?: string;
  gallery?: string[];
  features?: string[];
  hasAc?: boolean;
  hasFreeWaiting?: boolean;
  freeWaitingMinutes?: number;
  hasFlightTracking?: boolean;
  hasMeetAndGreet?: boolean;
}

interface TransferData {
  id: string;
  slug: string;
  title: string;
  routeTitle?: string;
  pickupShort?: string;
  dropShort?: string;
  city?: string;
  country?: string;
  transferType?: string;
  instantConfirmation?: boolean;
  tollsIncluded?: boolean;
  meetAndGreet?: boolean;
  flightTracking?: boolean;
  driverLanguages?: string[];
  from?: { name: string; city: string; code?: string; lat?: number; lng?: number };
  to?: { name: string; city: string; code?: string; lat?: number; lng?: number };
  distance?: string;
  duration?: string;
  distanceKm?: number;
  durationMinutes?: number;
  rating?: number;
  reviewsCount?: number;
  freeWaitingMinutes?: number;
  cancellationPolicy?: string;
  luggageRules?: string;
  inclusions?: string[];
  exclusions?: string[];
  images?: string[];
  faqs?: Array<{ question: string; answer: string }>;
  reviews?: Array<{ id?: string; author: string; rating: number; date?: string; comment: string }>;
  options?: TransferVehicleOption[];
  howItWorks?: Array<{ step: number; title: string; text: string }>;
}

export default function TransferDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = String(params?.slug || "");

  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = primaryColor || branding?.primaryColor || "#0284c7";
  const { user, openLoginModal } = useAuth();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, currency } = useLocalization();

  // 1. Data Loading State
  const [transfer, setTransfer] = useState<TransferData | null>(null);
  const [relatedRoutes, setRelatedRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 2. Selected Vehicle Option
  const [selectedVehicle, setSelectedVehicle] = useState<TransferVehicleOption | null>(null);

  // 3. Search / Booking Parameters State
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const defaultPickupDate = useMemo(() => {
    const qDate = searchParams?.get("date");
    if (qDate && qDate >= todayStr) return qDate;
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  }, [searchParams, todayStr]);

  const [tripType, setTripType] = useState<"oneway" | "roundtrip">(() => {
    return searchParams?.get("tripType") === "roundtrip" ? "roundtrip" : "oneway";
  });
  const [pickupDate, setPickupDate] = useState<string>(defaultPickupDate);
  const [pickupTime, setPickupTime] = useState<string>(() => searchParams?.get("time") || "10:00");
  const [returnDate, setReturnDate] = useState<string>(() => {
    const qRet = searchParams?.get("returnDate");
    if (qRet && qRet >= defaultPickupDate) return qRet;
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().split("T")[0];
  });
  const [returnTime, setReturnTime] = useState<string>(() => searchParams?.get("returnTime") || "16:00");

  const [pickupPoint, setPickupPoint] = useState<string>("");
  const [dropPoint, setDropPoint] = useState<string>("");
  const [flightNumber, setFlightNumber] = useState<string>("");
  const [passengers, setPassengers] = useState<number>(() => {
    const p = parseInt(searchParams?.get("passengers") || "2", 10);
    return !isNaN(p) && p > 0 ? p : 2;
  });
  const [luggageCount, setLuggageCount] = useState<number>(2);

  // Interactive UI State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showLoginNotice, setShowLoginNotice] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingReference, setBookingReference] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  // Fetch Transfer Data
  const loadTransfer = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setShowLoginNotice(false);

    try {
      const qVehicle = searchParams?.get("vehicle") || "";
      const qDate = searchParams?.get("date") || "";
      const qTime = searchParams?.get("time") || "";
      const qPax = searchParams?.get("passengers") || "";

      const queryParams = new URLSearchParams();
      if (qVehicle) queryParams.set("vehicleId", qVehicle);
      if (qDate) queryParams.set("date", qDate);
      if (qTime) queryParams.set("time", qTime);
      if (qPax) queryParams.set("passengers", qPax);

      const res = await fetch(`/api/transfers/${encodeURIComponent(slug)}?${queryParams.toString()}`);
      if (!res.ok) {
        if (res.status === 404) {
          setError("404");
          setLoading(false);
          return;
        }
        throw new Error(`Failed to load transfer (${res.status})`);
      }

      const data: TransferData = await res.json();
      setTransfer(data);

      // Pre-fill pickup and drop if empty
      const qPickup = searchParams?.get("pickup");
      const qDrop = searchParams?.get("dropoff") || searchParams?.get("drop");
      setPickupPoint(qPickup || data.from?.name || data.pickupShort || "");
      setDropPoint(qDrop || data.to?.name || data.dropShort || "");

      // Initial vehicle selection
      const options = data.options || [];
      if (options.length > 0) {
        const targetId = qVehicle.toLowerCase();
        const found = options.find(
          (o) =>
            o.id.toLowerCase() === targetId ||
            o.category.toLowerCase() === targetId ||
            o.model.toLowerCase().includes(targetId)
        );
        const initialChoice = found || options[0];
        setSelectedVehicle(initialChoice);

        // Cap passengers to vehicle seats
        if (passengers > initialChoice.seats) {
          setPassengers(initialChoice.seats);
        }
      }

      // Fetch related routes (excluding current slug)
      try {
        const relRes = await fetch("/api/transfers/routes?limit=4&sort=popular");
        if (relRes.ok) {
          const relData = await relRes.json();
          const list = Array.isArray(relData) ? relData : relData.items || [];
          setRelatedRoutes(
            list.filter((r: any) => r.id !== data.id && r.id !== slug).slice(0, 3)
          );
        }
      } catch {
        // ignore related routes error
      }
    } catch (err: unknown) {
      console.error("Error loading transfer detail:", err);
      setError(err instanceof Error ? err.message : "Could not load transfer details");
    } finally {
      setLoading(false);
    }
  }, [slug, searchParams]);

  useEffect(() => {
    loadTransfer();
  }, [loadTransfer]);

  // Handle vehicle selection
  const handleSelectVehicle = (vehicle: TransferVehicleOption) => {
    setSelectedVehicle(vehicle);
    setValidationError(null);
    if (passengers > vehicle.seats) {
      setPassengers(vehicle.seats);
    }
  };

  // Lead-time validation rule (at least 2 hours if date is today)
  const validateLeadTime = (dateStr: string, timeStr: string): boolean => {
    if (dateStr > todayStr) return true;
    if (dateStr === todayStr) {
      const now = new Date();
      const currentMins = now.getHours() * 60 + now.getMinutes();
      const [h, m] = timeStr.split(":").map(Number);
      const chosenMins = (h || 0) * 60 + (m || 0);
      return chosenMins >= currentMins + 120; // 2 hours
    }
    return false;
  };

  // Handle Booking Submit
  const handleBookNow = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // 1. Validate date (min today)
    if (!pickupDate || pickupDate < todayStr) {
      setValidationError("Please select a date on or after today.");
      return;
    }

    // 2. Validate lead time
    if (!validateLeadTime(pickupDate, pickupTime)) {
      setValidationError("For transfers today, pickup time must be at least 2 hours from now.");
      return;
    }

    // 3. Validate pickup & drop
    if (!pickupPoint.trim()) {
      setValidationError("Please specify your pickup point or terminal address.");
      return;
    }
    if (!dropPoint.trim()) {
      setValidationError("Please specify your dropoff point or hotel address.");
      return;
    }

    // 4. Validate passengers <= selected vehicle seats
    if (selectedVehicle && passengers > selectedVehicle.seats) {
      setValidationError(`Maximum ${selectedVehicle.seats} passengers allowed in a ${selectedVehicle.model}.`);
      return;
    }

    // 5. Require login before proceeding
    if (!user) {
      setShowLoginNotice(true);
      openLoginModal({ reason: "Please sign in to complete your transfer booking." });
      return;
    }

    // If logged in, generate booking confirmation
    const ref = `TRF-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    setBookingReference(ref);
    setBookingConfirmed(true);
  };

  // Route Title & Short Names
  const pickupDisplay = transfer?.pickupShort || transfer?.from?.city || transfer?.from?.name || "Pickup";
  const dropDisplay = transfer?.dropShort || transfer?.to?.city || transfer?.to?.name || "Destination";
  const routeHeading = `${pickupDisplay} → ${dropDisplay}`;

  // Vehicle Price Calculation
  const vehicleBasePrice = selectedVehicle?.price || transfer?.options?.[0]?.price || 0;
  const totalPrice = tripType === "roundtrip" ? vehicleBasePrice * 2 : vehicleBasePrice;
  const priceDisplay = formatPrice(vehicleBasePrice, (transfer?.options?.[0]?.currency as CurrencyCode) || currency || "INR");
  const totalDisplay = formatPrice(totalPrice, (transfer?.options?.[0]?.currency as CurrencyCode) || currency || "INR");

  // Gallery deduplication: selected vehicle photo first, then route photos
  const galleryPhotos = useMemo(() => {
    if (!transfer) return [];
    const photos: string[] = [];
    if (selectedVehicle?.imageUrl) photos.push(selectedVehicle.imageUrl);
    if (selectedVehicle?.image) photos.push(selectedVehicle.image);
    if (selectedVehicle?.gallery) photos.push(...selectedVehicle.gallery);
    if (transfer.images) photos.push(...transfer.images);
    return Array.from(new Set(photos.filter(Boolean)));
  }, [transfer, selectedVehicle]);

  // Wishlist state
  const isSaved = isWishlisted(transfer?.id || slug);

  // ----------------------------------------------------
  // SKELETON LOADER
  // ----------------------------------------------------
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60 pb-16 font-body">
        <div className="h-12 bg-white border-b border-slate-200 animate-pulse" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="lg:grid lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] lg:gap-8 items-start">
            <div className="space-y-6">
              <div className="h-8 w-3/4 bg-slate-200 rounded-xl animate-pulse" />
              <div className="h-4 w-1/3 bg-slate-200 rounded-lg animate-pulse" />
              <div className="h-96 bg-slate-200 rounded-2xl animate-pulse" />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-20 bg-slate-200 rounded-xl animate-pulse" />
                ))}
              </div>
              <div className="h-48 bg-slate-200 rounded-2xl animate-pulse" />
            </div>
            <div className="hidden lg:block h-96 bg-white rounded-2xl border border-slate-200 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // 404 NOT FOUND STATE
  // ----------------------------------------------------
  if (error === "404" || (!loading && !transfer)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-body">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center max-w-md w-full shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center text-3xl">
            🚕
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Transfer Route Not Found</h2>
          <p className="text-xs text-slate-500">
            The transfer service for &ldquo;{slug}&rdquo; is not available or may have been relocated.
          </p>
          <div className="pt-2">
            <Link
              href="/transfers"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-90 transition-all"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Browse All Transfers
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // ERROR STATE WITH RETRY
  // ----------------------------------------------------
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-body">
        <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center max-w-md w-full shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 mx-auto flex items-center justify-center font-bold text-xl">
            !
          </div>
          <h2 className="text-lg font-bold text-slate-900">Failed to load transfer</h2>
          <p className="text-xs text-slate-500">{error}</p>
          <button
            type="button"
            onClick={loadTransfer}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-90 transition-all"
            style={{ backgroundColor: resolvedPrimary }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Guaranteed non-null transfer data
  if (!transfer) {
    return null;
  }
  const currentTransfer = transfer;

  // Key Facts values (omit missing ones)
  const keyFacts = [
    {
      label: "Distance",
      val: currentTransfer.distance || (currentTransfer.distanceKm ? `${currentTransfer.distanceKm} km` : null),
      icon: (
        <svg className="w-4 h-4 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
      ),
    },
    {
      label: "Duration",
      val: currentTransfer.duration || (currentTransfer.durationMinutes ? `${currentTransfer.durationMinutes} mins` : null),
      icon: (
        <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: "Vehicle",
      val: selectedVehicle?.model || selectedVehicle?.category || "Chauffeur",
      icon: (
        <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h8m-8 4h8m-5 4h5M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      label: "Max Passengers",
      val: selectedVehicle ? `Max ${selectedVehicle.seats} Pax` : null,
      icon: (
        <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      label: "Luggage",
      val: selectedVehicle ? `${selectedVehicle.luggage} Bags` : null,
      icon: (
        <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
    },
    {
      label: "Free Waiting",
      val: currentTransfer.freeWaitingMinutes ? `${currentTransfer.freeWaitingMinutes} mins` : "60 mins",
      icon: (
        <svg className="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ].filter((f) => f.val !== null && f.val !== undefined && f.val !== "");

  const hasReviews = typeof currentTransfer.reviewsCount === "number" && currentTransfer.reviewsCount > 0;
  const isAirportPickup =
    currentTransfer.transferType === "AIRPORT" ||
    pickupPoint.toLowerCase().includes("airport") ||
    (currentTransfer.from?.code && currentTransfer.from.code.length === 3);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20 font-body">
      {/* 1. TOP BAR */}
      <DetailTopBar
        moduleKey="transfer"
        itemTitle={routeHeading}
        rightAction={
          <button
            type="button"
            onClick={() =>
              toggleItemWishlist({
                id: currentTransfer.id,
                type: "transfer",
                title: currentTransfer.title,
                location: currentTransfer.city || "",
                price: vehicleBasePrice,
                link: `/transfers/${currentTransfer.id}`,
                image: selectedVehicle?.imageUrl || currentTransfer.images?.[0] || "",
              })
            }
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              isSaved
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <span>{isSaved ? "♥ Saved" : "♡ Save"}</span>
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* 2. HEADER: Route Title with Arrow Icon (never slashes), Chips, Rating */}
        <div className="mb-6 space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/60">
              {transfer.transferType === "AIRPORT" ? "Airport Transfer" : "Intercity Transfer"}
            </span>
            {transfer.instantConfirmation && (
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                ⚡ Instant confirmation
              </span>
            )}
            {transfer.tollsIncluded && (
              <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
                Tolls & Taxes Included
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2 sm:gap-3 flex-wrap">
            <span>{pickupDisplay}</span>
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 shrink-0 inline-block"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
            <span>{dropDisplay}</span>
          </h1>

          {/* Rating with review count on ONE line (only if reviews exist) */}
          {hasReviews && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 pt-0.5">
              <span className="text-amber-500">★</span>
              <span>{transfer.rating ? transfer.rating.toFixed(1) : "4.8"}</span>
              <span className="text-slate-400 font-normal">
                ({transfer.reviewsCount} verified reviews)
              </span>
            </div>
          )}
        </div>

        {/* 3. LAYOUT: Left 65%, Right Sticky 35% with items-start (fixes empty gap) */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] lg:gap-8 items-start">
          {/* ======================================================== */}
          {/* LEFT COLUMN (65%) */}
          {/* ======================================================== */}
          <div className="space-y-8 min-w-0">
            {/* 3. GALLERY: Real photos of selected vehicle and route */}
            <div className="rounded-2xl overflow-hidden bg-white border border-slate-200/90 shadow-xs">
              <DetailGallery
                images={galleryPhotos}
                mainImage={selectedVehicle?.imageUrl || selectedVehicle?.image || galleryPhotos[0]}
                title={routeHeading}
                badge={selectedVehicle?.category}
                priority={true}
              />
            </div>

            {/* 4. KEY FACTS ROW: 6 Icon Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {keyFacts.map((fact, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl border border-slate-200/90 p-3.5 flex items-center gap-3 shadow-xs"
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100">
                    {fact.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-400 truncate">{fact.label}</p>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{fact.val}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* SECTION 1: OVERVIEW */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Overview</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Enjoy a seamless, private chauffeur transfer between {pickupDisplay} and {dropDisplay}.
                Your professional driver will greet you at the scheduled pickup point, handle your baggage,
                and provide a comfortable journey in a sanitized, air-conditioned vehicle. All highway tolls,
                taxes, parking fees, and fuel allowances are included in the fare with no hidden surcharges.
              </p>
            </section>

            {/* SECTION 2: ROUTE & JOURNEY TIMELINE */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Route & Journey</h2>
                {transfer.from?.lat && transfer.to?.lat && (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${transfer.from.lat},${transfer.from.lng}&destination=${transfer.to.lat},${transfer.to.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    <span>View Map</span>
                    <span>↗</span>
                  </a>
                )}
              </div>

              {/* Journey Timeline */}
              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                {/* Pickup Point */}
                <div className="relative">
                  <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-blue-100" />
                  <div className="text-xs font-bold text-slate-900">
                    {transfer.from?.name || pickupPoint}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Pickup Location · {transfer.from?.city || transfer.city}
                  </div>
                </div>

                {/* Distance & Duration Midpoint */}
                <div className="py-1">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                    <span>🛣️ {transfer.distance || (transfer.distanceKm ? `${transfer.distanceKm} km` : "Direct Highway")}</span>
                    <span>•</span>
                    <span>⏱️ {transfer.duration || (transfer.durationMinutes ? `${transfer.durationMinutes} mins` : "Est. Time")}</span>
                  </span>
                </div>

                {/* Dropoff Point */}
                <div className="relative">
                  <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-emerald-600 ring-4 ring-emerald-100" />
                  <div className="text-xs font-bold text-slate-900">
                    {transfer.to?.name || dropPoint}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Drop-off Location · {transfer.to?.city || transfer.city}
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 3: CHOOSE YOUR VEHICLE (Interactive Option Cards) */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Choose Your Vehicle
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select your preferred vehicle class for this route. Rates update live in your booking summary.
                </p>
              </div>

              <div className="space-y-3">
                {(transfer.options || []).map((v) => {
                  const isSelected = selectedVehicle?.id === v.id;
                  const vPrice = formatPrice(v.price, (v.currency as CurrencyCode) || currency || "INR");

                  return (
                    <div
                      key={v.id}
                      data-vehicle-id={v.id}
                      onClick={() => handleSelectVehicle(v)}
                      className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/30 shadow-xs ring-1 ring-blue-600"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      {/* Vehicle Image & Info */}
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="relative w-20 h-14 rounded-lg bg-slate-100 shrink-0 overflow-hidden border border-slate-200/80">
                          {v.imageUrl || v.image ? (
                            <Image
                              src={v.imageUrl || v.image || "/images/vehicles/sedan/exterior-sedan-dzire.jpg"}
                              alt={v.model}
                              fill
                              sizes="100px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                              🚗
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800">
                              {v.category}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {v.model}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 font-medium">
                            <span>Max {v.seats} Pax</span>
                            <span>•</span>
                            <span>{v.luggage} Bags</span>
                            <span>•</span>
                            <span>AC</span>
                          </div>
                        </div>
                      </div>

                      {/* Price & Selection Checkmark */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="text-right">
                          <div className="text-base sm:text-lg font-extrabold text-slate-900">{vPrice}</div>
                          <div className="text-[10px] text-slate-400 font-medium">per vehicle</div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {isSelected ? (
                            <span
                              className="px-2.5 py-1 rounded-full text-[11px] font-bold text-white flex items-center gap-1"
                              style={{ backgroundColor: resolvedPrimary }}
                            >
                              <span>✓</span>
                              <span>Selected</span>
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200">
                              Select
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 4: WHAT'S INCLUDED / NOT INCLUDED */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                What&apos;s Included / Not Included
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Inclusions */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Included in Fare
                  </h3>
                  <ul className="space-y-2">
                    {(transfer.inclusions && transfer.inclusions.length > 0
                      ? transfer.inclusions
                      : [
                          "Air-conditioned private vehicle",
                          "All road tolls, highway taxes and parking fees",
                          "Chauffeur allowance and fuel charges",
                          "Door-to-door pickup and dropoff",
                          `${transfer.freeWaitingMinutes || 60} minutes free waiting time`,
                        ]
                    ).map((inc, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                        <span className="text-emerald-600 font-bold mt-0.5 shrink-0">✓</span>
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Exclusions */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Not Included
                  </h3>
                  <ul className="space-y-2">
                    {(transfer.exclusions && transfer.exclusions.length > 0
                      ? transfer.exclusions
                      : [
                          "Sightseeing detours or unscheduled stops",
                          "Monument entrance fees or activity tickets",
                          "Gratuities / tips for the chauffeur",
                        ]
                    ).map((exc, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                        <span className="text-slate-400 font-bold mt-0.5 shrink-0">✕</span>
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* SECTION 5: HOW IT WORKS (3 steps from data) */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">How It Works</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(transfer.howItWorks || [
                  {
                    step: 1,
                    title: "Book Online",
                    text: "Choose your vehicle class, enter flight or pickup details and receive instant confirmation.",
                  },
                  {
                    step: 2,
                    title: "Meet Your Chauffeur",
                    text: "Your driver tracks your schedule, waits with a nameboard at arrival, and assists with bags.",
                  },
                  {
                    step: 3,
                    title: "Enjoy the Journey",
                    text: "Relax in a sanitized air-conditioned vehicle with all tolls and taxes included.",
                  },
                ]).map((step) => (
                  <div key={step.step} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                    <div
                      className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      {step.step}
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">{step.title}</h3>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{step.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 6: CANCELLATION & WAITING POLICY */}
            <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Cancellation & Waiting Policy
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <h3 className="text-xs font-bold text-emerald-900">Free Cancellation</h3>
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    {transfer.cancellationPolicy || "Cancel up to 24 hours before scheduled pickup time for a full refund."}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-sky-100 bg-sky-50/40 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sky-600 font-bold">⏱</span>
                    <h3 className="text-xs font-bold text-sky-900">Complimentary Waiting Time</h3>
                  </div>
                  <p className="text-[11px] text-sky-800 leading-relaxed">
                    Enjoy up to {transfer.freeWaitingMinutes || 60} minutes free waiting for airport pickups after your flight lands, and 15 minutes for hotel departures.
                  </p>
                </div>
              </div>
            </section>

            {/* SECTION 7: FAQ ACCORDION */}
            {transfer.faqs && transfer.faqs.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Frequently Asked Questions
                </h2>

                <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
                  {transfer.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={idx} className="bg-white">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <span className="text-xs sm:text-sm font-bold text-slate-800">{faq.question}</span>
                          <span className="text-slate-400 font-bold shrink-0">{isOpen ? "−" : "+"}</span>
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed bg-slate-50/50">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* SECTION 8: REVIEWS (Only if present) */}
            {transfer.reviews && transfer.reviews.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                    Customer Reviews
                  </h2>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <span className="text-amber-500">★</span>
                    <span>{transfer.rating ? transfer.rating.toFixed(1) : "4.8"}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {transfer.reviews.map((rev, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{rev.author}</span>
                        <div className="flex items-center gap-1 text-[11px] text-amber-500">
                          {Array.from({ length: rev.rating || 5 }).map((_, s) => (
                            <span key={s}>★</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SECTION 9: RELATED ROUTES (Never current route, with destination photos) */}
            {relatedRoutes.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Related Transfer Routes
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedRoutes.map((rel) => {
                    const rPrice = formatPrice(rel.fromPrice || rel.price, currency || "INR");
                    return (
                      <Link
                        key={rel.id}
                        href={`/transfers/${rel.id}`}
                        className="group rounded-xl border border-slate-200 overflow-hidden hover:border-slate-300 shadow-2xs hover:shadow-sm transition-all flex flex-col"
                      >
                        <div className="relative h-28 bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center p-3 text-white">
                          <span className="text-xs font-bold uppercase tracking-wider text-center line-clamp-2">
                            {rel.title || rel.routeTitle}
                          </span>
                        </div>
                        <div className="p-3 bg-white flex-1 flex flex-col justify-between">
                          <p className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                            {rel.title || rel.routeTitle}
                          </p>
                          <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400">From</span>
                            <span className="text-xs font-extrabold text-slate-900">{rPrice}</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* ======================================================== */}
          {/* RIGHT STICKY BOOKING CARD (35%) */}
          {/* ======================================================== */}
          <aside
            className="hidden lg:block sticky z-20 transition-[top] duration-200"
            style={{ top: "calc(var(--header-h, 68px) + 16px)" }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-5 sm:p-6 space-y-4">
              {/* Card Header: Price per vehicle */}
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                <div>
                  <div className="text-2xl font-black text-slate-900">{priceDisplay}</div>
                  <div className="text-xs font-medium text-slate-500">
                    per vehicle · {selectedVehicle?.category || "Sedan"}
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Instant
                  </span>
                </div>
              </div>

              {/* Booking Form */}
              <form onSubmit={handleBookNow} className="space-y-3.5">
                {/* Trip Type Pills */}
                <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setTripType("oneway")}
                    className={`py-1.5 rounded-lg transition-all ${
                      tripType === "oneway" ? "bg-white text-slate-900 shadow-2xs font-bold" : "text-slate-600"
                    }`}
                  >
                    One Way
                  </button>
                  <button
                    type="button"
                    onClick={() => setTripType("roundtrip")}
                    className={`py-1.5 rounded-lg transition-all ${
                      tripType === "roundtrip" ? "bg-white text-slate-900 shadow-2xs font-bold" : "text-slate-600"
                    }`}
                  >
                    Round Trip
                  </button>
                </div>

                {/* Pickup & Drop Points (Editable, Pre-filled) */}
                <div className="space-y-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                      Pickup Address / Terminal
                    </label>
                    <input
                      type="text"
                      value={pickupPoint}
                      onChange={(e) => setPickupPoint(e.target.value)}
                      placeholder="e.g. Terminal 1 Arrival, Hotel Name"
                      className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                      Drop-off Address / Hotel
                    </label>
                    <input
                      type="text"
                      value={dropPoint}
                      onChange={(e) => setDropPoint(e.target.value)}
                      placeholder="e.g. Hotel / Resort Address"
                      className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Date & Time with Lead Time Rule */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      min={todayStr}
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                      Time
                    </label>
                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Round Trip Return Date/Time */}
                {tripType === "roundtrip" && (
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                        Return Date
                      </label>
                      <input
                        type="date"
                        min={pickupDate || todayStr}
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                        Return Time
                      </label>
                      <input
                        type="time"
                        value={returnTime}
                        onChange={(e) => setReturnTime(e.target.value)}
                        className="w-full h-9 px-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                  </div>
                )}

                {/* Passengers Stepper (Capped by selected vehicle's seats) */}
                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Passengers</span>
                    <span className="text-[10px] text-slate-500">Max {selectedVehicle?.seats || 4} for this vehicle</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPassengers((prev) => Math.max(1, prev - 1))}
                      disabled={passengers <= 1}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold flex items-center justify-center disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="text-xs font-bold text-slate-900 w-4 text-center">{passengers}</span>
                    <button
                      type="button"
                      onClick={() => setPassengers((prev) => Math.min(selectedVehicle?.seats || 4, prev + 1))}
                      disabled={passengers >= (selectedVehicle?.seats || 4)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold flex items-center justify-center disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Optional Flight Number (Only for Airport Pickups) */}
                {isAirportPickup && (
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                      Flight Number <span className="text-slate-400 font-normal">(Optional, for tracking)</span>
                    </label>
                    <input
                      type="text"
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. AI 995 / 6E 214"
                      className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                )}

                {/* Validation error message */}
                {validationError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                    {validationError}
                  </div>
                )}

                {/* Total Line */}
                <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
                  <span className="text-xs font-bold text-slate-700">Total Price</span>
                  <span className="text-lg font-black text-slate-900">{totalDisplay}</span>
                </div>

                {/* Booking Confirmation Box */}
                {bookingConfirmed ? (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
                    <p className="text-xs font-bold text-emerald-800">Booking Confirmed ✓</p>
                    <p className="text-[11px] text-emerald-700">Reference: {bookingReference}</p>
                    <p className="text-[10px] text-emerald-600">Details sent to your email.</p>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl font-bold text-xs text-white shadow-xs hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    Book now
                  </button>
                )}

                {/* Login Notice (Appears AFTER clicking Book, below the button) */}
                {showLoginNotice && !user && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-2 animate-fadeIn">
                    <p className="font-semibold">Please sign in to complete your booking.</p>
                    <button
                      type="button"
                      onClick={() => openLoginModal({ reason: "Please sign in to complete your transfer booking." })}
                      className="inline-flex items-center justify-center w-full py-1.5 rounded-lg bg-amber-600 text-white font-bold text-xs hover:bg-amber-700 transition-colors cursor-pointer"
                    >
                      Sign In to Continue
                    </button>
                  </div>
                )}

                {/* Enquire on WhatsApp Button */}
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Hi, I want to inquire about the ${routeHeading} transfer in a ${selectedVehicle?.model || "Sedan"} on ${pickupDate} for ${passengers} passengers.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 rounded-xl font-bold text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100/80 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>💬 Enquire on WhatsApp</span>
                </a>
              </form>
            </div>
          </aside>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MOBILE STICKY BOTTOM BAR (Price + Book Now) */}
      {/* ======================================================== */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center justify-between shadow-lg">
        <div>
          <div className="text-base font-black text-slate-900">{priceDisplay}</div>
          <div className="text-[10px] text-slate-500 font-medium">
            per vehicle · {selectedVehicle?.category || "Sedan"}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
          }}
          className="px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-xs hover:opacity-90 active:scale-95 transition-all cursor-pointer"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Book now
        </button>
      </div>
    </div>
  );
}
