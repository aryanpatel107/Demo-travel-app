"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { submitFlightEnquiry, createRealBooking } from "@/lib/moduleDataService";

export default function FlightsEnquiryPage() {
  const router = useRouter();
  const { branding, primaryColor, brandKey } = useAppConfig();
  const { user } = useAuth();
  const { formatPrice, currency } = useLocalization();

  const [tripType, setTripType] = useState<"roundTrip" | "oneWay">("roundTrip");
  const [origin, setOrigin] = useState("Ahmedabad (AMD)");
  const [destination, setDestination] = useState("Dubai (DXB)");
  const todayStr = new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0];
  const returnStr = new Date(Date.now() + 86400000 * 12).toISOString().split("T")[0];
  const [departDate, setDepartDate] = useState(todayStr);
  const [returnDate, setReturnDate] = useState(returnStr);
  const [travelers, setTravelers] = useState("2 Adults, Economy");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("Pure Veg / Jain meal preference");
  const [submitting, setSubmitting] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [savedBooking, setSavedBooking] = useState<any>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    if (user) {
      if (user.name && !name) setName(user.name);
      if (user.email && !email) setEmail(user.email);
    }
  }, [user]);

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

      // Match seeded SQL flight ID
      const flightItemId = origin.includes("BOM") || origin.toLowerCase().includes("mumbai")
        ? "flt-ek501-bom-dxb"
        : "flt-6e1401-amd-dxb";

      const realBooking = await createRealBooking({
        moduleType: "FLIGHT",
        itemId: flightItemId,
        itemTitle: `Flight Booking: ${origin} → ${destination}`,
        itemSubtitle: `${tripType === "roundTrip" ? "Round Trip" : "One Way"} • ${travelers}`,
        brandId: "gujjutours",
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
        clientEstimatedPrice: 18500 * pax,
        currency: currency || "INR",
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
    } catch (err: any) {
      setBookingError(err?.message || "Failed to submit flight booking to database.");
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
      <div className="mx-auto max-w-3xl px-4 sm:px-6 -mt-8 relative z-10">
        <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-xl border border-slate-200">
          {submittedLeadId ? (
            <div className="text-center py-12">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
                ✓
              </div>
              <h2 className="mt-4 text-2xl font-black text-slate-900">Flight Booking Confirmed!</h2>
              <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                Your flight request from <strong>{origin}</strong> to <strong>{destination}</strong> for {name} is confirmed and recorded in SQL Server.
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
                  <span>{formatPrice(savedBooking?.totalPrice || 18500)}</span>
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
                      Please log in to your Gujju Tours account to submit this flight booking.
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
                    placeholder="e.g. Mumbai (BOM) or Ahmedabad (AMD)"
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
                    placeholder="e.g. Dubai (DXB) or Bangkok (BKK)"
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
                    placeholder="e.g. Pure Veg Jain meal, extra baggage, wheelchair assistance"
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
                  ? "🔒 Sign In to Book with Gujju Tours"
                  : "Request Best Airfare Quotes"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

