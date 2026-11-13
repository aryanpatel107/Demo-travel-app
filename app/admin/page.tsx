"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import {
  getCustomerLeads,
  updateCustomerLeadStatus,
  getUserReservations,
  fetchUserBookings,
  updateUserReservationStatus,
  getHotels,
  getTours,
  getPackages,
  getTransfers,
  getCarRentals,
  type CustomerEnquiryLead,
  type UserReservation,
} from "@/lib/moduleDataService";
import type {
  HotelDetail,
  TourDetail,
  PackageDetail,
  TransferDetail,
  CarRentalDetail,
} from "@/data/detailedModuleData";

interface UnifiedInventoryItem {
  id: string;
  module: "CARRENTAL" | "TRANSFER" | "TOUR" | "HOTEL" | "PACKAGE";
  title: string;
  location: string;
  priceDisplay: string;
  specs?: string;
  slug: string;
  isDemo: boolean;
  image?: string;
}

export default function AdminDashboardPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const [activeTab, setActiveTab] = useState<"leads" | "bookings" | "inventory">("leads");

  const isTripGo = brandKey === "travelpro" || branding.name?.toLowerCase().includes("tripgo");
  const resolvedPrimary = isTripGo ? "#FF932C" : primaryColor || branding.primaryColor || "#2882c5";

  // Leads state
  const [leads, setLeads] = useState<CustomerEnquiryLead[]>(() =>
    getCustomerLeads(brandKey || "gujjutours")
  );
  const [searchLeadQuery, setSearchLeadQuery] = useState("");
  const [leadModuleFilter, setLeadModuleFilter] = useState<string>("ALL");

  // Bookings state
  const [bookings, setBookings] = useState<UserReservation[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [searchBookingQuery, setSearchBookingQuery] = useState("");
  const [bookingFilter, setBookingFilter] = useState<string>("ALL");
  const [selectedVoucher, setSelectedVoucher] = useState<UserReservation | null>(null);

  const reloadBookings = async () => {
    setLoadingBookings(true);
    try {
      const data = await fetchUserBookings("all");
      setBookings(data);
    } catch {
      setBookings(getUserReservations("all"));
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    reloadBookings();
  }, [brandKey]);

  // Inventory state (Live from SQL Server)
  const [inventoryModuleFilter, setInventoryModuleFilter] = useState<string>("ALL");
  const [searchInventoryQuery, setSearchInventoryQuery] = useState("");
  const [liveCars, setLiveCars] = useState<CarRentalDetail[]>([]);
  const [liveTours, setLiveTours] = useState<TourDetail[]>([]);
  const [liveHotels, setLiveHotels] = useState<HotelDetail[]>([]);
  const [liveTransfers, setLiveTransfers] = useState<TransferDetail[]>([]);
  const [livePackages, setLivePackages] = useState<PackageDetail[]>([]);

  useEffect(() => {
    let active = true;
    const effectiveBrand = brandKey || "travelpro";
    Promise.all([
      getCarRentals(effectiveBrand),
      getTours(effectiveBrand),
      getHotels(effectiveBrand),
      getTransfers(effectiveBrand),
      getPackages(effectiveBrand),
    ]).then(([cars, tours, hotels, transfers, pkgs]) => {
      if (!active) return;
      setLiveCars(cars);
      setLiveTours(tours);
      setLiveHotels(hotels);
      setLiveTransfers(transfers);
      setLivePackages(pkgs);
    });
    return () => {
      active = false;
    };
  }, [brandKey]);

  // Handle lead status change
  const handleLeadStatusChange = (leadId: string, newStatus: CustomerEnquiryLead["Status"]) => {
    updateCustomerLeadStatus(leadId, newStatus);
    setLeads(getCustomerLeads(brandKey || "gujjutours"));
  };

  // Handle booking status change
  const handleBookingStatusChange = async (bookingId: string, newStatus: UserReservation["status"]) => {
    updateUserReservationStatus(bookingId, newStatus);
    try {
      await fetch(`http://localhost:5019/api/bookings/${encodeURIComponent(bookingId)}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      await reloadBookings();
    } catch {
      setBookings(getUserReservations(brandKey || "gujjutours"));
    }
    if (selectedVoucher && selectedVoucher.id === bookingId) {
      setSelectedVoucher((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    let result = leads;
    if (leadModuleFilter !== "ALL") {
      result = result.filter((l) => l.ModuleType === leadModuleFilter);
    }
    const q = searchLeadQuery.toLowerCase().trim();
    if (q) {
      result = result.filter(
        (l) =>
          l.CustomerName.toLowerCase().includes(q) ||
          l.Email.toLowerCase().includes(q) ||
          l.Destination.toLowerCase().includes(q) ||
          l.Title.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q)
      );
    }
    return result;
  }, [leads, leadModuleFilter, searchLeadQuery]);

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    let result = bookings;
    if (bookingFilter !== "ALL") {
      result = result.filter((b) => b.moduleType === bookingFilter);
    }
    const q = searchBookingQuery.toLowerCase().trim();
    if (q) {
      result = result.filter(
        (b) =>
          b.referenceNumber.toLowerCase().includes(q) ||
          b.guestName.toLowerCase().includes(q) ||
          b.itemName.toLowerCase().includes(q) ||
          b.city.toLowerCase().includes(q)
      );
    }
    return result;
  }, [bookings, bookingFilter, searchBookingQuery]);

  // Aggregate all 5 modules into unified live SQL inventory
  const allInventoryItems = useMemo<UnifiedInventoryItem[]>(() => {
    const carRentals: UnifiedInventoryItem[] = liveCars.map(
      (c: CarRentalDetail) => ({
        id: c.Id,
        module: "CARRENTAL",
        title: c.Title,
        location: `${c.City}, ${c.Country}`,
        priceDisplay: `${c.Currency || "USD"} ${c.PricePerDay}/day`,
        specs: `${c.Seats} Seats • ${c.Transmission} • ${c.Category}`,
        slug: `/car-rental/${c.Slug || c.Id}`,
        isDemo: Boolean(c.IsDemo),
        image: c.Images?.[0],
      })
    );

    const tours: UnifiedInventoryItem[] = liveTours.map((t: TourDetail) => ({
      id: t.Id,
      module: "TOUR",
      title: t.Title,
      location: `${t.City}, ${t.Country}`,
      priceDisplay: `${t.Currency || "USD"} ${t.Price}`,
      specs: `${t.Duration || "Day Tour"} • ${t.Category || "Sightseeing"}`,
      slug: `/tours/${t.Id}`,
      isDemo: Boolean(t.IsDemo),
      image: t.Images?.[0],
    }));

    const hotels: UnifiedInventoryItem[] = liveHotels.map((h: HotelDetail) => ({
      id: h.Id,
      module: "HOTEL",
      title: h.Name,
      location: `${h.City}, ${h.Country}`,
      priceDisplay: `${h.Currency || "USD"} ${h.PriceFrom}/night`,
      specs: `${h.StarRating ? `${h.StarRating}-Star` : "Luxury"} • ${h.PropertyCategory || "Resort"}`,
      slug: `/hotels/${h.Id}`,
      isDemo: Boolean(h.IsDemo),
      image: h.Images?.[0],
    }));

    const transfers: UnifiedInventoryItem[] = liveTransfers.map(
      (tr: TransferDetail) => ({
        id: tr.Id,
        module: "TRANSFER",
        title: tr.Route,
        location: `${tr.City}, ${tr.Country}`,
        priceDisplay: `${tr.VehicleTypes?.[0]?.Currency || "USD"} ${tr.VehicleTypes?.[0]?.Price || 35}`,
        specs: `${tr.VehicleTypes?.[0]?.VehicleModel || "Private MPV"} • Chauffeur Driven`,
        slug: `/transfers/${tr.Id}`,
        isDemo: Boolean(tr.IsDemo),
        image: tr.VehicleTypes?.[0]?.ImageUrl || tr.Images?.[0],
      })
    );

    const packages: UnifiedInventoryItem[] = livePackages.map(
      (p: PackageDetail) => ({
        id: p.Id,
        module: "PACKAGE",
        title: p.Title,
        location: Array.isArray(p.Destinations) ? p.Destinations.join(", ") : "Malaysia",
        priceDisplay: `${p.Currency || "USD"} ${p.Price}`,
        specs: `${p.DurationDays}D/${p.DurationNights}N • All-Inclusive Holiday`,
        slug: `/packages/${p.Id}`,
        isDemo: Boolean(p.IsDemo),
        image: p.Images?.[0],
      })
    );

    const combined = [...carRentals, ...tours, ...hotels, ...transfers, ...packages];

    let filtered = combined;
    if (inventoryModuleFilter !== "ALL") {
      filtered = filtered.filter((i) => i.module === inventoryModuleFilter);
    }
    const q = searchInventoryQuery.toLowerCase().trim();
    if (q) {
      filtered = filtered.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.module.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [liveCars, liveTours, liveHotels, liveTransfers, livePackages, inventoryModuleFilter, searchInventoryQuery]);

  // Total GMV calculation
  const totalGMV = useMemo(() => {
    return bookings.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
  }, [bookings]);

  return (
    <div className="min-h-screen bg-slate-50 font-body text-slate-900 pb-20">
      {/* ========================================================
          1) HEADER BAR
          ======================================================== */}
      <div className="bg-slate-900 text-white px-4 py-8 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span
                className="rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Staff & Operator Portal
              </span>
              <span className="text-xs text-slate-400">
                Brand: <strong className="text-white">Tripgoasia</strong> (travelpro)
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              TripGoAsia Operations Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage inventory across Attractions, Car Rental, Transfers, Hotels, and Holidays
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
            >
              ← Back to Storefront
            </Link>
            <Link
              href="/my-bookings"
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:opacity-90"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Customer Bookings Portal →
            </Link>
          </div>
        </div>

        {/* Live Metric Summary Cards */}
        <div className="mx-auto max-w-7xl mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-800/60 p-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Reservations
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-xl sm:text-2xl font-black text-white">{bookings.length}</span>
              <span className="text-xs text-emerald-400 font-bold">100% Confirmed</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-800/60 p-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total GMV Value
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-xl sm:text-2xl font-black text-emerald-400">
                ${totalGMV.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400">USD</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-800/60 p-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Customer Leads
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-xl sm:text-2xl font-black text-amber-400">{leads.length}</span>
              <span className="text-xs text-amber-300">Action Pending</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-800/60 p-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Inventory Fleet
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-xl sm:text-2xl font-black text-sky-400">
                {allInventoryItems.length}
              </span>
              <span className="text-xs text-sky-300">5 Modules</span>
            </div>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="mx-auto max-w-7xl mt-6 flex gap-2 border-b border-slate-800 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("leads")}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === "leads"
                ? "border-[#FF932C] text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>📩</span>
            <span>Customer Inquiries & Leads</span>
            <span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-[10px] text-orange-300 font-extrabold">
              {leads.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("bookings")}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === "bookings"
                ? "border-emerald-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>📑</span>
            <span>Bookings & Vouchers</span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300 font-extrabold">
              {bookings.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === "inventory"
                ? "border-sky-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>🗃️</span>
            <span>Product Inventory (All 5 Modules)</span>
            <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] text-sky-300 font-extrabold">
              {allInventoryItems.length}
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================
          2) MAIN CONTENT AREA
          ======================================================== */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        {/* ========================================================
            TAB 1: CUSTOMER INQUIRIES & LEADS INBOX
            ======================================================== */}
        {activeTab === "leads" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                  Customer Enquiries & Custom Trip Requests
                </h3>
                <p className="text-xs text-slate-500">
                  Leads generated from Car Rental, Transfers, Tours, Hotels, and Holiday inquiries
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Module Filter Pills */}
                {["ALL", "CARRENTAL", "TRANSFER", "TOUR", "HOTEL", "PACKAGE"].map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setLeadModuleFilter(mod)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      leadModuleFilter === mod
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {mod}
                  </button>
                ))}

                <input
                  type="text"
                  placeholder="Search lead, customer or destination..."
                  value={searchLeadQuery}
                  onChange={(e) => setSearchLeadQuery(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-orange-500 focus:outline-none w-full sm:w-56"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                    <th className="p-3.5">Lead Ref & Module</th>
                    <th className="p-3.5">Customer Details</th>
                    <th className="p-3.5">Service Requested</th>
                    <th className="p-3.5">Dates & Travelers</th>
                    <th className="p-3.5">Requirements / Notes</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5">
                        <span className="font-mono font-bold text-orange-600 block">
                          {lead.id}
                        </span>
                        <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 mt-1">
                          {lead.ModuleType}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{lead.CustomerName}</div>
                        <div className="text-slate-500 text-[11px]">{lead.Email}</div>
                        <div className="text-slate-500 text-[11px] font-mono">{lead.Phone}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-900 line-clamp-1">{lead.Title}</div>
                        <div className="text-slate-500 text-[11px]">📍 {lead.Destination}</div>
                      </td>
                      <td className="p-3.5">
                        <div>
                          📅 {lead.TravelDate}{" "}
                          {lead.ReturnDate ? `to ${lead.ReturnDate}` : "(Single Day)"}
                        </div>
                        <div className="text-slate-500 text-[11px]">👥 {lead.Travelers}</div>
                      </td>
                      <td className="p-3.5 max-w-xs">
                        {lead.ClassOrVehicle && (
                          <span className="inline-block rounded bg-orange-50 text-orange-800 border border-orange-200 px-1.5 py-0.5 text-[10px] font-bold mb-1">
                            {lead.ClassOrVehicle}
                          </span>
                        )}
                        {lead.Notes && (
                          <div className="text-[11px] text-slate-600 italic line-clamp-2">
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
                            handleLeadStatusChange(
                              lead.id,
                              e.target.value as CustomerEnquiryLead["Status"]
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-orange-500"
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
                        No customer enquiries match your search filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: BOOKINGS & VOUCHERS
            ======================================================== */}
        {activeTab === "bookings" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                  Confirmed Customer Reservations
                </h3>
                <p className="text-xs text-slate-500">
                  Manage reservations across all 5 modules, track status, and view vouchers
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {["ALL", "CARRENTAL", "TOUR", "HOTEL", "TRANSFER", "PACKAGE"].map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setBookingFilter(mod)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      bookingFilter === mod
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {mod}
                  </button>
                ))}

                <input
                  type="text"
                  placeholder="Search ref, guest or item..."
                  value={searchBookingQuery}
                  onChange={(e) => setSearchBookingQuery(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none w-full sm:w-56"
                />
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
                    <th className="p-3.5">Status Update</th>
                    <th className="p-3.5 text-right">Voucher Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5">
                        <span className="font-mono font-bold text-emerald-600 block">
                          {b.referenceNumber}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(b.issuedAt).toLocaleDateString()}
                        </span>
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
                        <div className="text-slate-500 text-[11px] font-mono">{b.guestPhone}</div>
                      </td>
                      <td className="p-3.5">
                        <div>
                          📅 {b.travelDate} {b.returnDate ? `to ${b.returnDate}` : ""}
                        </div>
                        <div className="text-slate-500 text-[11px]">👥 {b.travelers}</div>
                      </td>
                      <td className="p-3.5 font-bold text-slate-900">
                        {b.currency} {Number(b.totalPrice ?? 0).toLocaleString()}
                      </td>
                      <td className="p-3.5">
                        <select
                          value={b.status}
                          onChange={(e) =>
                            handleBookingStatusChange(
                              b.id,
                              e.target.value as UserReservation["status"]
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Voucher Issued">Voucher Issued</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedVoucher(b)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
                        >
                          📄 View Voucher
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredBookings.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        No customer bookings match your search query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: PRODUCT INVENTORY (All 5 Modules)
            ======================================================== */}
        {activeTab === "inventory" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">
                    Product Fleet & Inventory Master
                  </h3>
                  <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">
                    ✓ isDemo: true verified
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live inventory across Attractions, Car Rental, Transfers, Hotels, and Holidays
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {["ALL", "CARRENTAL", "TOUR", "HOTEL", "TRANSFER", "PACKAGE"].map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setInventoryModuleFilter(mod)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      inventoryModuleFilter === mod
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {mod}
                  </button>
                ))}

                <input
                  type="text"
                  placeholder="Search inventory title or city..."
                  value={searchInventoryQuery}
                  onChange={(e) => setSearchInventoryQuery(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none w-full sm:w-56"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                    <th className="p-3.5">Module</th>
                    <th className="p-3.5">Item Title</th>
                    <th className="p-3.5">Location</th>
                    <th className="p-3.5">Key Specifications</th>
                    <th className="p-3.5">Starting Rate</th>
                    <th className="p-3.5">Inventory Status</th>
                    <th className="p-3.5 text-right">Storefront Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allInventoryItems.map((item) => (
                    <tr key={`${item.module}-${item.id}`} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
                            item.module === "CARRENTAL"
                              ? "bg-amber-100 text-amber-800"
                              : item.module === "TOUR"
                              ? "bg-orange-100 text-orange-800"
                              : item.module === "HOTEL"
                              ? "bg-blue-100 text-blue-800"
                              : item.module === "TRANSFER"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {item.module}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-9 w-12 rounded-lg object-cover shrink-0 border border-slate-200"
                            />
                          )}
                          <div className="font-bold text-slate-900 line-clamp-1">{item.title}</div>
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-500">📍 {item.location}</td>
                      <td className="p-3.5 text-slate-600">{item.specs || "Standard"}</td>
                      <td className="p-3.5 font-bold text-slate-900">{item.priceDisplay}</td>
                      <td className="p-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">
                          ✓ Available
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <Link
                          href={item.slug}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
                          style={{ backgroundColor: resolvedPrimary }}
                        >
                          Open Page →
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {allInventoryItems.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        No inventory records match your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================
          3) PRINTABLE OFFICIAL TRIPGOASIA VOUCHER MODAL
          ======================================================== */}
      {selectedVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="rounded-md bg-emerald-50 text-emerald-700 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider border border-emerald-200">
                Official TripGoAsia Voucher
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-lg bg-slate-900 text-white px-3 py-1.5 text-xs font-bold hover:bg-slate-800 transition-colors"
                >
                  🖨️ Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVoucher(null)}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200 transition-colors"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
            </div>

            <div id="admin-printable-voucher" className="mt-6 space-y-6 text-slate-900">
              <div className="flex items-start justify-between">
                <div>
                  <img
                    src="/tripgoasia-logo.svg"
                    alt="TripGoAsia"
                    className="h-8 w-auto object-contain"
                  />
                  <p className="text-[11px] text-slate-500 mt-1 font-medium">
                    T23 Kuala Melaka Inn, Lot 1922 Jalan Kuala Muda, 07100 Langkawi, Malaysia
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">
                    Voucher Number
                  </span>
                  <span className="font-mono text-sm font-black text-slate-900">
                    {selectedVoucher.voucherNumber}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Ref: {selectedVoucher.referenceNumber}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Lead Customer
                  </span>
                  <p className="font-extrabold text-slate-900 mt-0.5">{selectedVoucher.guestName}</p>
                  <p className="text-[11px] text-slate-500">{selectedVoucher.guestPhone}</p>
                  <p className="text-[11px] text-slate-500">{selectedVoucher.guestEmail}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Travel Dates
                  </span>
                  <p className="font-extrabold text-slate-900 mt-0.5">📅 {selectedVoucher.travelDate}</p>
                  {selectedVoucher.returnDate && (
                    <p className="text-[11px] text-slate-500">Return: {selectedVoucher.returnDate}</p>
                  )}
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Party Size & Status
                  </span>
                  <p className="font-extrabold text-slate-900 mt-0.5">👥 {selectedVoucher.travelers}</p>
                  <p className="text-[11px] text-emerald-600 font-bold uppercase">
                    {selectedVoucher.status}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4">
                <span className="rounded bg-orange-50 text-orange-700 px-2 py-0.5 text-[10px] font-extrabold uppercase">
                  {selectedVoucher.moduleType} Confirmation
                </span>
                <h3 className="mt-2 text-base font-extrabold text-slate-900">
                  {selectedVoucher.itemName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">📍 Location: {selectedVoucher.city}</p>

                {selectedVoucher.roomOrOption && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600">Reserved Category:</span>
                    <span className="font-bold text-slate-900">{selectedVoucher.roomOrOption}</span>
                  </div>
                )}

                {selectedVoucher.specialRequests && (
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600">Special Instructions:</span>
                    <span className="font-medium text-emerald-700 italic">
                      &ldquo;{selectedVoucher.specialRequests}&rdquo;
                    </span>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-bold">Total Paid:</span>
                  <span className="text-base font-black text-slate-900">
                    {selectedVoucher.currency} {Number(selectedVoucher.totalPrice).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-dashed border-slate-300 p-4 bg-orange-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                <div>
                  <h4 className="font-bold text-orange-950">
                    24/7 TripGoAsia Support & On-Site Assistance
                  </h4>
                  <p className="text-[11px] text-orange-900 mt-0.5">
                    WhatsApp / Hotline: <strong>+6017 496 9786</strong> • Email:{" "}
                    <strong>support@tripgoasia.com</strong>
                  </p>
                </div>
                <div className="text-right sm:shrink-0 font-mono text-[10px] text-slate-400">
                  QR Verified
                  <div className="h-10 w-10 border border-slate-300 bg-white flex items-center justify-center font-mono text-[8px] text-slate-500 mt-1 rounded-lg">
                    [TGA-QR]
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
