"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization, CurrencyCode } from "@/components/localization/LocalizationContext";
import { DetailTopBar } from "@/components/detail/DetailTopBar";
import { DetailGallery } from "@/components/detail/DetailGallery";
import TransferCard from "@/components/transfers/TransferCard";
import TransferSkeletonCard from "@/components/transfers/TransferSkeletonCard";
import {
  getTransferById,
  getTransfers,
  createRealBooking,
} from "@/lib/moduleDataService";
import type {
  TransferDetail,
  TransferVehicle,
  ModuleReview,
  FaqItem,
} from "@/data/detailedModuleData";

export default function TransferDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = String(params?.slug || "");

  const { branding, primaryColor, brandKey } = useAppConfig();
  const { user } = useAuth();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, currency } = useLocalization();

  const [transfer, setTransfer] = useState<TransferDetail | null>(null);
  const [relatedTransfers, setRelatedTransfers] = useState<TransferDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selected vehicle option
  const [selectedVehicle, setSelectedVehicle] = useState<TransferVehicle | null>(null);

  // Booking details state
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const defaultPickupDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split("T")[0];
  }, []);
  const defaultReturnDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().split("T")[0];
  }, []);

  const [tripDirection, setTripDirection] = useState<"oneway" | "roundtrip">("oneway");
  const [pickupDate, setPickupDate] = useState(defaultPickupDate);
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnDate, setReturnDate] = useState(defaultReturnDate);
  const [returnTime, setReturnTime] = useState("16:00");
  const [pickupPoint, setPickupPoint] = useState("");
  const [dropPoint, setDropPoint] = useState("");
  const [flightNumber, setFlightNumber] = useState("");
  const [passengers, setPassengers] = useState(2);
  const [luggageCount, setLuggageCount] = useState(2);
  const [includeChildSeat, setIncludeChildSeat] = useState(false);
  const [includeExtraStop, setIncludeExtraStop] = useState(false);
  const [specialRequests, setSpecialRequests] = useState("");

  // Lead passenger form
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");

  // UI state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingReference, setBookingReference] = useState("");
  const [savedBookingData, setSavedBookingData] = useState<any>(null);

  const resolvedPrimary = primaryColor || branding?.primaryColor || "#2563EB";

  // Sync search query parameters if user arrived from SearchWidget
  useEffect(() => {
    const qPickup = searchParams.get("pickup");
    const qDrop = searchParams.get("dropoff") || searchParams.get("drop");
    const qDate = searchParams.get("date");
    const qTime = searchParams.get("time");
    const qReturnDate = searchParams.get("returnDate");
    const qReturnTime = searchParams.get("returnTime");
    const qTripType = searchParams.get("tripType");
    const qPax = searchParams.get("passengers");

    if (qPickup) setPickupPoint(qPickup);
    if (qDrop) setDropPoint(qDrop);
    if (qDate) setPickupDate(qDate);
    if (qTime) setPickupTime(qTime);
    if (qReturnDate) setReturnDate(qReturnDate);
    if (qReturnTime) setReturnTime(qReturnTime);
    if (qTripType === "roundtrip" || qTripType === "oneway") setTripDirection(qTripType);
    if (qPax) {
      const p = parseInt(qPax, 10);
      if (!isNaN(p) && p > 0) setPassengers(p);
    }
  }, [searchParams]);

  // Auto-fill user contact info if logged in
  useEffect(() => {
    if (user) {
      if (user.name && !leadName) setLeadName(user.name);
      if (user.email && !leadEmail) setLeadEmail(user.email);
    }
  }, [user]);

  // Load transfer by slug & related transfers
  const loadTransferData = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      let data = await getTransferById(slug);

      // Fallback: if not found by direct ID (e.g. if slug is a vehicle ID, vehicle name, route slug, or city),
      // look in all transfers for a match
      if (!data) {
        const all = await getTransfers(brandKey || "travelpro");
        const slugLower = decodeURIComponent(slug).toLowerCase();
        const slugClean = slugLower.replace(/^veh-/, "").replace(/-/g, " ").trim();
        data =
          all.find((t: any) => {
            const tId = (t.Id || t.id || "").toLowerCase();
            const tSlug = (t.Slug || t.slug || "").toLowerCase();
            const tTitle = (t.Title || t.title || "").toLowerCase();
            const tRoute = (t.Route || t.route || "").toLowerCase();
            const hasMatchingVehicle = (t.VehicleTypes || t.vehicleTypes || []).some((v: any) => {
              const vId = (v.Id || v.id || "").toLowerCase();
              const vModel = (v.VehicleModel || v.name || "").toLowerCase();
              const vCat = (v.Category || v.category || "").toLowerCase();
              return (
                vId === slugLower ||
                vModel.includes(slugLower) ||
                (slugClean && vModel.includes(slugClean)) ||
                (slugClean && vCat.includes(slugClean)) ||
                (slugClean && slugClean.includes(vCat))
              );
            });
            return (
              tId === slugLower ||
              tSlug === slugLower ||
              tTitle.includes(slugLower) ||
              tRoute.includes(slugLower) ||
              hasMatchingVehicle
            );
          }) || all[0] || null;
      }

      setTransfer(data);

      if (data) {
        // Initialize vehicle selection: check if a specific vehicle was targeted by slug or ?vehicle=
        const vehicles = data.VehicleTypes || data.vehicleTypes || [];
        const targetVehicleParam = (
          searchParams.get("vehicle") || decodeURIComponent(slug)
        ).toLowerCase();
        const targetClean = targetVehicleParam.replace(/^veh-/, "").replace(/-/g, " ").trim();

        const matchedVehicle = vehicles.find((v: any) => {
          const vId = (v.Id || v.id || "").toLowerCase();
          const vModel = (v.VehicleModel || v.name || "").toLowerCase();
          const vCat = (v.Category || v.category || "").toLowerCase();
          return (
            vId === targetVehicleParam ||
            vModel.includes(targetVehicleParam) ||
            (targetClean && vModel.includes(targetClean)) ||
            (targetClean && vCat.includes(targetClean))
          );
        });

        const chosenVehicle = matchedVehicle || vehicles[0] || null;
        if (chosenVehicle) {
          setSelectedVehicle(chosenVehicle);
          const maxP = Number(chosenVehicle.MaxPax || chosenVehicle.maxPax || 4);
          const maxB = Number(chosenVehicle.MaxBags || chosenVehicle.maxBags || 3);
          setPassengers((prev) => Math.min(prev || 2, maxP));
          setLuggageCount((prev) => Math.min(prev || 2, maxB));
        }

        // Prefill pickup & drop points from route data if not already set by query
        if (!searchParams.get("pickup")) {
          const fromName =
            data.From?.Name || data.from?.name || data.From?.City || data.City || "Pickup Location";
          setPickupPoint(fromName);
        }
        if (!searchParams.get("dropoff") && !searchParams.get("drop")) {
          const toName =
            data.To?.Name || data.to?.name || data.To?.City || data.Route || "Drop Location";
          setDropPoint(toName);
        }

        // Load related transfers in same module (excluding current item)
        try {
          const all = await getTransfers(brandKey || "travelpro");
          const currentId = (data.Id || data.id || slug).toLowerCase();
          const related = all.filter(
            (t) => (t.Id || t.id || "").toLowerCase() !== currentId
          );
          setRelatedTransfers(related.slice(0, 4));
        } catch {
          // Non-blocking for related
        }
      }
    } catch (err: unknown) {
      console.error("Failed to load transfer detail:", err);
      setError("Unable to load transfer details. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [slug, brandKey, searchParams]);

  useEffect(() => {
    loadTransferData();
  }, [loadTransferData]);

  // When selected vehicle changes, clamp passenger and luggage limits
  const handleSelectVehicle = (v: TransferVehicle) => {
    setSelectedVehicle(v);
    const maxP = Number(v.MaxPax ?? v.maxPax ?? 4);
    const maxB = Number(v.MaxBags ?? v.maxBags ?? 3);
    if (passengers > maxP) setPassengers(maxP);
    if (luggageCount > maxB) setLuggageCount(maxB);
  };

  // Pricing calculations
  const vehiclePrice = Number(
    selectedVehicle?.Price ??
      selectedVehicle?.price ??
      transfer?.Price ??
      transfer?.price ??
      4200
  );
  const directionMultiplier = tripDirection === "roundtrip" ? 1.9 : 1.0; // 10% discount on return leg
  const baseFare = Math.round(vehiclePrice * directionMultiplier);
  const childSeatCost = includeChildSeat ? (tripDirection === "roundtrip" ? 700 : 350) : 0;
  const extraStopCost = includeExtraStop ? (tripDirection === "roundtrip" ? 1200 : 600) : 0;
  const grandTotal = baseFare + childSeatCost + extraStopCost;
  const currencyVal = (selectedVehicle?.Currency || transfer?.Currency || "INR") as CurrencyCode;

  const isAirport = useMemo(() => {
    const rawType = (
      transfer?.TransferType ||
      transfer?.transferType ||
      transfer?.Type ||
      transfer?.type ||
      "AIRPORT"
    ).toUpperCase();
    return rawType === "AIRPORT";
  }, [transfer]);

  // Handle Wishlist
  const wishlisted = isWishlisted(transfer?.Id || slug);
  const handleToggleWishlist = () => {
    if (!transfer) return;
    if (!user) {
      router.push(`/login?returnUrl=/transfers/${slug}`);
      return;
    }
    toggleItemWishlist({
      id: transfer.Id || slug,
      type: "transfer",
      title: transfer.Title || transfer.title || "Private Transfer",
      subtitle: `${selectedVehicle?.VehicleModel || "Vehicle"} · ${transfer.Route || ""}`,
      image: (transfer.Images || transfer.images || [])[0] || "",
      price: formatPrice(vehiclePrice, currencyVal),
      link: `/transfers/${transfer.Id || slug}`,
      location: transfer.City || transfer.city || "",
    });
  };

  // Handle Booking Submission
  const handleBookNow = async () => {
    if (!transfer || !selectedVehicle) return;

    if (!user) {
      setShowLoginPrompt(true);
      return;
    }

    if (!leadName.trim()) {
      setBookingError("Please provide the Lead Passenger's full name for the chauffeur nameboard.");
      return;
    }
    if (!leadPhone.trim()) {
      setBookingError("Please provide a WhatsApp phone number so your chauffeur can coordinate arrival.");
      return;
    }
    if (!leadEmail.trim() || !leadEmail.includes("@")) {
      setBookingError("Please provide a valid email address to receive your instant booking voucher.");
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const res = await createRealBooking({
        moduleType: "TRANSFER",
        itemId: transfer.Id || slug,
        itemTitle: transfer.Title || "Private Transfer",
        itemSubtitle: `${selectedVehicle.VehicleModel} • ${tripDirection === "roundtrip" ? "Round Trip" : "One Way"}`,
        itemImage: (transfer.Images || transfer.images || [])[0] || "",
        brandId: brandKey || "wanderly",
        userId: user?.id,
        customerName: leadName.trim(),
        customerEmail: leadEmail.trim(),
        customerPhone: leadPhone.trim(),
        specialRequests: `Pickup: ${pickupPoint}, Drop: ${dropPoint}, Flight: ${flightNumber || "N/A"}, Passengers: ${passengers}, Luggage: ${luggageCount}. ${specialRequests}`,
        startDate: pickupDate,
        endDate: tripDirection === "roundtrip" ? returnDate : undefined,
        optionName: `${selectedVehicle.VehicleModel} (${selectedVehicle.Category})`,
        guestsCount: passengers,
        adultsCount: passengers,
        childrenCount: 0,
        infantsCount: 0,
        clientEstimatedPrice: grandTotal,
        currency: currencyVal,
        bookingDetailsJson: JSON.stringify({
          route: transfer.Title,
          vehicle: selectedVehicle.VehicleModel,
          direction: tripDirection,
          pickupDate,
          pickupTime,
          pickupPoint,
          dropPoint,
          flightNumber,
          passengers,
          luggageCount,
          includeChildSeat,
          includeExtraStop,
        }),
      });

      setSavedBookingData(res);
      setBookingReference(res.bookingReference);
      setBookingConfirmed(true);
    } catch (err: any) {
      setBookingError(err?.message || "Failed to confirm your transfer booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // WhatsApp Enquiry Link
  const whatsappNumber = branding?.phone || "+919875095616";
  const whatsappText = encodeURIComponent(
    `Hi GujjuTours, I would like to book or enquire about the private transfer: "${transfer?.Title || ""}" (${selectedVehicle?.VehicleModel || "Vehicle"}) on ${pickupDate} at ${pickupTime}. Pickup: ${pickupPoint}, Drop: ${dropPoint}. Estimated Total: ${formatPrice(grandTotal, currencyVal)}.`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${whatsappText}`;

  // 1. LOADING SKELETON STATE
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="h-12 w-full bg-slate-200 animate-pulse border-b border-slate-300" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          <div className="space-y-3">
            <div className="h-5 w-48 bg-slate-200 rounded-full animate-pulse" />
            <div className="h-10 w-3/4 max-w-xl bg-slate-200 rounded-xl animate-pulse" />
            <div className="h-4 w-64 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <div className="aspect-[16/9] w-full bg-slate-200 rounded-3xl animate-pulse" />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-20 bg-slate-200 rounded-2xl animate-pulse" />
                ))}
              </div>
              <div className="h-48 bg-slate-200 rounded-3xl animate-pulse" />
            </div>
            <div className="lg:col-span-4">
              <div className="h-96 bg-slate-200 rounded-3xl animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. ERROR STATE WITH RETRY
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-red-200 p-8 text-center shadow-lg">
          <div className="text-4xl mb-3">⚠️</div>
          <h2 className="text-xl font-black text-slate-900 mb-2">Failed to load transfer</h2>
          <p className="text-xs text-red-600 mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              type="button"
              onClick={loadTransferData}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow"
            >
              Retry
            </button>
            <Link
              href="/transfers"
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold"
            >
              Back to Transfers
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. 404 NOT FOUND STATE
  if (!transfer) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-lg">
          <span className="text-5xl block mb-3">🚗</span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">Transfer Route Not Found</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 mb-6">
            The requested airport or intercity transfer route does not exist or may have been updated.
          </p>
          <Link
            href="/transfers"
            className="inline-block rounded-xl px-6 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:brightness-105"
            style={{ backgroundColor: resolvedPrimary }}
          >
            Browse All Available Transfers →
          </Link>
        </div>
      </div>
    );
  }

  // Route labels & text
  const fromCity = transfer.From?.City || transfer.from?.city || transfer.City || "Origin";
  const toCity = transfer.To?.City || transfer.to?.city || transfer.City || "Destination";
  const fromName = transfer.From?.Name || transfer.from?.name || fromCity;
  const toName = transfer.To?.Name || transfer.to?.name || toCity;
  const routeDisplay = `${fromCity} ➔ ${toCity}`;
  const slugId = (transfer.Id || transfer.id || slug || "").toLowerCase();
  const galleryImages = transfer.Images || transfer.images || [];
  const vehicleList = transfer.VehicleTypes || transfer.vehicleTypes || [];
  const driverLangs = (transfer.DriverLanguages || transfer.driverLanguages || ["English", "Hindi", "Gujarati"]).join(", ");
  const distanceText = transfer.Distance || transfer.distance || "198 km";
  const durationText = transfer.Duration || transfer.duration || "3h 30m";
  const ratingVal = Number(transfer.Rating ?? transfer.rating ?? 4.9);
  const reviewsCountVal = Number(transfer.ReviewsCount ?? transfer.reviewsCount ?? 140);

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-800"
      style={{ paddingBottom: "clamp(64px, 10vw, 120px)" }}
    >
      {/* 1. TOP BAR (Shared DetailTopBar) */}
      <DetailTopBar
        moduleKey="TRANSFER"
        itemTitle={transfer.Title}
        rightAction={
          <button
            type="button"
            onClick={handleToggleWishlist}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all shadow-xs ${
              wishlisted
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <span className={wishlisted ? "text-rose-500" : "text-slate-400"}>♥</span>
            <span>{wishlisted ? "Saved" : "Save"}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        {/* 2. HEADER */}
        <div className="mb-6 space-y-2">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-extrabold tracking-wide text-white shadow-xs ${
                isAirport ? "bg-blue-600" : "bg-purple-600"
              }`}
            >
              {isAirport ? "Airport Transfer" : "Intercity Transfer"}
            </span>

            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
              <span>📍</span>
              <span>{routeDisplay}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span>✓</span>
              <span>Instant Confirmation</span>
            </span>

            {transfer.Badge && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-white shadow-xs">
                {transfer.Badge}
              </span>
            )}
          </div>

          {/* H1 Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight">
            {transfer.Title}
          </h1>

          {/* Single-Line Rating & Route Line with Arrow */}
          <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs sm:text-sm pt-1">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/60">
              <span className="text-amber-500">★</span>
              <span>{ratingVal.toFixed(1)}</span>
              <span className="text-slate-400 font-normal">·</span>
              <span className="text-slate-600 font-semibold">{reviewsCountVal} verified reviews</span>
            </div>

            <div className="flex items-center gap-2 font-bold text-slate-700">
              <span className="text-slate-500">Route:</span>
              <div className="flex items-center gap-1.5 text-blue-700 bg-blue-50/80 px-2.5 py-1 rounded-lg border border-blue-100">
                <span>{fromName}</span>
                <svg className="w-3.5 h-3.5 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
                <span>{toName}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. GALLERY (Deduped, 16:9 Main with Thumbnails & Lightbox) */}
        <div className="mb-8">
          <DetailGallery
            images={galleryImages}
            mainImage={galleryImages[0]}
            title={transfer.Title}
            badge={isAirport ? "Airport Chauffeur Fleet" : "Intercity Highway Fleet"}
          />
        </div>

        {/* 4. QUICK INFO CARDS (6 Cards + Badges Grid) */}
        <div className="mb-10 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* 1: Vehicle */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <span>🚗</span> Vehicle
              </span>
              <div className="mt-2">
                <span className="block text-xs sm:text-sm font-black text-slate-900 truncate">
                  {selectedVehicle?.VehicleModel || "Executive MPV"}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold truncate block">
                  {selectedVehicle?.Category || "Sanitized AC"}
                </span>
              </div>
            </div>

            {/* 2: Seats */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <span>👥</span> Max Seats
              </span>
              <div className="mt-2">
                <span className="block text-xs sm:text-sm font-black text-slate-900">
                  Up to {selectedVehicle?.MaxPax || selectedVehicle?.maxPax || 4}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold block">Passenger seats</span>
              </div>
            </div>

            {/* 3: Luggage */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <span>🧳</span> Luggage
              </span>
              <div className="mt-2">
                <span className="block text-xs sm:text-sm font-black text-slate-900">
                  {selectedVehicle?.MaxBags || selectedVehicle?.maxBags || 3} Bags
                </span>
                <span className="text-[10px] text-slate-500 font-semibold block">Standard check-in</span>
              </div>
            </div>

            {/* 4: Distance */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <span>📏</span> Distance
              </span>
              <div className="mt-2">
                <span className="block text-xs sm:text-sm font-black text-slate-900">
                  {distanceText}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold block">Expressway route</span>
              </div>
            </div>

            {/* 5: Duration */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <span>⏱️</span> Duration
              </span>
              <div className="mt-2">
                <span className="block text-xs sm:text-sm font-black text-slate-900">
                  {durationText}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold block">Estimated travel</span>
              </div>
            </div>

            {/* 6: Driver Language */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <span>🗣️</span> Languages
              </span>
              <div className="mt-2">
                <span className="block text-xs sm:text-sm font-black text-slate-900 truncate" title={driverLangs}>
                  {driverLangs}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold block">Verified Chauffeur</span>
              </div>
            </div>
          </div>

          {/* Badges strip: Free Waiting & Tolls Included */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 text-xs font-bold">
              <span>⏱️</span>
              <span>{isAirport ? "60 Min Complimentary Flight Delay Waiting" : "30 Min Free Waiting Included"}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1 text-xs font-bold">
              <span>🛡️</span>
              <span>100% Highway Tolls & Airport Parking Taxes Included</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-xl bg-purple-50 text-purple-800 border border-purple-200 px-3 py-1 text-xs font-bold">
              <span>🪧</span>
              <span>Gate Meet & Greet with Name Sign</span>
            </span>
          </div>
        </div>

        {/* ========================================================
            DESKTOP 65% / 35% GRID LAYOUT
            ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ==========================================
              LEFT COLUMN (About 65% / 8 Cols)
              Sections strictly in order:
              1. Overview
              2. Route & Journey
              3. Vehicle Options
              4. What's Included / Excluded
              5. How It Works
              6. Cancellation & Waiting Policy
              7. FAQ Accordion
              8. Reviews
              9. Related Transfers
              ========================================== */}
          <div className="lg:col-span-8 space-y-10">
            {/* 1. OVERVIEW & ALL-INCLUSIVE BENEFITS (Fixed Gap!) */}
            <section className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                  <span>🚗</span>
                  <span>Transfer Overview</span>
                </h2>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Experience a premium, worry-free private transfer from{" "}
                  <strong className="text-slate-900">{fromName}</strong> directly to{" "}
                  <strong className="text-slate-900">{toName}</strong>. Travel in a modern, air-conditioned vehicle operated by our verified, courteous English and Hindi-speaking chauffeur. Our service includes real-time flight tracking, personalized meet &amp; greet assistance, and zero hidden toll surcharges.
                </p>
              </div>

              {/* All-Inclusive Benefits (Clean items-start layout, eliminating the 250px vertical gap) */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                  <span>🛡️</span> All-Inclusive Service Guarantees
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-black text-xs mt-0.5">
                      ✓
                    </span>
                    <div>
                      <strong className="text-slate-900 block font-bold">Personalized Meet & Greet</strong>
                      <span className="text-slate-500 text-xs leading-normal">
                        Your driver awaits in the arrival hall holding a clear nameboard sign.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-black text-xs mt-0.5">
                      ✓
                    </span>
                    <div>
                      <strong className="text-slate-900 block font-bold">
                        {isAirport ? "60 Mins Free Flight Waiting" : "30 Mins Free Waiting Time"}
                      </strong>
                      <span className="text-slate-500 text-xs leading-normal">
                        Waiting timer starts only after your aircraft touches down or at scheduled pickup.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-black text-xs mt-0.5">
                      ✓
                    </span>
                    <div>
                      <strong className="text-slate-900 block font-bold">All Tolls & State Taxes Included</strong>
                      <span className="text-slate-500 text-xs leading-normal">
                        100% fixed net price. No highway toll booth stops or parking surprise charges.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-black text-xs mt-0.5">
                      ✓
                    </span>
                    <div>
                      <strong className="text-slate-900 block font-bold">Free Cancellation</strong>
                      <span className="text-slate-500 text-xs leading-normal">
                        Full 100% refund up to 24 hours before your scheduled pickup time.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. ROUTE & JOURNEY (Timeline + Maps Link) */}
            <section className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                    <span>🛣️</span>
                    <span>Route & Journey Details</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Direct door-to-door transfer via fastest highway corridor
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(fromName)}&destination=${encodeURIComponent(toName)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline shrink-0"
                >
                  <span>🗺️</span>
                  <span>View Route on Google Maps ↗</span>
                </a>
              </div>

              {/* Journey Timeline */}
              <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-2.5 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-blue-300">
                {/* From Step */}
                <div className="relative">
                  <div className="absolute -left-6 sm:-left-8 top-0.5 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-black ring-4 ring-blue-50">
                    A
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 block">
                      Pickup Point
                    </span>
                    <h3 className="text-base font-black text-slate-900">{fromName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {isAirport
                        ? "Arrival gate meet & greet with personalized name sign assistance"
                        : "Hotel lobby or designated address pickup"}
                    </p>
                  </div>
                </div>

                {/* Mid-journey Specs */}
                <div className="relative bg-slate-50 rounded-2xl p-3 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span>📏</span>
                    <span className="text-slate-500">Route Distance:</span>
                    <strong className="text-slate-900">{distanceText}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>⏱️</span>
                    <span className="text-slate-500">Estimated Duration:</span>
                    <strong className="text-slate-900">{durationText}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>⛽</span>
                    <span className="text-slate-500">Service:</span>
                    <strong className="text-slate-900">Direct Non-Stop</strong>
                  </div>
                </div>

                {/* To Step */}
                <div className="relative">
                  <div className="absolute -left-6 sm:-left-8 top-0.5 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-black ring-4 ring-emerald-50">
                    B
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 block">
                      Destination Dropoff
                    </span>
                    <h3 className="text-base font-black text-slate-900">{toName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Direct drop at your resort porch, hotel lobby, or designated address
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. VEHICLE OPTIONS (Selectable Cards: Sedan / SUV / Van) */}
            <section className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                    <span>🚘</span>
                    <span>Choose Vehicle Option</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Select the ideal vehicle class for your group size and luggage
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-500">
                  {vehicleList.length} options available
                </span>
              </div>

              <div className="space-y-4">
                {vehicleList.map((v) => {
                  const isSelected =
                    selectedVehicle?.Id === v.Id ||
                    selectedVehicle?.VehicleModel === v.VehicleModel;
                  const vPrice = Number(v.Price ?? v.price ?? 4200);
                  const vPax = Number(v.MaxPax ?? v.maxPax ?? 4);
                  const vBags = Number(v.MaxBags ?? v.maxBags ?? 3);
                  const vImg = v.ImageUrl || v.imageUrl || galleryImages[0];

                  return (
                    <div
                      key={v.Id || v.VehicleModel}
                      onClick={() => handleSelectVehicle(v)}
                      className={`relative cursor-pointer rounded-2xl border-2 p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/20 shadow-md ring-2 ring-blue-600/20"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        {/* Vehicle Photo */}
                        <div className="relative h-20 w-28 sm:h-24 sm:w-36 shrink-0 overflow-hidden rounded-xl bg-slate-100 border border-slate-200">
                          <img
                            src={vImg}
                            alt={v.VehicleModel || "Vehicle"}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                              {v.Category || v.category || "Cab"}
                            </span>
                            {isSelected && (
                              <span className="rounded-md bg-blue-600 text-white px-2 py-0.5 text-[10px] font-extrabold">
                                ✓ Selected
                              </span>
                            )}
                          </div>
                          <h3 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                            {v.VehicleModel || v.vehicleModel}
                          </h3>

                          {/* Capacity Chips */}
                          <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-600">
                            <span className="flex items-center gap-1 font-semibold">
                              <span>👥</span> Up to {vPax} Pax
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-semibold">
                              <span>🧳</span> {vBags} Luggage Bags
                            </span>
                          </div>

                          {/* Features */}
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {(v.Features || v.features || ["Air Conditioned", "Chauffeur Driven"]).map(
                              (feat, fIdx) => (
                                <span
                                  key={fIdx}
                                  className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                                >
                                  ✓ {feat}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Pricing & Selection Button */}
                      <div className="sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 flex sm:flex-col items-center sm:items-end justify-between shrink-0">
                        <div>
                          <span className="text-[10px] uppercase font-semibold text-slate-400 block sm:inline">
                            Per Vehicle
                          </span>
                          <span className="text-xl font-black text-slate-900 ml-1 sm:ml-0 sm:block">
                            {formatPrice(vPrice, currencyVal)}
                          </span>
                        </div>
                        <button
                          type="button"
                          className={`mt-2 rounded-xl px-4 py-1.5 text-xs font-bold transition-all ${
                            isSelected
                              ? "bg-blue-600 text-white shadow-sm"
                              : "border border-slate-300 text-slate-700 bg-white hover:bg-slate-50"
                          }`}
                        >
                          {isSelected ? "Selected" : "Select Option"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 4. WHAT'S INCLUDED / NOT INCLUDED */}
            <section className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                  <span>📋</span>
                  <span>Inclusions & Exclusions</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  100% transparent pricing policy with zero surprise surcharges
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Inclusions */}
                <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200/60 p-5 space-y-3">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <span>✓</span> What&apos;s Included
                  </h3>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                    {(
                      transfer.Inclusions ||
                      transfer.inclusions || [
                        "Private sanitized AC vehicle for your exclusive group",
                        "Professional verified chauffeur (English & Hindi speaking)",
                        "Personalized arrival hall meet & greet with name sign",
                        "60 minutes complimentary flight delay waiting time",
                        "All highway expressway tolls and parking charges",
                        "Real-time flight landing tracking",
                        "Fuel and driver allowance",
                      ]
                    ).map((inc, iIdx) => (
                      <li key={iIdx} className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold shrink-0">✓</span>
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Exclusions */}
                <div className="rounded-2xl bg-rose-50/40 border border-rose-200/60 p-5 space-y-3">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                    <span>✕</span> What&apos;s Not Included
                  </h3>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                    {(
                      transfer.Exclusions ||
                      transfer.exclusions || [
                        "Gratuities or optional tips for the chauffeur",
                        "Unscheduled extra detour stops not selected during checkout",
                        "Child safety seats (available as optional add-on)",
                        "Personal expenses, food, and beverage stops",
                      ]
                    ).map((exc, eIdx) => (
                      <li key={eIdx} className="flex items-start gap-2">
                        <span className="text-rose-500 font-bold shrink-0">✕</span>
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* 5. HOW IT WORKS (3 Simple Steps) */}
            <section className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                  <span>✨</span>
                  <span>How It Works</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Seamless booking and pickup in 3 straightforward steps
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {/* Step 1 */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white font-black text-sm">
                    1
                  </div>
                  <h3 className="text-sm font-black text-slate-900">Book Online</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Select your vehicle class and enter your flight or pickup details. Instant reservation with guaranteed confirmation.
                  </p>
                </div>

                {/* Step 2 */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white font-black text-sm">
                    2
                  </div>
                  <h3 className="text-sm font-black text-slate-900">Driver Details Sent</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    2 hours before pickup, you will receive your chauffeur&apos;s name, mobile number, and vehicle license plate on WhatsApp.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white font-black text-sm">
                    3
                  </div>
                  <h3 className="text-sm font-black text-slate-900">Meet & Greet</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your chauffeur tracks your flight and greets you at the arrival hall holding your name board for a relaxed, direct ride.
                  </p>
                </div>
              </div>
            </section>

            {/* 6. CANCELLATION & WAITING POLICY */}
            <section className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                  <span>⏱️</span>
                  <span>Cancellation & Waiting Time Policy</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Flexible policies designed for unpredictable travel delays
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50">
                  <span className="text-base block mb-1">🟢</span>
                  <strong className="text-slate-900 block font-bold mb-1">
                    Free 24-Hour Cancellation
                  </strong>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Cancel up to 24 hours prior to scheduled pickup for a full 100% refund. No cancellation fees applied.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50">
                  <span className="text-base block mb-1">🛫</span>
                  <strong className="text-slate-900 block font-bold mb-1">
                    Flight Delay Protection
                  </strong>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    We track your flight number in real-time. If your flight is delayed, your 60-minute free wait timer adjusts automatically.
                  </p>
                </div>
              </div>
            </section>

            {/* 7. FAQ ACCORDION */}
            <section className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                  <span>❓</span>
                  <span>Frequently Asked Questions</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Everything you need to know about your transfer
                </p>
              </div>

              <div className="space-y-3">
                {(
                  transfer.Faqs ||
                  transfer.faqs || [
                    {
                      Question: "Where do I meet my chauffeur at the airport?",
                      Answer:
                        "After collecting your luggage and clearing customs, exit into the arrivals meeting hall. Your driver will be waiting holding a nameboard clearly displaying your name.",
                    },
                    {
                      Question: "What happens if my incoming flight is delayed?",
                      Answer:
                        "Do not worry! We monitor all flight statuses in real-time. Your complimentary 60-minute waiting period begins only after your aircraft touches down.",
                    },
                    {
                      Question: "Are expressway tolls and airport parking fees included?",
                      Answer:
                        "Yes, 100% of state border taxes, expressway highway tolls, and airport parking fees are fully included in the price.",
                    },
                    {
                      Question: "Can I request child booster seats?",
                      Answer:
                        "Yes, child safety booster seats are available upon request as an add-on during booking.",
                    },
                  ]
                ).map((faq, fIdx) => {
                  const isOpen = openFaqIndex === fIdx;
                  return (
                    <div
                      key={fIdx}
                      className="rounded-2xl border border-slate-200 overflow-hidden transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : fIdx)}
                        className="w-full flex items-center justify-between p-4 text-left font-bold text-xs sm:text-sm text-slate-900 bg-white hover:bg-slate-50 transition-colors"
                      >
                        <span>{faq.Question || faq.question}</span>
                        <span className="text-slate-400 text-lg leading-none ml-2">
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 pt-1 bg-slate-50 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                          {faq.Answer || faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 8. VERIFIED PASSENGER REVIEWS */}
            <section className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                    <span>💬</span>
                    <span>Passenger Reviews</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Verified ratings from passengers who took this transfer
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 border border-amber-200">
                  <span className="text-amber-500 font-bold">★ {ratingVal.toFixed(1)}</span>
                  <span className="text-xs text-slate-500 font-medium">({reviewsCountVal})</span>
                </div>
              </div>

              <div className="space-y-4">
                {(
                  transfer.Reviews ||
                  transfer.reviews || [
                    {
                      AuthorName: "Bhavik Shah",
                      AuthorLocation: "Ahmedabad, India",
                      Rating: 5,
                      Title: "Excellent Innova Crysta Chauffeur Service",
                      Comment:
                        "Driver Rahul was waiting right at arrival gate 2 with my name sign. Clean sanitized MPV with ample luggage space. Smooth highway drive to Kevadia.",
                      Date: "2 days ago",
                      IsVerified: true,
                    },
                    {
                      AuthorName: "Meera Nair",
                      AuthorLocation: "Mumbai, India",
                      Rating: 5,
                      Title: "Punctual and courteous driver",
                      Comment:
                        "Our flight landed 40 minutes late, but the driver had already tracked the flight and was waiting patiently. Outstanding communication on WhatsApp.",
                      Date: "1 week ago",
                      IsVerified: true,
                    },
                  ]
                ).map((rev, revIdx) => (
                  <div
                    key={revIdx}
                    className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm">
                          {rev.AuthorName || rev.authorName || "Passenger"}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          from {rev.AuthorLocation || rev.authorLocation || "India"}
                        </span>
                        {(rev.IsVerified ?? rev.isVerified ?? true) && (
                          <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                            ✓ Verified Ride
                          </span>
                        )}
                      </div>
                      <div className="flex text-amber-500 text-xs">
                        {"★".repeat(Number(rev.Rating || rev.rating || 5))}
                      </div>
                    </div>
                    {(rev.Title || rev.title) && (
                      <h4 className="font-bold text-slate-800 text-xs">
                        {rev.Title || rev.title}
                      </h4>
                    )}
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {rev.Comment || rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 9. RELATED TRANSFERS (Same module only, never current item) */}
            {relatedTransfers.length > 0 && (
              <section className="space-y-4 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                      Other Popular Transfers
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Explore top-rated airport and intercity routes
                    </p>
                  </div>
                  <Link
                    href="/transfers"
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    View All Transfers →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {relatedTransfers.slice(0, 2).map((rel) => (
                    <TransferCard key={rel.Id || rel.id} transfer={rel} />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* ==========================================
              RIGHT COLUMN (About 35% / 4 Cols)
              Sticky Booking Card + Support Card
              ========================================== */}
          <div className="lg:col-span-4 space-y-5">
            <div
              id="transfer-booking-widget"
              className="sticky top-20 rounded-3xl bg-white p-6 border border-slate-200 shadow-xl space-y-5"
            >
              {/* Header Price */}
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Starting From
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl sm:text-3xl font-black text-slate-900">
                    {formatPrice(baseFare, currencyVal)}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    / {tripDirection === "roundtrip" ? "round trip" : "vehicle"}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-1">
                  100% Tolls & Airport Taxes Included
                </span>
              </div>

              {/* Trip Direction Switcher */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setTripDirection("oneway")}
                  className={`py-2 rounded-lg text-center transition-all ${
                    tripDirection === "oneway"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  One-Way
                </button>
                <button
                  type="button"
                  onClick={() => setTripDirection("roundtrip")}
                  className={`py-2 rounded-lg text-center transition-all flex items-center justify-center gap-1 ${
                    tripDirection === "roundtrip"
                      ? "bg-white text-blue-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>Round-Trip</span>
                  <span className="text-[9px] bg-amber-400 text-slate-900 px-1 rounded font-extrabold">
                    -10%
                  </span>
                </button>
              </div>

              {/* Pickup & Drop Points (Prefilled & Editable) */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Pickup Location
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-slate-400">📍</span>
                    <input
                      type="text"
                      value={pickupPoint}
                      onChange={(e) => setPickupPoint(e.target.value)}
                      placeholder="Airport terminal or pickup address"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Drop-off Destination
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-slate-400">🏁</span>
                    <input
                      type="text"
                      value={dropPoint}
                      onChange={(e) => setDropPoint(e.target.value)}
                      placeholder="Hotel name or destination address"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Date & Time (Min = Today) */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-2 text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-2 text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Return Date & Time if Round-Trip */}
              {tripDirection === "roundtrip" && (
                <div className="grid grid-cols-2 gap-2 p-3 bg-amber-50/60 rounded-xl border border-amber-200/50">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Return Date
                    </label>
                    <input
                      type="date"
                      min={pickupDate || todayStr}
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Return Time
                    </label>
                    <input
                      type="time"
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2 text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
              )}

              {/* Flight Number (Optional, for Airport Transfers) */}
              {isAirport && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Flight Number (Optional)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs text-slate-400">✈️</span>
                    <input
                      type="text"
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value)}
                      placeholder="e.g. 6E-2415, AI-802"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-semibold text-slate-800 uppercase focus:bg-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Enables real-time flight tracking & automatic delay adjustments
                  </span>
                </div>
              )}

              {/* Steppers: Passengers & Luggage */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                {/* Passenger Stepper */}
                <div className="rounded-xl border border-slate-200 p-2.5 bg-slate-50/50">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Passengers
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <button
                      type="button"
                      disabled={passengers <= 1}
                      onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-black text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="text-sm font-black text-slate-900">
                      {passengers}
                    </span>
                    <button
                      type="button"
                      disabled={passengers >= Number(selectedVehicle?.MaxPax || selectedVehicle?.maxPax || 4)}
                      onClick={() =>
                        setPassengers((p) =>
                          Math.min(Number(selectedVehicle?.MaxPax || selectedVehicle?.maxPax || 4), p + 1)
                        )
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-black text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Luggage Stepper */}
                <div className="rounded-xl border border-slate-200 p-2.5 bg-slate-50/50">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Luggage Bags
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <button
                      type="button"
                      disabled={luggageCount <= 0}
                      onClick={() => setLuggageCount((l) => Math.max(0, l - 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-black text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="text-sm font-black text-slate-900">
                      {luggageCount}
                    </span>
                    <button
                      type="button"
                      disabled={luggageCount >= Number(selectedVehicle?.MaxBags || selectedVehicle?.maxBags || 3)}
                      onClick={() =>
                        setLuggageCount((l) =>
                          Math.min(Number(selectedVehicle?.MaxBags || selectedVehicle?.maxBags || 3), l + 1)
                        )
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-black text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Selected Vehicle Badge in Widget */}
              <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-3 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                    Selected Vehicle
                  </span>
                  <strong className="text-slate-900 text-xs sm:text-sm">
                    {selectedVehicle?.VehicleModel || "Executive MPV"}
                  </strong>
                </div>
                <span className="text-xs font-bold text-blue-700">
                  {formatPrice(baseFare, currencyVal)}
                </span>
              </div>

              {/* Lead Passenger Inputs */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Lead Passenger Info
                </span>

                <input
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Full Name (for Nameboard sign) *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                />

                <input
                  type="tel"
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="WhatsApp Mobile Number *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                />

                <input
                  type="email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="Email Address (for Voucher) *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Total & Breakdown */}
              <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Transfer Fare:</span>
                  <span className="font-semibold text-slate-900">{formatPrice(baseFare, currencyVal)}</span>
                </div>
                {includeChildSeat && (
                  <div className="flex justify-between text-slate-500">
                    <span>Child Seat:</span>
                    <span className="font-semibold text-slate-900">+{formatPrice(childSeatCost, currencyVal)}</span>
                  </div>
                )}
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Tolls & Airport Parking:</span>
                  <span>FREE</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Meet & Greet Sign:</span>
                  <span>FREE</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-slate-100 text-sm">
                  <span className="font-black text-slate-900">Total Net Fare:</span>
                  <span className="text-xl font-black text-slate-900">
                    {formatPrice(grandTotal, currencyVal)}
                  </span>
                </div>
              </div>

              {/* Error Box */}
              {bookingError && (
                <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                  ⚠️ {bookingError}
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleBookNow}
                  disabled={isSubmitting}
                  className="w-full rounded-2xl py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-lg transition-all hover:brightness-105 active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  <span>{isSubmitting ? "Confirming Transfer..." : "Book Now"}</span>
                  <span>➔</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full rounded-2xl py-2.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all flex items-center justify-center gap-2"
                >
                  <span>💬</span>
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>

              {/* Login Notice (Shown ONLY after clicking Book without account) */}
              {showLoginPrompt && !user && (
                <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 border border-amber-200 animate-fadeIn">
                  <div className="flex items-start gap-2">
                    <span className="text-base leading-none">🔒</span>
                    <div className="flex-1">
                      <p className="font-bold">Account Required to Book</p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Please sign in to confirm and save your transfer reservation.
                      </p>
                      <Link
                        href={`/login?returnUrl=/transfers/${slug}`}
                        className="mt-2 inline-block rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
                      >
                        Sign In to Complete Booking →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 24/7 Helpline Support Card (Moved below sticky booking card) */}
            <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 text-lg">
                📞
              </div>
              <div className="text-xs">
                <strong className="block text-slate-900 font-bold">24/7 Operations Helpline</strong>
                <span className="text-slate-500">
                  Need assistance? Call:{" "}
                  <a href={`tel:${whatsappNumber}`} className="text-blue-600 font-bold hover:underline">
                    {branding?.phone || "+91 9875095616"}
                  </a>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE FLOATING BOTTOM BOOKING BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md p-3.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] border-t border-slate-200 flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Total Fare
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-black text-slate-900">
              {formatPrice(grandTotal, currencyVal)}
            </span>
            <span className="text-[10px] text-slate-500 font-medium">
              ({selectedVehicle?.VehicleModel || "Vehicle"})
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById("transfer-booking-widget");
            if (el) {
              el.scrollIntoView({ behavior: "smooth" });
            } else {
              handleBookNow();
            }
          }}
          className="rounded-xl px-5 py-2.5 text-xs font-extrabold text-white shadow-md active:scale-95 transition-transform"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Book Now
        </button>
      </div>

      {/* BOOKING CONFIRMATION MODAL */}
      {bookingConfirmed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 text-slate-900">
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
                ✓
              </div>
              <h3 className="mt-3 text-xl font-black text-slate-900">
                Transfer Booking Confirmed!
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Your private chauffeur transfer is confirmed and saved in our SQL Server database.
              </p>
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-xs space-y-2 border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-blue-600 text-sm">
                  {bookingReference}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Route:</span>
                <span className="font-bold text-slate-800">{transfer.Title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vehicle:</span>
                <span className="font-bold text-slate-800">{selectedVehicle?.VehicleModel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Time:</span>
                <span className="font-bold text-slate-800">{pickupDate} at {pickupTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lead Passenger:</span>
                <span className="font-bold text-slate-800">{leadName}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-sm">
                <span>Total Fare Paid:</span>
                <span className="text-emerald-700">{formatPrice(grandTotal, currencyVal)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-blue-50 p-3 text-[11px] text-blue-800 leading-relaxed">
              <strong>Airport Arrival Instructions:</strong> Upon clearing customs, look for our chauffeur holding a <strong>Gujju Tours</strong> nameboard with your name: <strong>{leadName}</strong>. Driver WhatsApp details will be messaged 2 hours prior to arrival.
            </div>

            <div className="mt-6 flex items-center gap-3">
              <Link
                href="/my-bookings"
                className="flex-1 rounded-xl py-2.5 text-xs font-bold text-white shadow-md text-center inline-flex items-center justify-center transition-all hover:brightness-105"
                style={{ backgroundColor: resolvedPrimary }}
              >
                View in My Bookings
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                🖨️ Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
