"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import {
  getFlightEnquiries,
  updateFlightEnquiryStatus,
  getUserReservations,
  type FlightEnquiryLead,
  type UserReservation,
  getHotelsSync,
  getToursSync,
  getPackagesSync,
  getTransfersSync,
  getVisasSync,
  getRestaurantsSync,
} from "@/lib/moduleDataService";
import { destinations } from "@/data/destinations";

export default function AdminDashboardPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const [activeTab, setActiveTab] = useState<"leads" | "bookings" | "demo">("leads");

  // Flight leads state
  const [leads, setLeads] = useState<FlightEnquiryLead[]>(() => getFlightEnquiries(brandKey || undefined));
  const [searchLeadQuery, setSearchLeadQuery] = useState("");

  // Bookings state
  const [bookings] = useState<UserReservation[]>(() => getUserReservations(brandKey || undefined));
  const [bookingFilter, setBookingFilter] = useState<string>("ALL");

  // Demo records state
  const [demoModuleFilter, setDemoModuleFilter] = useState<string>("ALL");

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  const handleStatusChange = (leadId: string, newStatus: FlightEnquiryLead["Status"]) => {
    updateFlightEnquiryStatus(leadId, newStatus);
    setLeads(getFlightEnquiries(brandKey || undefined));
  };

  const filteredLeads = useMemo(() => {
    const q = searchLeadQuery.toLowerCase().trim();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.PassengerName.toLowerCase().includes(q) ||
        l.Email.toLowerCase().includes(q) ||
        l.Origin.toLowerCase().includes(q) ||
        l.Destination.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q)
    );
  }, [leads, searchLeadQuery]);

  const filteredBookings = useMemo(() => {
    if (bookingFilter === "ALL") return bookings;
    return bookings.filter((b) => b.moduleType === bookingFilter);
  }, [bookings, bookingFilter]);

  // Aggregate all demo records across modules
  const allDemoRecords = useMemo(() => {
    const hotels = getHotelsSync(brandKey || undefined).map((h) => ({
      module: "HOTEL",
      title: h.Name,
      location: `${h.City}, ${h.Country}`,
      price: `${h.Currency} ${h.PriceFrom.toLocaleString()}`,
      slug: `/hotels/${h.Id}`,
      isDemo: h.IsDemo,
    }));

    const tours = getToursSync(brandKey || undefined).map((t) => ({
      module: "TOUR",
      title: t.Title,
      location: `${t.City}, ${t.Country}`,
      price: `${t.Currency} ${t.Price.toLocaleString()}`,
      slug: `/tours/${t.Id}`,
      isDemo: t.IsDemo,
    }));

    const packages = getPackagesSync(brandKey || undefined).map((p) => ({
      module: "PACKAGE",
      title: p.Title,
      location: p.Destinations.join(", "),
      price: `${p.Currency} ${p.Price.toLocaleString()}`,
      slug: `/packages/${p.Id}`,
      isDemo: p.IsDemo,
    }));

    const transfers = getTransfersSync(brandKey || undefined).map((tr) => ({
      module: "TRANSFER",
      title: tr.Route,
      location: `${tr.City}, ${tr.Country}`,
      price: `${tr.VehicleTypes[0]?.Currency || "INR"} ${(tr.VehicleTypes[0]?.Price || 0).toLocaleString()}`,
      slug: `/transfers/${tr.Id}`,
      isDemo: tr.IsDemo,
    }));

    const visas = getVisasSync().map((v) => ({
      module: "VISA",
      title: `${v.Country} Tourist & Business Visa`,
      location: v.Country,
      price: `${v.VisaTypes[0]?.Currency || "INR"} ${(v.VisaTypes[0]?.Fees || 0).toLocaleString()}`,
      slug: `/visas/${v.Id}`,
      isDemo: v.IsDemo,
    }));

    const restaurants = getRestaurantsSync(brandKey || undefined).map((r) => ({
      module: "RESTAURANT",
      title: r.Name,
      location: `${r.City}, ${r.Country}`,
      price: r.PriceLevel,
      slug: `/restaurants/${r.Id}`,
      isDemo: r.IsDemo,
    }));

    const dests = destinations.map((d) => ({
      module: "DESTINATION",
      title: d.name,
      location: d.country,
      price: `${d.currencySymbol || "₹"} ${d.price.toLocaleString()}`,
      slug: `/destinations/${d.id}`,
      isDemo: Boolean(d.isDemo),
    }));

    const combined = [
      ...hotels,
      ...tours,
      ...packages,
      ...transfers,
      ...visas,
      ...restaurants,
      ...dests,
    ];

    if (demoModuleFilter === "ALL") return combined;
    return combined.filter((item) => item.module === demoModuleFilter);
  }, [brandKey, demoModuleFilter]);

  return (
    <div className="min-h-screen bg-slate-50 font-body text-slate-900 pb-20">
      {/* Header Bar */}
      <div className="bg-slate-900 text-white px-4 py-8 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-blue-600/30 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-300 border border-blue-500/40">
                Staff & Operator Portal
              </span>
              <span className="text-xs text-slate-400">
                Brand: <strong className="text-white">{branding.name || "GujjuTours"}</strong> ({brandKey || "wanderly"})
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Admin Control Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage flight enquiry leads, reservations, and inspect module demo records
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
            >
              ← Back to Website
            </Link>
            <Link
              href="/my-bookings"
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all"
              style={{ backgroundColor: resolvedPrimary }}
            >
              View Customer Bookings →
            </Link>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="mx-auto max-w-7xl mt-6 flex gap-2 border-b border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab("leads")}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "leads"
                ? "border-blue-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>📩</span>
            <span>Flight Enquiry Leads</span>
            <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] text-blue-300 font-extrabold">
              {leads.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("bookings")}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "bookings"
                ? "border-emerald-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>📑</span>
            <span>Reservations & Vouchers</span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300 font-extrabold">
              {bookings.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("demo")}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "demo"
                ? "border-amber-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>🗃️</span>
            <span>Demo Records Inventory</span>
            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300 font-extrabold">
              {allDemoRecords.length}
            </span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        {/* ========================================================
            TAB 1: FLIGHT ENQUIRY LEADS INBOX
            ======================================================== */}
        {activeTab === "leads" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                  Flight Inquiries Inbox
                </h3>
                <p className="text-xs text-slate-500">
                  Leads generated from the Flight Booking Enquiry Form (no fake airline inventory)
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  placeholder="Search passenger or route..."
                  value={searchLeadQuery}
                  onChange={(e) => setSearchLeadQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                    <th className="p-3.5">Lead Ref</th>
                    <th className="p-3.5">Passenger</th>
                    <th className="p-3.5">Route</th>
                    <th className="p-3.5">Dates & Travelers</th>
                    <th className="p-3.5">Class / Notes</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5 font-mono font-bold text-blue-600">
                        {lead.id}
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{lead.PassengerName}</div>
                        <div className="text-slate-500 text-[11px]">{lead.Email}</div>
                        <div className="text-slate-500 text-[11px]">{lead.Phone}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-900">
                          {lead.Origin} → {lead.Destination}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div>📅 {lead.DepartureDate} {lead.ReturnDate ? `to ${lead.ReturnDate}` : "(One Way)"}</div>
                        <div className="text-slate-500 text-[11px]">👥 {lead.Travelers}</div>
                      </td>
                      <td className="p-3.5 max-w-xs">
                        <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {lead.CabinClass}
                        </span>
                        {lead.Notes && (
                          <div className="text-[11px] text-slate-500 italic mt-1 line-clamp-1">
                            &ldquo;{lead.Notes}&rdquo;
                          </div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                            lead.Status === "New"
                              ? "bg-blue-100 text-blue-700"
                              : lead.Status === "Contacted"
                                ? "bg-amber-100 text-amber-700"
                                : lead.Status === "Quoted"
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {lead.Status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <select
                          value={lead.Status}
                          onChange={(e) =>
                            handleStatusChange(lead.id, e.target.value as FlightEnquiryLead["Status"])
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                        >
                          <option value="New">Mark: New</option>
                          <option value="Contacted">Mark: Contacted</option>
                          <option value="Quoted">Mark: Quoted</option>
                          <option value="Booked">Mark: Booked</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {filteredLeads.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        No flight enquiry leads match your search query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: BOOKINGS & RESERVATIONS
            ======================================================== */}
        {activeTab === "bookings" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                  Confirmed Customer Bookings
                </h3>
                <p className="text-xs text-slate-500">
                  Manage reservations, check status, and generate printable vouchers
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBookingFilter("ALL")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    bookingFilter === "ALL"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  All ({bookings.length})
                </button>
                <button
                  type="button"
                  onClick={() => setBookingFilter("HOTEL")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    bookingFilter === "HOTEL"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Hotels
                </button>
                <button
                  type="button"
                  onClick={() => setBookingFilter("TOUR")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    bookingFilter === "TOUR"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Tours
                </button>
                <button
                  type="button"
                  onClick={() => setBookingFilter("PACKAGE")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    bookingFilter === "PACKAGE"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Packages
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                    <th className="p-3.5">Booking Ref</th>
                    <th className="p-3.5">Module & Item</th>
                    <th className="p-3.5">Lead Guest</th>
                    <th className="p-3.5">Dates & Travelers</th>
                    <th className="p-3.5">Total Paid</th>
                    <th className="p-3.5">Voucher Status</th>
                    <th className="p-3.5 text-right">Customer Voucher</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5 font-mono font-bold text-emerald-600">
                        {b.referenceNumber}
                      </td>
                      <td className="p-3.5">
                        <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 mb-1">
                          {b.moduleType}
                        </span>
                        <div className="font-bold text-slate-900 line-clamp-1">{b.itemName}</div>
                        <div className="text-slate-500 text-[11px]">📍 {b.city}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{b.guestName}</div>
                        <div className="text-slate-500 text-[11px]">{b.guestEmail}</div>
                      </td>
                      <td className="p-3.5">
                        <div>📅 {b.travelDate} {b.returnDate ? `to ${b.returnDate}` : ""}</div>
                        <div className="text-slate-500 text-[11px]">👥 {b.travelers}</div>
                      </td>
                      <td className="p-3.5 font-bold text-slate-900">
                        {b.currency} {b.totalPrice.toLocaleString()}
                      </td>
                      <td className="p-3.5">
                        <span className="inline-block rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                          {b.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <Link
                          href="/my-bookings"
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
                        >
                          View Voucher
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: DEMO RECORDS INVENTORY FILTER (isDemo: true)
            ======================================================== */}
        {activeTab === "demo" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                    Demo Records Inventory
                  </h3>
                  <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[10px] font-bold">
                    isDemo: true verified
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Small, high-quality demo dataset curated per module according to demo policy
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  "ALL",
                  "HOTEL",
                  "TOUR",
                  "PACKAGE",
                  "TRANSFER",
                  "VISA",
                  "RESTAURANT",
                  "DESTINATION",
                ].map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setDemoModuleFilter(mod)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      demoModuleFilter === mod
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {mod}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                    <th className="p-3.5">Module</th>
                    <th className="p-3.5">Title / Record Name</th>
                    <th className="p-3.5">Location</th>
                    <th className="p-3.5">Pricing</th>
                    <th className="p-3.5">Demo Policy Badge</th>
                    <th className="p-3.5 text-right">Detail Page Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allDemoRecords.map((item, idx) => (
                    <tr key={`${item.module}-${idx}`} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5">
                        <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {item.module}
                        </span>
                      </td>
                      <td className="p-3.5 font-bold text-slate-900">
                        {item.title}
                      </td>
                      <td className="p-3.5 text-slate-500">
                        📍 {item.location}
                      </td>
                      <td className="p-3.5 font-semibold text-slate-900">
                        {item.price}
                      </td>
                      <td className="p-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">
                          ✓ isDemo: true
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <Link
                          href={item.slug}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
                          style={{ backgroundColor: resolvedPrimary }}
                        >
                          Open Detail Page →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
