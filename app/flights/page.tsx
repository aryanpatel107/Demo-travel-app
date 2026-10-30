"use client";

import { useState } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { submitFlightEnquiry } from "@/lib/moduleDataService";

export default function FlightsEnquiryPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();

  const [tripType, setTripType] = useState<"roundTrip" | "oneWay">("roundTrip");
  const [origin, setOrigin] = useState("Mumbai (BOM)");
  const [destination, setDestination] = useState("Dubai (DXB)");
  const [departDate, setDepartDate] = useState("2026-11-10");
  const [returnDate, setReturnDate] = useState("2026-11-17");
  const [travelers, setTravelers] = useState("2 Adults, Economy");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("Vegetarian Jain meal preferred on flight");
  const [submitting, setSubmitting] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await submitFlightEnquiry({
      BrandId: brandKey || "wanderly",
      PassengerName: name,
      Email: email,
      Phone: phone,
      Origin: origin,
      Destination: destination,
      DepartureDate: departDate,
      ReturnDate: tripType === "roundTrip" ? returnDate : undefined,
      Travelers: travelers,
      CabinClass: travelers.includes("Business") ? "Business" : "Economy",
      Notes: notes,
      Status: "New",
      CreatedAt: new Date().toISOString(),
    });
    setSubmitting(false);
    setSubmittedLeadId(result.id || "GT-AIR-" + Math.floor(100000 + Math.random() * 900000));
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
              <h2 className="mt-4 text-2xl font-black text-slate-900">Enquiry Received!</h2>
              <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                Your flight request from <strong>{origin}</strong> to <strong>{destination}</strong> for {name} has been routed to our airline desk.
              </p>
              <div className="mt-5 rounded-2xl bg-slate-50 p-4 max-w-sm mx-auto text-left text-xs border border-slate-100">
                <p><strong>Enquiry Reference:</strong> {submittedLeadId}</p>
                <p><strong>Contact:</strong> {phone || email}</p>
                <p className="mt-1 text-slate-400">Our ticketing specialist will call or WhatsApp you within 15 minutes with lowest available net fares.</p>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedLeadId(null)}
                className="mt-6 rounded-xl px-6 py-2.5 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Submit Another Flight Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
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
                {submitting ? "Submitting Flight Request..." : "Request Best Airfare Quotes"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

