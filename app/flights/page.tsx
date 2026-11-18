"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getFlightOffers, createRealBooking } from "@/lib/moduleDataService";
import ModuleHomePage from "@/components/home/ModuleHomePage";

interface SavedFlightBooking {
  voucherNumber?: string;
  bookingStatus?: string;
  totalPrice?: number;
  [key: string]: unknown;
}

interface FlightOfferItem {
  Id?: string;
  Airline?: string;
  FlightNumber?: string;
  OriginCity?: string;
  DestinationCity?: string;
  Stops?: string;
  Duration?: string;
  CabinClass?: string;
  Price?: number;
  Currency?: string;
  BaggageAllowance?: string;
  MealIncluded?: boolean;
}

function FlightsEnquiryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { branding, primaryColor, brandKey } = useAppConfig();
  const { user } = useAuth();
  const { formatPrice, currency } = useLocalization();
  const isTechnoheaven = brandKey === "mytravel";

  const [tripType, setTripType] = useState<"roundTrip" | "oneWay">("roundTrip");
  const [origin, setOrigin] = useState(
    isTechnoheaven ? "Dubai (DXB)" : "Ahmedabad (AMD)"
  );
  const [destination, setDestination] = useState(
    isTechnoheaven ? "Edinburgh (EDI)" : "Dubai (DXB)"
  );
  const [departDate, setDepartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().split("T")[0];
  });
  const [returnDate, setReturnDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 12);
    return d.toISOString().split("T")[0];
  });
  const [travelers, setTravelers] = useState("2 Adults, Economy");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState(
    isTechnoheaven
      ? "Window seat preference, standard checked baggage"
      : "Pure Veg / Jain meal preference"
  );
  const [flightOffers, setFlightOffers] = useState<FlightOfferItem[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<FlightOfferItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [savedBooking, setSavedBooking] = useState<SavedFlightBooking | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!searchParams) return;
    const dest = searchParams.get("destination") || searchParams.get("to") || searchParams.get("search") || "";
    const orig = searchParams.get("origin") || searchParams.get("from") || "";
    const dep = searchParams.get("checkIn") || searchParams.get("depart") || "";
    const ret = searchParams.get("checkOut") || searchParams.get("return") || "";
    const guestParam = searchParams.get("guests") || searchParams.get("pax") || "";
    if (orig.trim()) setOrigin(orig.trim());
    if (dest.trim()) setDestination(dest.trim());
    if (dep) setDepartDate(dep);
    if (ret) setReturnDate(ret);
    if (guestParam.trim() && guestParam.includes("1")) {
      setTravelers("1 Adult, Economy");
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    if (isTechnoheaven) {
      setOrigin((prev) => (prev === "Ahmedabad (AMD)" ? "Dubai (DXB)" : prev));
      setNotes((prev) =>
        prev === "Pure Veg / Jain meal preference"
          ? "Window seat preference, standard checked baggage"
          : prev
      );
    }
    getFlightOffers(brandKey || "wanderly")
      .then((offers) => {
        if (active && Array.isArray(offers)) {
          setFlightOffers(offers);
        }
      })
      .catch(() => {
        // Keep enquiry form usable even if offer feed fails
      });
    return () => {
      active = false;
    };
  }, [brandKey, isTechnoheaven]);

  const displayedOffers = useMemo(() => {
    if (!flightOffers.length) return [];
    const destQuery = destination.trim().toLowerCase();
    if (!destQuery) return flightOffers;
    const matched = flightOffers.filter(
      (f) =>
        (f.DestinationCity || "").toLowerCase().includes(destQuery) ||
        (f.OriginCity || "").toLowerCase().includes(destQuery) ||
        (f.Airline || "").toLowerCase().includes(destQuery)
    );
    return matched.length > 0 ? matched : flightOffers;
  }, [flightOffers, destination]);

  function handleSelectOffer(offer: FlightOfferItem) {
    setSelectedOffer(offer);
    if (offer.OriginCity) setOrigin(offer.OriginCity);
    if (offer.DestinationCity) setDestination(offer.DestinationCity);
    if ((offer.CabinClass || "").toLowerCase().includes("business")) {
      setTravelers("2 Adults, Business Class");
    }
  }

  useEffect(() => {
    if (user) {
      if (user.name && !name) setName(user.name);
      if (user.email && !email) setEmail(user.email);
    }
  }, [user, name, email]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Landing page renders ModuleHomePage if no active filters & no search params
  const hasActiveFilters = Boolean(
    searchParams?.get("origin") ||
    searchParams?.get("from") ||
    searchParams?.get("destination") ||
    searchParams?.get("to") ||
    searchParams?.get("search") ||
    searchParams?.get("checkIn") ||
    searchParams?.get("depart")
  );

  if (!hasActiveFilters && (!searchParams || searchParams.toString().length === 0)) {
    return <ModuleHomePage module="FLIGHT" resolvedPrimary={resolvedPrimary} />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }
    if (!name.trim() || !phone.trim()) {
      setBookingError("Please provide Lead Passenger Name and Contact Mobile Number.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setBookingError("Please provide a valid Email Address for your flight ticket voucher.");
      return;
    }
    setSubmitting(true);
    setBookingError(null);
    try {
      const pax = travelers.includes("1 Adult") ? 1 : travelers.includes("Family") ? 4 : travelers.includes("Group") ? 6 : 2;
      const flightClass = travelers.includes("Business") ? "Business Class" : "Economy Class";

      // Match selected fare or seeded flight ID
      const defaultFlightItemId =
        origin.includes("BOM") || origin.toLowerCase().includes("mumbai")
          ? "flt-ek501-bom-dxb"
          : "flt-6e1401-amd-dxb";
      const flightItemId = isTechnoheaven
        ? selectedOffer?.Id || "th-flt-dxb-edi"
        : defaultFlightItemId;
      const unitFare = isTechnoheaven
        ? Number(selectedOffer?.Price || 540)
        : 18500;

      const realBooking = await createRealBooking({
        moduleType: "FLIGHT",
        itemId: flightItemId,
        itemTitle: `Flight Booking: ${origin} → ${destination}`,
        itemSubtitle: `${tripType === "roundTrip" ? "Round Trip" : "One Way"} • ${travelers}${
          selectedOffer?.Airline ? ` • ${selectedOffer.Airline}` : ""
        }`,
        brandId: isTechnoheaven ? "mytravel" : "gujjutours",
        userId: user?.id,
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        specialRequests: notes,
        startDate: departDate,
        endDate: tripType === "roundTrip" ? returnDate : undefined,
        optionName: `${flightClass} (${origin} to ${destination})`,
        guestsCount: pax,
        adultsCount: pax,
        childrenCount: 0,
        infantsCount: 0,
        clientEstimatedPrice: unitFare * pax,
        currency: currency || (isTechnoheaven ? "USD" : "INR"),
        bookingDetailsJson: JSON.stringify({
          origin,
          destination,
          tripType,
          flightClass,
          travelers,
          pax,
          departDate,
          returnDate: tripType === "roundTrip" ? returnDate : undefined,
          notes,
        }),
      });

      setSavedBooking(realBooking);
      setSubmittedLeadId(realBooking.bookingReference);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setBookingError(msg || "Failed to submit flight booking to database.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Banner */}
      <div className="relative bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <nav className="text-xs text-slate-400 mb-3 flex items-center justify-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white font-medium">Flight Booking Enquiry</span>
          </nav>
          <span className="rounded-full bg-blue-600/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-300 border border-blue-500/40">
            ✈️ Direct Airline Net Fares & Group Desk
          </span>
          <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight">
            Book Flight Tickets with Guaranteed Best Fares
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Get instant competitive airline quotes with extra baggage allowance, flexible date changes, and special meal selections.
          </p>
        </div>
      </div>

      {/* Main Enquiry Form Container */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6 -mt-8 relative z-10 space-y-6">
        {displayedOffers.length > 0 && (
          <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-xl border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Available Technoheaven Partner Fares
                </h2>
                <p className="text-xs text-slate-500">
                  Select a global fare below to auto-fill your itinerary request
                </p>
              </div>
              <span className="rounded-full bg-cyan-50 px-3 py-1 text-[11px] font-bold text-cyan-700">
                {displayedOffers.length} Live Routes
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {displayedOffers.map((offer, idx) => {
                const isSelected = selectedOffer?.Id === offer.Id;
                return (
                  <div
                    key={offer.Id || idx}
                    className={`rounded-2xl border p-4 transition-all ${
                      isSelected
                        ? "border-cyan-500 bg-cyan-50/50 ring-2 ring-cyan-500/20"
                        : "border-slate-200 bg-slate-50/60 hover:border-cyan-300"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>{offer.Airline}</span>
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] border border-slate-200">
                        {offer.FlightNumber}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-extrabold text-slate-900">
                      {offer.OriginCity} → {offer.DestinationCity}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {offer.Stops || "Direct"} • {offer.Duration} • {offer.CabinClass || "Economy"}
                    </p>
                    {offer.BaggageAllowance && (
                      <p className="mt-1 text-[11px] text-emerald-700 font-medium">
                        🧳 {offer.BaggageAllowance}
                      </p>
                    )}
                    <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between">
                      <span className="text-base font-black text-slate-900">
                        {formatPrice(offer.Price || 540)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectOffer(offer)}
                        className="rounded-xl px-3 py-1.5 text-xs font-bold text-white transition-transform hover:scale-105"
                        style={{ backgroundColor: resolvedPrimary }}
                      >
                        {isSelected ? "Selected ✓" : "Select Fare →"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-xl border border-slate-200">
          {submittedLeadId ? (
            <div className="text-center py-12">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
                ✓
              </div>
              <h2 className="mt-4 text-2xl font-black text-slate-900">Flight Booking Confirmed!</h2>
              <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                Your flight request from <strong>{origin}</strong> to <strong>{destination}</strong> for {name} is {isTechnoheaven ? "confirmed." : "confirmed and recorded in SQL Server."}
              </p>
              <div className="mt-5 rounded-2xl bg-slate-50 p-4 max-w-sm mx-auto text-left text-xs border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Booking Reference:</span>
                  <span className="font-mono font-bold text-blue-600">{submittedLeadId}</span>
                </div>
                {savedBooking?.voucherNumber && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Voucher / Ticket No:</span>
                    <span className="font-mono font-bold text-emerald-600">{savedBooking.voucherNumber}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{savedBooking?.bookingStatus || "Confirmed"}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold">
                  <span>Estimated Total:</span>
                  <span>
                    {formatPrice(
                      savedBooking?.totalPrice ||
                        (isTechnoheaven ? Number(selectedOffer?.Price || 540) : 18500)
                    )}
                  </span>
                </div>
              </div>
              <div className="mt-6 flex justify-center gap-3">
                <Link
                  href="/my-bookings"
                  className="rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-sm inline-flex items-center justify-center"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  View in My Bookings
                </Link>
                <button
                  type="button"
                  onClick={() => setSubmittedLeadId(null)}
                  className="rounded-xl bg-slate-100 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {!user && (
                <div className="rounded-xl bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
                  <span className="text-base leading-none">🔒</span>
                  <div>
                    <p className="font-bold">Login Required</p>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Please log in to your {isTechnoheaven ? "Technoheaven" : "Gujju Tours"} account to submit this flight booking.
                    </p>
                  </div>
                </div>
              )}

              {bookingError && (
                <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                  ⚠️ {bookingError}
                </div>
              )}
              {/* Trip Type Tabs */}
              <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={() => setTripType("roundTrip")}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all ${
                    tripType === "roundTrip" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  Round Trip
                </button>
                <button
                  type="button"
                  onClick={() => setTripType("oneWay")}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all ${
                    tripType === "oneWay" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  One Way
                </button>
              </div>

              {/* Origin / Destination Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    🛫 Departure City / Airport
                  </label>
                  <input
                    type="text"
                    required
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder={
                      isTechnoheaven
                        ? "e.g. Dubai (DXB) or London (LHR)"
                        : "e.g. Mumbai (BOM) or Ahmedabad (AMD)"
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    🛬 Arrival City / Airport
                  </label>
                  <input
                    type="text"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder={
                      isTechnoheaven
                        ? "e.g. Edinburgh (EDI) or Cairo (CAI)"
                        : "e.g. Dubai (DXB) or Bangkok (BKK)"
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Dates & Travelers Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    📅 Departure Date
                  </label>
                  <input
                    type="date"
                    required
                    value={departDate}
                    onChange={(e) => setDepartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none"
                  />
                </div>

                {tripType === "roundTrip" && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      📅 Return Date
                    </label>
                    <input
                      type="date"
                      required
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    👥 Passengers & Class
                  </label>
                  <select
                    value={travelers}
                    onChange={(e) => setTravelers(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none"
                  >
                    <option value="1 Adult, Economy">1 Adult, Economy</option>
                    <option value="2 Adults, Economy">2 Adults, Economy</option>
                    <option value="Family (2 Adults, 2 Kids), Economy">Family (2 Adults, 2 Kids)</option>
                    <option value="2 Adults, Business Class">2 Adults, Business Class</option>
                    <option value="Group (6+ Pax), Economy">Group Booking (6+ Pax)</option>
                  </select>
                </div>
              </div>

              {/* Contact Information */}
              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Passenger Contact Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Contact Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aryan Patel"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="booking@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      WhatsApp Mobile No.
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 9875095616"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Special Flight Requests & Meal Preferences
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isTechnoheaven
                        ? "e.g. Window seat, wheelchair assistance, dietary meal"
                        : "e.g. Pure Veg Jain meal, extra baggage, wheelchair assistance"
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-50"
                style={{ backgroundColor: resolvedPrimary }}
              >
                {submitting
                  ? "Submitting Flight Request..."
                  : !user
                  ? `🔒 Sign In to Book with ${isTechnoheaven ? "Technoheaven" : "Gujju Tours"}`
                  : "Request Best Airfare Quotes"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function FlightsEnquiryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="animate-spin h-8 w-8 rounded-full border-b-2 border-blue-500"></div>
        </div>
      }
    >
      <FlightsEnquiryContent />
    </Suspense>
  );
}

