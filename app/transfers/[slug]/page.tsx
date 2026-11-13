"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getTransferById, getTransfers, createRealBooking } from "@/lib/moduleDataService";
import type { TransferDetail, TransferVehicle } from "@/data/detailedModuleData";

export default function TransferDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || "");
  const { branding, primaryColor, secondaryColor, brandKey } = useAppConfig();
  const isTechnoheaven = brandKey === "mytravel";
  const portalBrandName = isTechnoheaven ? "Technoheaven" : "Gujju Tours";
  const { user } = useAuth();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, currency } = useLocalization();

  const [transfer, setTransfer] = useState<TransferDetail | null>(null);
  const [relatedTransfers, setRelatedTransfers] = useState<TransferDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<TransferVehicle | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Transfer options
  const defaultPickup = new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0];
  const defaultReturn = new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0];
  const [tripDirection, setTripDirection] = useState<"airport-to-hotel" | "hotel-to-airport" | "roundtrip">("airport-to-hotel");
  const [pickupDate, setPickupDate] = useState(defaultPickup);
  const [pickupTime, setPickupTime] = useState("10:30");
  const [returnDate, setReturnDate] = useState(defaultReturn);
  const [returnTime, setReturnTime] = useState("15:00");
  const [flightNumber, setFlightNumber] = useState("6E-2415");
  const [destinationAddress, setDestinationAddress] = useState("Destination / Resort Hotel");
  const [specialRequests, setSpecialRequests] = useState("");

  // Add-ons
  const [includeChildSeat, setIncludeChildSeat] = useState(false);
  const [includeExtraStop, setIncludeExtraStop] = useState(false);
  const [includeSimCardAssistance, setIncludeSimCardAssistance] = useState(false);

  // Passenger form
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingReference, setBookingReference] = useState("");
  const [savedBookingData, setSavedBookingData] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";
  const resolvedSecondary = secondaryColor || branding.secondaryColor || "#f58e83";

  useEffect(() => {
    if (user) {
      if (user.name && !leadName) setLeadName(user.name);
      if (user.email && !leadEmail) setLeadEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    getTransferById(slug)
      .then((data) => {
        if (isMounted) {
          setTransfer(data);
          const vehicles = data?.VehicleTypes || [];
          if (vehicles.length > 0) {
            setSelectedVehicle(vehicles[0]);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    getTransfers(brandKey || "travelpro")
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedTransfers(all.filter((t) => t.Id !== slug).slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [slug, brandKey]);

  const images = useMemo(() => {
    if (!transfer) return [];
    if (transfer.Images && transfer.Images.length > 0) return transfer.Images;
    return [
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
    ];
  }, [transfer]);

  // Pricing calculations
  const basePrice = selectedVehicle ? Number(selectedVehicle.Price || 0) : 0;
  const childSeatCost = includeChildSeat ? 8 : 0;
  const extraStopCost = includeExtraStop ? 15 : 0;
  const simCardCost = includeSimCardAssistance ? 5 : 0;

  const directionMultiplier = tripDirection === "roundtrip" ? 1.9 : 1.0; // 10% round-trip discount
  const subtotal = (basePrice * directionMultiplier) + childSeatCost + extraStopCost + simCardCost;
  const grandTotal = Math.round(subtotal);

  const currencySymbol = selectedVehicle?.Currency === "USD" ? "$" : selectedVehicle?.Currency === "MYR" ? "RM" : "$";

  const handleBookNow = async () => {
    if (!user) {
      const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }
    if (!transfer) return;
    if (!leadName.trim() || !leadPhone.trim()) {
      setBookingError("Please enter your Lead Passenger Full Name and Mobile/WhatsApp number.");
      return;
    }
    if (!leadEmail.trim() || !leadEmail.includes("@")) {
      setBookingError("Please provide a valid Email Address for your transfer booking voucher.");
      return;
    }
    setIsSubmitting(true);
    setBookingError(null);
    try {
      const res = await createRealBooking({
        moduleType: "TRANSFER",
        itemId: transfer.Id || slug,
        itemTitle: transfer.Title,
        itemSubtitle: `${selectedVehicle?.VehicleModel || "Private Chauffeur"} • ${tripDirection}`,
        itemImage: (transfer.Images || [])[0] || "",
        brandId: brandKey || "wanderly",
        userId: user?.id,
        customerName: leadName.trim(),
        customerEmail: leadEmail.trim(),
        customerPhone: leadPhone.trim(),
        specialRequests: `Flight: ${flightNumber}, Destination: ${destinationAddress}. ${specialRequests}`,
        startDate: pickupDate,
        endDate: tripDirection === "roundtrip" ? returnDate : undefined,
        optionName: `${selectedVehicle?.VehicleModel || "Sedan"} (${tripDirection})`,
        guestsCount: selectedVehicle?.MaxPax || 3,
        adultsCount: selectedVehicle?.MaxPax || 3,
        childrenCount: 0,
        infantsCount: 0,
        clientEstimatedPrice: grandTotal,
        currency: currency || "INR",
        bookingDetailsJson: JSON.stringify({
          route: transfer.Title,
          vehicle: selectedVehicle?.VehicleModel,
          direction: tripDirection,
          pickupDate,
          pickupTime,
          flightNumber,
          destinationAddress,
        }),
      });
      setSavedBookingData(res);
      setBookingReference(res.bookingReference);
      setBookingConfirmed(true);
    } catch (err: any) {
      setBookingError(err?.message || "Failed to confirm airport transfer in database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4 max-w-6xl mx-auto">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-6" />
        <div className="h-96 w-full bg-slate-200 rounded-3xl animate-pulse mb-8" />
      </div>
    );
  }

  if (!transfer) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 text-center px-4">
        <span className="text-5xl">🚗</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Transfer Route Not Found</h2>
        <p className="mt-2 text-sm text-slate-500">
          The requested airport transfer route does not exist or has been updated.
        </p>
        <Link
          href="/transfers"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Back to Transfers
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(transfer.Id || slug);
  const vehicles = transfer.VehicleTypes || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/transfers")}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
              title="Back to Transfers"
            >
              <span>←</span>
              <span>All Transfers</span>
            </button>
            <nav className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
              <Link href="/" className="hover:text-slate-800">Home</Link>
              <span>/</span>
              <Link href="/transfers" className="hover:text-slate-800">Transfers</Link>
              <span>/</span>
              <span className="text-slate-800 font-bold truncate max-w-xs">{transfer.Title}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toggleItemWishlist({
                  id: transfer.Id || slug,
                  type: "transfer",
                  title: transfer.Title,
                  subtitle: transfer.Route,
                  image: images[0],
                  price: `${currencySymbol}${basePrice}`,
                  rating: transfer.Rating,
                  link: `/transfers/${transfer.Id || slug}`,
                  location: `${transfer.City}, ${transfer.Country}`,
                })
              }
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all shadow-sm ${wishlisted
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
            >
              <span className={wishlisted ? "text-rose-500" : "text-slate-400"}>♥</span>
              <span>{wishlisted ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        {/* Title & Badge Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-extrabold text-[#3542bd]">
                📍 {transfer.City}, {transfer.Country}
              </span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 flex items-center gap-1">
                <span>✓</span> Instant Confirmation
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
              {transfer.Title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 flex items-center gap-2">
              <span>🛣️ Route:</span>
              <span className="font-bold text-slate-800">{transfer.Route}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-2xl bg-amber-50 px-3.5 py-2 border border-amber-200">
              <span className="text-amber-500 text-lg">★</span>
              <div>
                <span className="text-sm font-black text-slate-900">{(transfer.Rating || 4.9).toFixed(1)}</span>
                <span className="text-xs text-slate-500 block">({transfer.ReviewsCount || 140} verified reviews)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Gallery & Highlights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Main Photo Gallery */}
          <div className="lg:col-span-2 space-y-3">
            <div className="relative h-72 sm:h-96 w-full overflow-hidden rounded-3xl bg-slate-100 shadow-md">
              <Image
                src={images[activeImageIndex] || images[0]}
                alt={transfer.Title}
                fill
                className="object-cover transition-all duration-300"
                sizes="(max-width: 1024px) 100vw, 66vw"
                priority
              />
              <div className="absolute bottom-4 left-4 z-10 rounded-xl bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                {branding.name || "Official"} Chauffeur Service
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      activeImageIndex === idx ? "border-[#FF932C] scale-95" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${transfer.Title} thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="112px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Service Guarantee Card */}
          <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                <span>🛡️</span> All-Inclusive Benefits
              </h3>

              <ul className="space-y-3.5 text-xs sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-600 font-bold text-base">✓</span>
                  <div>
                    <strong className="text-slate-800 block">Personal Meet & Greet</strong>
                    <span className="text-slate-500 text-xs">Driver waits at the arrival gate holding a sign with your name.</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-600 font-bold text-base">✓</span>
                  <div>
                    <strong className="text-slate-800 block">60 Mins Free Flight Waiting</strong>
                    <span className="text-slate-500 text-xs">Waiting timer begins only after your aircraft touches down.</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-600 font-bold text-base">✓</span>
                  <div>
                    <strong className="text-slate-800 block">All Tolls & Airport Fees Included</strong>
                    <span className="text-slate-500 text-xs">No highway toll surprises or parking meter charges.</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-600 font-bold text-base">✓</span>
                  <div>
                    <strong className="text-slate-800 block">Free Cancellation</strong>
                    <span className="text-slate-500 text-xs">{transfer.CancellationPolicy || "Cancel up to 6 hours before pickup."}</span>
                  </div>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 bg-slate-50 rounded-2xl p-3 text-xs text-slate-600 flex items-center gap-2">
              <span className="text-xl">📞</span>
              <div>
                <span className="font-bold text-slate-800 block">24/7 Operations Helpline</span>
                <span>Call or WhatsApp: {branding.phone || (brandKey === "wanderly" ? "+91 9875095616" : "+6017 496 9786")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Layout: Left Form + Right Sticky Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Step 1: Vehicle Selection */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF932C] text-xs font-black text-white">
                    1
                  </span>
                  <span>Select Your Vehicle</span>
                </h2>
                <span className="text-xs text-slate-500 font-semibold">
                  {vehicles.length} vehicle options available
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {vehicles.map((v) => {
                  const isSelected = selectedVehicle?.Id === v.Id || selectedVehicle?.VehicleModel === v.VehicleModel;
                  return (
                    <div
                      key={v.Id || v.VehicleModel}
                      onClick={() => setSelectedVehicle(v)}
                      className={`relative cursor-pointer rounded-2xl border-2 p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${isSelected
                        ? "border-[#FF932C] bg-amber-50/20 shadow-md ring-2 ring-[#FF932C]/20"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                        }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative h-16 w-24 sm:h-20 sm:w-28 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          <Image
                            src={v.ImageUrl || images[0]}
                            alt={v.VehicleModel || "Vehicle"}
                            fill
                            className="object-cover"
                            sizes="112px"
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                              {v.Category}
                            </span>
                            {isSelected && (
                              <span className="rounded-md bg-[#FF932C] text-white px-2 py-0.5 text-[10px] font-extrabold">
                                Selected
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-black text-slate-900 mt-0.5">
                            {v.VehicleModel}
                          </h4>
                          <div className="mt-1 flex items-center gap-3 text-xs text-slate-600">
                            <span className="flex items-center gap-1 font-semibold">
                              <span>👥</span> {v.MaxPax} Passengers
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-semibold">
                              <span>🧳</span> {v.MaxBags} Standard Bags
                            </span>
                          </div>

                          {v.Features && v.Features.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {v.Features.map((f, fIdx) => (
                                <span
                                  key={fIdx}
                                  className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                                >
                                  ✓ {f}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 flex sm:flex-col items-center sm:items-end justify-between">
                        <div>
                          <span className="text-xs text-slate-400 block sm:inline">Price</span>
                          <span className="text-xl font-black text-slate-900 ml-1 sm:ml-0 sm:block">
                            {formatPrice(v.Price)}
                          </span>
                        </div>
                        <button
                          type="button"
                          className={`mt-2 rounded-xl px-4 py-1.5 text-xs font-bold transition-all ${isSelected
                            ? "bg-[#FF932C] text-white shadow-sm"
                            : "border border-slate-300 text-slate-700 bg-white hover:bg-slate-50"
                            }`}
                        >
                          {isSelected ? "✓ Selected" : "Select"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Trip & Flight Details */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF932C] text-xs font-black text-white">
                  2
                </span>
                <span>Trip & Schedule Details</span>
              </h2>

              <div className="space-y-4">
                {/* Trip Direction */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Transfer Direction:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setTripDirection("airport-to-hotel")}
                      className={`rounded-xl border py-2.5 px-3 text-xs font-bold text-left transition-all ${tripDirection === "airport-to-hotel"
                        ? "border-[#FF932C] bg-amber-50 text-slate-900 shadow-sm"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                      <span>🛬 Airport → Hotel</span>
                      <span className="block text-[10px] text-slate-500 font-normal">Arrival pickup</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTripDirection("hotel-to-airport")}
                      className={`rounded-xl border py-2.5 px-3 text-xs font-bold text-left transition-all ${tripDirection === "hotel-to-airport"
                        ? "border-[#FF932C] bg-amber-50 text-slate-900 shadow-sm"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                      <span>🛫 Hotel → Airport</span>
                      <span className="block text-[10px] text-slate-500 font-normal">Departure transfer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTripDirection("roundtrip")}
                      className={`rounded-xl border py-2.5 px-3 text-xs font-bold text-left transition-all ${tripDirection === "roundtrip"
                        ? "border-[#FF932C] bg-amber-50 text-slate-900 shadow-sm"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                      <span>🔄 Round-Trip</span>
                      <span className="block text-[10px] text-amber-700 font-bold">Save 10% on return</span>
                    </button>
                  </div>
                </div>

                {/* Flight Number & Pickup Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Flight Number (for Real-Time Tracking) *
                    </label>
                    <input
                      type="text"
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value)}
                      placeholder="e.g. MH-1438, AK-6240, SQ-112"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none uppercase"
                    />
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      We track your flight live so your driver arrives when you touch down.
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Pickup Date *
                      </label>
                      <input
                        type="date"
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-2 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Pickup Time *
                      </label>
                      <input
                        type="time"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-2 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* If Roundtrip */}
                {tripDirection === "roundtrip" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-amber-50/50 rounded-2xl border border-amber-200/50">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Return Pickup Date *
                      </label>
                      <input
                        type="date"
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Hotel Return Time *
                      </label>
                      <input
                        type="time"
                        value={returnTime}
                        onChange={(e) => setReturnTime(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-semibold text-slate-800"
                      />
                    </div>
                  </div>
                )}

                {/* Hotel or Dropoff Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Destination Hotel Name & Address *
                  </label>
                  <input
                    type="text"
                    value={destinationAddress}
                    onChange={(e) => setDestinationAddress(e.target.value)}
                    placeholder="Enter resort or hotel name (e.g. Pelangi Beach Resort & Spa, Langkawi)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Optional Add-ons */}
                <div className="border-t border-slate-100 pt-4">
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Optional Add-ons:
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:bg-slate-50 cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={includeChildSeat}
                          onChange={(e) => setIncludeChildSeat(e.target.checked)}
                          className="h-4 w-4 accent-[#FF932C]"
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Child Safety Booster Seat</span>
                          <span className="text-[11px] text-slate-500">Sanitized infant or booster seat fitted before arrival.</span>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-slate-900">+${8}</span>
                    </label>

                    <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:bg-slate-50 cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={includeExtraStop}
                          onChange={(e) => setIncludeExtraStop(e.target.checked)}
                          className="h-4 w-4 accent-[#FF932C]"
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Supermarket / Grocery / SIM Card Stop (20 Mins)</span>
                          <span className="text-[11px] text-slate-500">Stop en route to pick up drinks, duty-free, or supplies.</span>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-slate-900">+${15}</span>
                    </label>
                  </div>
                </div>

                {/* Special Requests */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Special Requests or Baggage Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Traveling with baby stroller, surfboard bag, or golf clubs..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Lead Passenger Contact */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF932C] text-xs font-black text-white">
                  3
                </span>
                <span>Lead Passenger Information</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name (for Nameboard) *
                  </label>
                  <input
                    type="text"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="e.g. Haresh Patel"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    WhatsApp Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder="e.g. +60 17 496 9786"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Driver will message you upon landing.
                  </span>
                </div>
              </div>
            </div>

            {/* Customer Reviews Section */}
            {transfer.Reviews && transfer.Reviews.length > 0 && (
              <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                  <span>💬</span> Verified Passenger Reviews
                </h3>
                <div className="space-y-4">
                  {transfer.Reviews.map((rev, revIdx) => (
                    <div key={revIdx} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-900 text-sm">{rev.AuthorName}</span>
                          <span className="text-xs text-slate-400 ml-2">from {rev.AuthorLocation}</span>
                        </div>
                        <div className="flex text-amber-500 text-xs">
                          {"★".repeat(rev.Rating || 5)}
                        </div>
                      </div>
                      <p className="font-bold text-slate-800 text-xs mt-1">{rev.Title}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rev.Comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Summary & Checkout */}
          <div id="booking-card-transfers">
            <div className="sticky top-6 rounded-3xl bg-white p-6 border border-slate-200 shadow-xl space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Booking Summary
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">
                  {selectedVehicle?.VehicleModel || "Private Transfer"}
                </h3>
                <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 mt-1">
                  {selectedVehicle?.Category || "Sedan"}
                </span>
              </div>

              {/* Schedule Summary */}
              <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Route:</span>
                  <span className="font-bold text-slate-800 text-right max-w-[170px] truncate">{transfer.City} Transfer</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Type:</span>
                  <span className="font-bold text-slate-800 capitalize">
                    {tripDirection.replace(/-/g, " ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pickup Date:</span>
                  <span className="font-bold text-slate-800">{pickupDate} at {pickupTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Flight No:</span>
                  <span className="font-bold text-slate-800 uppercase">{flightNumber || "TBD"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Capacity:</span>
                  <span className="font-bold text-slate-800">
                    {selectedVehicle?.MaxPax} Pax • {selectedVehicle?.MaxBags} Bags
                  </span>
                </div>
              </div>

              {/* Cost Breakdown */}
              <div className="space-y-2 text-xs border-b border-slate-100 pb-4">
                <div className="flex justify-between text-slate-600">
                  <span>Transfer Base Fare</span>
                  <span className="font-bold text-slate-900">
                    {formatPrice(Math.round(basePrice * directionMultiplier))}
                  </span>
                </div>
                {includeChildSeat && (
                  <div className="flex justify-between text-slate-600">
                    <span>Child Booster Seat</span>
                    <span className="font-bold text-slate-900">+${childSeatCost}</span>
                  </div>
                )}
                {includeExtraStop && (
                  <div className="flex justify-between text-slate-600">
                    <span>20-Min Grocery/SIM Stop</span>
                    <span className="font-bold text-slate-900">+${extraStopCost}</span>
                  </div>
                )}
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Meet & Greet Gate Sign</span>
                  <span>FREE ($0)</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Flight Delay Protection</span>
                  <span>FREE ($0)</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Highway Tolls & Airport Parking</span>
                  <span>FREE ($0)</span>
                </div>
              </div>

              {/* Total Price */}
              <div className="flex items-baseline justify-between pt-1">
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">
                    Total Fare (Net)
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-slate-900">
                    {formatPrice(grandTotal)}
                  </span>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                  All Taxes Included
                </span>
              </div>

              {!user && (
                <div className="rounded-xl bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
                  <span className="text-base leading-none">🔒</span>
                  <div>
                    <p className="font-bold">Login Required</p>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Please log in to your {portalBrandName} account to book this transfer.
                    </p>
                  </div>
                </div>
              )}

              {bookingError && (
                <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                  ⚠️ {bookingError}
                </div>
              )}

              {/* Action Button */}
              <button
                type="button"
                onClick={handleBookNow}
                disabled={isSubmitting}
                className="w-full rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-xl transition-all hover:brightness-105 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: resolvedPrimary }}
              >
                <span>
                  {isSubmitting
                    ? "Reserving Transfer..."
                    : !user
                    ? `🔒 Sign In to Book with ${portalBrandName}`
                    : "Book This Transfer"}
                </span>
                <span>→</span>
              </button>

              {!isTechnoheaven && (
                <div className="text-center text-[11px] text-slate-400 space-y-1">
                  <p>🔒 256-Bit SSL Secure Reservation</p>
                  <p>Direct SQL Server Persistence</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Transfers Section (Dynamic from SQL Server) */}
      {relatedTransfers.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-16 pt-10 border-t border-slate-200">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF932C]">
                Alternative Routes
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-1">
                Other Popular Transfers & Airport Shuttles
              </h2>
            </div>
            <Link
              href="/transfers"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors"
            >
              <span>View All Transfers</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedTransfers.map((rel) => {
              const relImg =
                rel.Images?.[0] ||
                "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80";
              const startingFare = rel.VehicleTypes?.[0]?.Price || 2500;
              const vehicleModel = rel.VehicleTypes?.[0]?.VehicleModel || "Sedan";
              const pax = rel.VehicleTypes?.[0]?.MaxPax || 4;

              return (
                <Link
                  key={rel.Id}
                  href={`/transfers/${rel.Id}`}
                  className="group flex flex-col rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <Image
                      src={relImg}
                      alt={rel.Title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <div className="absolute top-3 left-3 rounded-full bg-slate-900/80 backdrop-blur-sm px-3 py-1 text-[11px] font-bold text-white">
                      {rel.City}
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                        <span>🚗 {vehicleModel}</span>
                        <span>•</span>
                        <span>👥 Up to {pax} Passengers</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-2 line-clamp-2 group-hover:text-[#FF932C] transition-colors">
                        {rel.Title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {rel.Subtitle || rel.Route || rel.LuggageRules}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium">From</span>
                        <span className="text-base font-black text-slate-900">
                          {formatPrice(startingFare)}
                        </span>
                      </div>
                      <span
                        className="rounded-xl px-3 py-1.5 text-xs font-bold text-white shadow-sm"
                        style={{ backgroundColor: resolvedPrimary }}
                      >
                        Book Ride →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Floating Sticky Booking CTA Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] border-t border-slate-200 flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Total Fare
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-slate-900">
              {formatPrice(grandTotal)}
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              ({selectedVehicle?.VehicleModel || "Private"})
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!user) {
              router.push(`/login?returnUrl=/transfers/${slug}`);
              return;
            }
            const el = document.getElementById("booking-card-transfers");
            if (el) {
              el.scrollIntoView({ behavior: "smooth" });
            } else {
              handleBookNow();
            }
          }}
          className="rounded-xl px-6 py-3 text-xs font-extrabold text-white shadow-lg shadow-orange-500/20 active:scale-95 transition-transform"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {!user ? "Sign In to Book" : "Book Ride Now"}
        </button>
      </div>

      {/* Booking Confirmation Modal */}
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
                {isTechnoheaven
                  ? "Your private chauffeur transfer is confirmed with instant voucher."
                  : "Your private chauffeur transfer is confirmed and saved in SQL Server."}
              </p>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-xs space-y-2 border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-slate-900 text-sm text-[#FF932C]">
                  {bookingReference}
                </span>
              </div>
              {savedBookingData?.voucherNumber && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Voucher Number:</span>
                  <span className="font-mono font-bold text-emerald-600">
                    {savedBookingData.voucherNumber}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  {savedBookingData?.bookingStatus || "Confirmed"}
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
                <span className="text-slate-500">Pickup Date & Time:</span>
                <span className="font-bold text-slate-800">{pickupDate} at {pickupTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Flight Number:</span>
                <span className="font-bold text-slate-800 uppercase">{flightNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Passenger Name:</span>
                <span className="font-bold text-slate-800">{leadName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Dropoff Location:</span>
                <span className="font-bold text-slate-800">{destinationAddress}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-sm">
                <span>Total Fare:</span>
                <span className="text-emerald-700">{formatPrice(savedBookingData?.totalPrice || grandTotal)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-blue-50 p-3 text-[11px] text-blue-800 leading-relaxed">
              <strong>Airport Arrival Instructions:</strong> Upon clearing customs, look for our driver holding a <strong>TripGoAsia</strong> nameboard with your name: <strong>{leadName}</strong>. Driver WhatsApp details will be messaged 2 hours prior to arrival.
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
