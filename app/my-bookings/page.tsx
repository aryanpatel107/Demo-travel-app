"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import {
  fetchUserBookings,
  cancelUserBooking,
  type UserReservation,
} from "@/lib/moduleDataService";

export default function MyBookingsPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const isTechnoheaven =
    brandKey === "mytravel" || (branding.name || "").toLowerCase().includes("techno");
  const portalBrandName = isTechnoheaven ? "Technoheaven" : "Gujju Tours";
  const { user, loading: authLoading } = useAuth();
  const { formatPrice, t } = useLocalization();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [reservations, setReservations] = useState<UserReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVoucher, setSelectedVoucher] = useState<UserReservation | null>(null);
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>("ALL");
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    setMounted(true);
  }, []);

  // MANDATORY AUTHENTICATION: Unauthenticated visitors are immediately redirected to login
  useEffect(() => {
    if (mounted && !authLoading && !user) {
      router.replace("/login?returnUrl=/my-bookings");
    }
  }, [mounted, authLoading, user, router]);

  // Load real bookings from SQL Server for the authenticated customer
  const loadBookings = async () => {
    if (!user || !user.email) return;
    setLoading(true);
    try {
      const data = await fetchUserBookings(isTechnoheaven ? "mytravel" : "gujjutours", user.email);
      setReservations(data);
    } catch (err) {
      console.warn("Could not load bookings from backend:", err);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.email) {
      loadBookings();
    }
  }, [user]);

  const filteredReservations = useMemo(() => {
    if (selectedModuleFilter === "ALL") return reservations;
    return reservations.filter((r) => r.moduleType === selectedModuleFilter);
  }, [reservations, selectedModuleFilter]);

  const handleCopyRef = (refNum: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(refNum);
      setCopiedRef(refNum);
      setTimeout(() => setCopiedRef(null), 2500);
    }
  };

  const getModuleIcon = (mod: string) => {
    switch (mod) {
      case "CARRENTAL":
        return "🚗";
      case "TOUR":
        return "🧭";
      case "HOTEL":
        return "🏨";
      case "TRANSFER":
        return "🚐";
      case "PACKAGE":
        return "🌴";
      case "FLIGHT":
        return "✈️";
      case "VISA":
        return "🛂";
      case "RESTAURANT":
        return "🍽️";
      case "BUILDPACKAGE":
        return "🧳";
      case "CRUISE":
        return "🚢";
      default:
        return "🎫";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Cancelled":
        return <span className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-200">✕ Cancelled</span>;
      case "Table Reserved":
        return <span className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-200">🍽️ Table Reserved</span>;
      case "Application Submitted":
        return <span className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">🛂 Application Submitted</span>;
      case "Pending Payment":
        return <span className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">⏳ Pending Payment</span>;
      case "Voucher Issued":
        return <span className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">🎫 Voucher Issued</span>;
      default:
        return <span className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">✓ {status}</span>;
    }
  };

  // While checking auth, show clean loading state before redirect
  if (!mounted || authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center font-body">
        <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <h2 className="text-base font-bold text-slate-800">{portalBrandName} Customer Portal</h2>
        <p className="text-xs text-slate-500 mt-1">Verifying account & redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-body text-slate-900 pb-20">
      {/* ========================================================
          1) TOP BANNER
          ======================================================== */}
      <div className="bg-slate-900 text-white px-4 py-10 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="mx-auto max-w-5xl">
          <nav className="text-xs text-slate-400 mb-2 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-white font-medium">My Bookings</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="rounded-lg px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {portalBrandName} Customer Portal
                </span>
                <span className="text-xs text-slate-400">Official Confirmation Vouchers</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-1 text-white">
                My Trips & Booking Vouchers
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                View your confirmed Gujarat, National & International holiday bookings, luxury hotels, flights, and travel vouchers
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadBookings}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors disabled:opacity-50"
              >
                <span>{loading ? "⌛ Syncing..." : "↻ Refresh Live Status"}</span>
              </button>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
              >
                <span>⚙️</span>
                <span>Operations Portal</span>
              </Link>
            </div>
          </div>

          {/* Module Filter Pills */}
          <div className="mt-6 flex flex-wrap gap-2 pt-4 border-t border-slate-800/80">
            {[
              { id: "ALL", label: `All Bookings (${reservations.length})` },
              { id: "HOTEL", label: "Hotels" },
              { id: "TOUR", label: "Attractions & Tours" },
              { id: "PACKAGE", label: "Holiday Packages" },
              { id: "FLIGHT", label: "Flights" },
              { id: "TRANSFER", label: "Airport Transfers" },
              { id: "VISA", label: "Visas" },
              { id: "RESTAURANT", label: "Restaurants" },
              { id: "BUILDPACKAGE", label: "Custom Packages" },
              { id: "CRUISE", label: "Cruises" },
              { id: "CARRENTAL", label: "Car Rental" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedModuleFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${selectedModuleFilter === tab.id
                  ? "text-white shadow-sm"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                  }`}
                style={{
                  backgroundColor: selectedModuleFilter === tab.id ? resolvedPrimary : undefined,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================
          2) AUTHENTICATED USER STATUS BAR (STRICTLY NO GUEST)
          ======================================================== */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 mt-6">
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-xs shadow-sm">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </span>
            <div>
              <p className="font-extrabold text-blue-950 text-sm">
                Signed In as {user.name} ({user.email})
              </p>
              <p className="text-blue-800 text-[11px]">
                {isTechnoheaven
                  ? `Showing your confirmed reservations for ${portalBrandName}.`
                  : `Showing your confirmed reservations stored securely in SQL Server for ${portalBrandName}.`}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 font-bold text-blue-700 bg-white border border-blue-200 px-3 py-1.5 rounded-xl shadow-xs">
            ✓ Verified {portalBrandName} Account
          </span>
        </div>
      </div>

      {/* ========================================================
          3) MAIN RESERVATIONS LIST
          ======================================================== */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 mt-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-pulse space-y-3">
                <div className="h-5 w-48 bg-slate-200 rounded" />
                <div className="h-4 w-72 bg-slate-200 rounded" />
                <div className="h-10 w-full bg-slate-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReservations.map((res) => {
              const isCancelled = res.status === "Cancelled";

              return (
                <div
                  key={res.id || res.referenceNumber}
                  className={`overflow-hidden rounded-2xl border bg-white p-5 sm:p-6 shadow-sm transition-all hover:shadow-md ${isCancelled ? "border-red-200 opacity-80" : "border-slate-200"
                    }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl border border-blue-100">
                        {getModuleIcon(res.moduleType)}
                      </span>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {res.moduleType} Reference
                        </span>
                        <div className="flex items-center gap-2">
                          <h3 className="font-mono text-base font-extrabold" style={{ color: resolvedPrimary }}>
                            {res.referenceNumber}
                          </h3>
                          <button
                            type="button"
                            onClick={() => handleCopyRef(res.referenceNumber)}
                            className="text-[11px] text-slate-400 hover:text-slate-700 transition-colors"
                            title="Copy Reference"
                          >
                            {copiedRef === res.referenceNumber ? "✓ Copied" : "📋"}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {getStatusBadge(res.status)}

                      {!isCancelled && (
                        <Link
                          href={`/my-bookings/cancel/${encodeURIComponent(res.referenceNumber)}`}
                          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 hover:border-rose-300 transition-colors"
                        >
                          Cancel
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                    <div className="sm:col-span-2">
                      <span className="text-slate-400 text-[11px] block">Service / Property</span>
                      <h4 className="font-extrabold text-slate-900 text-sm mt-0.5">{res.itemName}</h4>
                      {res.city && <p className="text-slate-500 mt-0.5">📍 {res.city}</p>}
                      {res.roomOrOption && (
                        <p className="text-slate-700 mt-1.5 font-medium bg-slate-50 p-2 rounded-lg border border-slate-100">
                          Option: {res.roomOrOption}
                        </p>
                      )}
                      {res.voucherNumber && (
                        <p className="text-emerald-700 mt-1 font-mono text-[11px]">
                          Voucher No: <strong>{res.voucherNumber}</strong>
                        </p>
                      )}
                    </div>

                    <div>
                      <span className="text-slate-400 text-[11px] block">Travel Details</span>
                      <p className="font-bold text-slate-900 mt-0.5">📅 {res.travelDate}</p>
                      {res.returnDate && <p className="text-slate-500 mt-0.5">Return: {res.returnDate}</p>}
                      <p className="text-slate-500 mt-1">👥 {res.travelers}</p>
                      <p className="text-slate-400 text-[11px] mt-0.5">Guest: {res.guestName}</p>
                    </div>

                    <div className="flex flex-col justify-between sm:items-end">
                      <div>
                        <span className="text-slate-400 text-[11px] block sm:text-right">Total Amount</span>
                        <p className="text-lg font-black text-slate-900 sm:text-right">
                          {formatPrice(res.totalPrice ?? 0)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedVoucher(res)}
                        className="mt-3 w-full sm:w-auto rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:opacity-90 hover:scale-105"
                        style={{ backgroundColor: resolvedPrimary }}
                      >
                        📄 View Official Voucher
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredReservations.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                <span className="text-4xl">🏖️</span>
                <h3 className="mt-3 text-lg font-bold text-slate-900">No Active Bookings Found</h3>
                <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                  You haven&apos;t made any bookings under this filter yet. Explore our vacation packages, hotels, flights, and tours below!
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Link
                    href="/hotels"
                    className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    Explore Hotels
                  </Link>
                  <Link
                    href="/tours"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
                  >
                    Attractions & Tours
                  </Link>
                  <Link
                    href="/build-package"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
                  >
                    Custom Packages
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================================
          4) PRINTABLE OFFICIAL GUJJU TOURS VOUCHER MODAL
          ======================================================== */}
      {selectedVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="rounded-md bg-emerald-50 text-emerald-700 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider border border-emerald-200">
                Official {portalBrandName} Voucher
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-lg bg-slate-900 text-white px-3.5 py-1.5 text-xs font-bold hover:bg-slate-800 transition-colors shadow-sm"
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

            <div id="printable-voucher-content" className="mt-6 space-y-6 text-slate-900">
              {/* Brand Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-2xl tracking-tight" style={{ color: resolvedPrimary }}>
                      {portalBrandName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 font-medium">
                    {isTechnoheaven
                      ? "Global Tech Hub: Dubai, United Arab Emirates"
                      : "Corporate Office: Surat & Ahmedabad, Gujarat, India"}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {isTechnoheaven
                      ? "Leading Travel Technology Solution • Global Partner Portal"
                      : "Govt. Certified Travel & Tourism Operator • GST Registered"}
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

              {/* Guest & Reservation Grid */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Lead Guest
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
                  <p className="text-[11px] text-emerald-600 font-bold uppercase mt-0.5">
                    Status: {selectedVoucher.status}
                  </p>
                </div>
              </div>

              {/* Service Summary Details */}
              <div className="rounded-2xl border border-slate-200 p-4">
                <span className="rounded bg-blue-50 text-blue-700 px-2 py-0.5 text-[10px] font-extrabold uppercase">
                  {selectedVoucher.moduleType} Confirmation
                </span>
                <h3 className="mt-2 text-base font-extrabold text-slate-900">
                  {selectedVoucher.itemName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">📍 Location: {selectedVoucher.city}</p>

                {selectedVoucher.roomOrOption && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600">Reserved Category / Option:</span>
                    <span className="font-bold text-slate-900">{selectedVoucher.roomOrOption}</span>
                  </div>
                )}

                {selectedVoucher.specialRequests && (
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600">Special Requests / Instructions:</span>
                    <span className="font-medium text-emerald-700 italic">
                      &ldquo;{selectedVoucher.specialRequests}&rdquo;
                    </span>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-bold">Total Amount:</span>
                  <span className="text-base font-black text-slate-900">
                    {formatPrice(selectedVoucher.totalPrice)}
                  </span>
                </div>
              </div>

              {/* Support & Verification Notice */}
              <div className="rounded-2xl border border-dashed border-slate-300 p-4 bg-blue-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                <div>
                  <h4 className="font-bold text-blue-950">
                    24/7 {portalBrandName} Support & Traveler Assistance
                  </h4>
                  <p className="text-[11px] text-blue-900 mt-0.5">
                    Helpline / WhatsApp:{" "}
                    <strong>
                      {isTechnoheaven ? "+971 4 123 4567" : "+91 9875095616"}
                    </strong>{" "}
                    • Email:{" "}
                    <strong>
                      {isTechnoheaven
                        ? "contact@technoheaven.com"
                        : "booking@gujjutours.com"}
                    </strong>
                  </p>
                </div>
                <div className="text-right sm:shrink-0 font-mono text-[10px] text-slate-400">
                  QR Verified
                  <div className="h-10 w-10 border border-slate-300 bg-white flex items-center justify-center font-mono text-[8px] text-slate-500 mt-1 rounded-lg">
                    {isTechnoheaven ? "[TH-QR]" : "[GT-QR]"}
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
