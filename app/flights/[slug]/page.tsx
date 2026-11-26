"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DetailGallery } from "@/components/detail/DetailGallery";
import { DetailTopBar } from "@/components/detail/DetailTopBar";
import { handleImageError } from "@/lib/images";
import { getFlightOfferById, getFlightOffers, createRealBooking } from "@/lib/moduleDataService";
import { useAuth } from "@/components/auth/AuthProvider";
import { useToast } from "@/components/ui/Toast";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";
import { useLocalization } from "@/components/localization/LocalizationContext";

export default function FlightDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawSlug = String(params?.slug || "");

  const { user, openLoginModal } = useAuth();
  const { showToast } = useToast();
  const { formatPrice, t } = useLocalization();

  const [flight, setFlight] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Booking options state
  const [travelers, setTravelers] = useState(1);
  const [cabinClass, setCabinClass] = useState<"Economy" | "Premium Economy" | "Business">("Economy");
  const [mealPref, setMealPref] = useState("Vegetarian");
  const [travelDate, setTravelDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  });

  // Booking submission & confirmation state
  const [isBooking, setIsBooking] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    let active = true;
    getFlightOfferById(rawSlug)
      .then((data) => {
        if (!active) return;
        if (data) {
          setFlight(data);
          setLoading(false);
        } else {
          return getFlightOffers().then((flights) => {
            if (!active) return;
            const match = flights.find(
              (f: any) =>
                (f.Id && f.Id.toLowerCase() === rawSlug.toLowerCase()) ||
                (f.id && f.id.toLowerCase() === rawSlug.toLowerCase()) ||
                `${f.OriginCity || f.originCity}-to-${f.DestinationCity || f.destinationCity}`.toLowerCase().includes(rawSlug.toLowerCase())
            );
            setFlight(match || flights[0] || null);
            setLoading(false);
          });
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [rawSlug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-500">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent" />
          <p className="mt-3 text-sm font-semibold">Loading flight details...</p>
        </div>
      </div>
    );
  }

  if (!flight) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Flight Route Not Found</h2>
        <p className="mt-2 text-sm text-slate-500">The requested flight route is not currently available.</p>
        <Link href="/flights" className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
          Back to Flights
        </Link>
      </div>
    );
  }

  const fromCity = flight.OriginCity || flight.originCity || "Origin";
  const toCity = flight.DestinationCity || flight.destinationCity || "Destination";
  const airline = flight.Airline || flight.airline || "Airline";
  const flightNum = flight.FlightNumber || flight.flightNumber || "Direct";
  const basePrice = Number(flight.Price ?? flight.price ?? 0);
  const currency = flight.Currency || flight.currency || "INR";
  const images = flight.Images || flight.images || (flight.Image ? [flight.Image] : []);

  // Class multiplier calculation
  const multiplier = cabinClass === "Business" ? 2.2 : cabinClass === "Premium Economy" ? 1.35 : 1.0;
  const pricePerPax = Math.round(basePrice * multiplier);
  const totalPrice = pricePerPax * travelers;

  // Handle Booking
  const handleProceedBooking = async () => {
    // 1. Check Login Condition
    if (!user) {
      openLoginModal({ reason: "Please log in to complete your flight booking." });
      return;
    }

    // 2. Authenticated: Execute real booking
    setIsBooking(true);
    try {
      const res = await createRealBooking({
        moduleType: "FLIGHT",
        itemId: String(flight.Id || flight.id || rawSlug),
        itemTitle: `${fromCity} to ${toCity} Flights (${airline})`,
        itemSubtitle: `${cabinClass} Class • Flight ${flightNum} • ${travelers} Passenger${travelers > 1 ? "s" : ""}`,
        itemImage: images[0] || "",
        brandId: "gujjutours",
        userId: user.id,
        customerName: user.name || "Customer",
        customerEmail: user.email || "guest@travel.com",
        customerPhone: (user as any)?.phone || "+91 98750 95616",
        startDate: travelDate,
        optionName: `${flightNum} (${cabinClass})`,
        guestsCount: travelers,
        adultsCount: travelers,
        clientEstimatedPrice: totalPrice,
        currency: currency,
        bookingDetailsJson: JSON.stringify({
          origin: fromCity,
          destination: toCity,
          airline,
          flightNumber: flightNum,
          cabinClass,
          mealPref,
          travelDate,
          travelers,
          pricePerPax,
          totalPrice,
          currency,
        }),
      });

      setConfirmedBooking(res);
      showToast(`Flight booking confirmed! Ref: ${res.bookingReference || "Confirmed"}`, "success");
    } catch (err) {
      console.error("Booking error:", err);
      showToast("Failed to book flight. Please try again.", "error");
    } finally {
      setIsBooking(false);
    }
  };

  const copyRefToClipboard = (refStr: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(refStr);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
      showToast("Booking Reference copied to clipboard!", "success");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      {/* Top Bar with Wishlist Button */}
      <DetailTopBar
        moduleKey="FLIGHT"
        itemTitle={`${fromCity} to ${toCity} Flights (${airline})`}
        chip={
          <span className="text-xs font-bold text-slate-500">
            {flightNum} • {airline}
          </span>
        }
        rightAction={
          <div className="flex items-center gap-2">
            <WishlistHeartButton
              item={{
                id: String(flight.Id || flight.id || rawSlug),
                type: "flight",
                title: `${fromCity} to ${toCity} Flights (${airline})`,
                subtitle: `Operated by ${airline} • Flight ${flightNum}`,
                image: images[0] || "",
                price: `₹${basePrice.toLocaleString()}`,
                link: `/flights/${encodeURIComponent(rawSlug)}`,
                badge: airline,
                location: `${fromCity} → ${toCity}`,
              }}
              className="relative! top-auto! right-auto! z-auto"
              size="sm"
            />
          </div>
        }
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6">
        {/* Title Block */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="rounded-full bg-blue-50 text-blue-700 px-3 py-0.5 text-xs font-bold border border-blue-100">
                Scheduled Commercial Flight
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {fromCity} to {toCity}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Operated by {airline} • Flight {flightNum}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm text-right">
            <span className="text-xs text-slate-400 font-bold block uppercase">Fare from</span>
            <span className="text-2xl font-black text-slate-900">₹{basePrice.toLocaleString()}</span>
            <span className="text-xs text-slate-500 block">/ passenger</span>
          </div>
        </div>

        {/* Gallery */}
        {images.length > 0 && (
          <div className="mb-8">
            <DetailGallery
              images={images}
              mainImage={images[0]}
              title={`${fromCity} to ${toCity}`}
              badge={airline}
            />
          </div>
        )}

        {/* 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Flight Summary Card */}
            <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4">Flight Summary</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Origin</span>
                  <strong className="text-slate-800 text-sm block mt-0.5">{fromCity}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Destination</span>
                  <strong className="text-slate-800 text-sm block mt-0.5">{toCity}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Carrier</span>
                  <strong className="text-slate-800 text-sm block mt-0.5">{airline}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Flight No</span>
                  <strong className="text-slate-800 text-sm block mt-0.5">{flightNum}</strong>
                </div>
              </div>
            </div>

            {/* Travel Date & Inclusions */}
            <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Flight Amenities & Inclusions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-base">🧳</span>
                  <div>
                    <strong className="text-slate-800 block">Baggage Allowance</strong>
                    <span className="text-slate-500">Cabin: 7 kg, Check-in: 15-30 kg</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-base">🍽️</span>
                  <div>
                    <strong className="text-slate-800 block">Complimentary Meal</strong>
                    <span className="text-slate-500">Selected: {mealPref}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-base">🔄</span>
                  <div>
                    <strong className="text-slate-800 block">Flexible Rescheduling</strong>
                    <span className="text-slate-500">Allowed up to 24 hrs before departure</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-base">🛡️</span>
                  <div>
                    <strong className="text-slate-800 block">Travel Insurance</strong>
                    <span className="text-slate-500">Complimentary coverage included</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Booking Box with Interactive Selectors */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 rounded-2xl bg-white p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">Fare Summary</h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-100">
                  Seats Available
                </span>
              </div>

              {/* Passenger Selector */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Passengers
                </label>
                <div className="flex items-center justify-between p-2 rounded-xl border border-slate-200 bg-slate-50/70">
                  <span className="text-xs font-semibold text-slate-600 pl-2">
                    {travelers} {travelers === 1 ? "Adult" : "Adults"}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={travelers <= 1}
                      onClick={() => setTravelers((prev) => Math.max(1, prev - 1))}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 transition-all shadow-xs"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-slate-800">
                      {travelers}
                    </span>
                    <button
                      type="button"
                      disabled={travelers >= 9}
                      onClick={() => setTravelers((prev) => Math.min(9, prev + 1))}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 transition-all shadow-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Cabin Class Selector */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Cabin Class
                </label>
                <div className="grid grid-cols-3 gap-1.5 text-xs">
                  {(["Economy", "Premium Economy", "Business"] as const).map((cls) => {
                    const isSelected = cabinClass === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setCabinClass(cls)}
                        className={`py-2 px-1 rounded-xl font-bold text-[11px] text-center border transition-all ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {cls === "Premium Economy" ? "Prem Econ" : cls}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Travel Date */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Departure Date
                </label>
                <input
                  type="date"
                  value={travelDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full text-xs font-medium rounded-xl border border-slate-200 p-2.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Meal Preference */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Meal Preference
                </label>
                <select
                  value={mealPref}
                  onChange={(e) => setMealPref(e.target.value)}
                  className="w-full text-xs font-medium rounded-xl border border-slate-200 p-2.5 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Vegetarian">Standard Vegetarian</option>
                  <option value="Jain Meal">Jain Meal (Strictly No Root Veg)</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                </select>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 text-xs pt-3 border-t border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    {t("label.fare", "Fare")} ({formatPrice(pricePerPax, currency)} × {travelers} pax)
                  </span>
                  <span className="font-bold text-slate-800">{formatPrice(totalPrice, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Taxes, Surcharges & Fees</span>
                  <span className="font-bold text-emerald-600">Included</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-sm">
                  <span className="font-bold text-slate-900">Total Price</span>
                  <span className="font-black text-blue-600">{formatPrice(totalPrice, currency)}</span>
                </div>
              </div>

              {/* Booking CTA Button */}
              <button
                type="button"
                disabled={isBooking}
                onClick={handleProceedBooking}
                className={`w-full py-3.5 rounded-xl text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 ${
                  isBooking
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 active:scale-98"
                }`}
              >
                {isBooking ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
                    <span>Booking Reservation...</span>
                  </>
                ) : (
                  <span>Proceed to Booking →</span>
                )}
              </button>

              {!user && (
                <p className="text-[11px] text-center text-slate-500">
                  Authentication required. You will be prompted to log in.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6">
            {/* Header with success checkmark */}
            <div className="text-center">
              <div className="mx-auto w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl shadow-inner mb-3">
                ✓
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Flight Booking Confirmed!
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Your flight reservation has been successfully booked and confirmed.
              </p>
            </div>

            {/* Reference Number Box */}
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-center space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                Booking Reference Number
              </span>
              <div className="flex items-center justify-center gap-2">
                <span className="text-xl sm:text-2xl font-mono font-black text-slate-900 tracking-wider">
                  {confirmedBooking.bookingReference}
                </span>
                <button
                  type="button"
                  onClick={() => copyRefToClipboard(confirmedBooking.bookingReference)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-xs font-bold text-blue-700 hover:bg-blue-100 transition shadow-xs"
                >
                  {copiedRef ? "Copied! ✓" : "Copy"}
                </button>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">
                  Status: Confirmed
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold">
                  Payment: Paid
                </span>
              </div>
            </div>

            {/* Flight Ticket Summary */}
            <div className="rounded-2xl border border-slate-200 p-4 space-y-3 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 font-bold">
                <span className="text-slate-800">
                  {airline} • Flight {flightNum}
                </span>
                <span className="text-blue-600">{cabinClass} Class</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block font-medium">Route</span>
                  <strong className="text-slate-900 text-sm block mt-0.5">
                    {fromCity} → {toCity}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Travel Date</span>
                  <strong className="text-slate-900 text-sm block mt-0.5">
                    {travelDate}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Passenger</span>
                  <strong className="text-slate-900 block mt-0.5">
                    {user?.name || "Valued Customer"} ({travelers} Pax)
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Meal Preference</span>
                  <strong className="text-slate-900 block mt-0.5">{mealPref}</strong>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-sm">
                <span className="font-bold text-slate-700">Total Amount Paid</span>
                <strong className="text-base font-black text-blue-600">
                  ₹{totalPrice.toLocaleString()}
                </strong>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/my-bookings"
                className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs text-center shadow-md transition"
              >
                View in My Bookings →
              </Link>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="py-3 px-5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition"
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
