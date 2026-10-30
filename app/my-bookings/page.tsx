"use client";

import { useState } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getUserReservations, type UserReservation } from "@/lib/moduleDataService";

export default function MyBookingsPage() {
  const { branding, primaryColor, brandKey } = useAppConfig();
  const [reservations] = useState<UserReservation[]>(() => getUserReservations(brandKey || undefined));
  const [selectedVoucher, setSelectedVoucher] = useState<UserReservation | null>(null);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  return (
    <div className="min-h-screen bg-slate-50 font-body text-slate-900 pb-20">
      {/* Top Banner */}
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
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                My Trips & Booking Vouchers
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                View confirmed hotel stays, sightseeing tours, and downloadable official travel vouchers
              </p>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors w-fit"
            >
              <span>⚙️</span>
              <span>Admin Leads Inbox</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Reservations List */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="space-y-4">
          {reservations.map((res) => (
            <div
              key={res.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm transition-all hover:shadow-md"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
                    {res.moduleType === "HOTEL"
                      ? "🏨"
                      : res.moduleType === "TOUR"
                        ? "🧭"
                        : res.moduleType === "PACKAGE"
                          ? "📦"
                          : "🚗"}
                  </span>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Booking Reference
                    </span>
                    <h3 className="font-mono text-base font-extrabold text-blue-600">
                      {res.referenceNumber}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    ✓ {res.status}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <span className="text-slate-400 text-[11px] block">Service / Property</span>
                  <h4 className="font-extrabold text-slate-900 text-sm mt-0.5">{res.itemName}</h4>
                  <p className="text-slate-500 mt-0.5">📍 {res.city}</p>
                  {res.roomOrOption && (
                    <p className="text-slate-600 mt-1 font-medium bg-slate-50 p-2 rounded-lg border border-slate-100">
                      Option: {res.roomOrOption}
                    </p>
                  )}
                </div>

                <div>
                  <span className="text-slate-400 text-[11px] block">Travel Dates</span>
                  <p className="font-bold text-slate-900 mt-0.5">📅 {res.travelDate}</p>
                  {res.returnDate && (
                    <p className="text-slate-500 mt-0.5">To: {res.returnDate}</p>
                  )}
                  <p className="text-slate-500 mt-1">👥 {res.travelers}</p>
                </div>

                <div className="flex flex-col justify-between sm:items-end">
                  <div>
                    <span className="text-slate-400 text-[11px] block sm:text-right">Total Amount</span>
                    <p className="text-lg font-black text-slate-900 sm:text-right">
                      {res.currency} {res.totalPrice.toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedVoucher(res)}
                    className="mt-3 w-full sm:w-auto rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:shadow hover:scale-105"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    📄 View & Print Voucher
                  </button>
                </div>
              </div>
            </div>
          ))}

          {reservations.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <span className="text-4xl">🏖️</span>
              <h3 className="mt-3 text-lg font-bold text-slate-900">No Bookings Found</h3>
              <p className="mt-1 text-xs text-slate-500">
                You haven&apos;t made any reservations yet. Explore hotels and tour packages to book your next trip.
              </p>
              <Link
                href="/hotels"
                className="mt-4 inline-block rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Browse Hotels
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          PRINTABLE OFFICIAL CONFIRMATION VOUCHER MODAL
          ======================================================== */}
      {selectedVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 my-8">
            {/* Modal Header Controls */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="rounded-md bg-emerald-50 text-emerald-700 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider border border-emerald-200">
                Official Travel Voucher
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

            {/* Printable Voucher Paper */}
            <div id="printable-voucher-content" className="mt-6 space-y-6 text-slate-900">
              {/* Brand Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-black text-blue-600">
                    {branding.name || "GujjuTours"}
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    India&apos;s #1 Holiday Planner • Staging API Verified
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
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Lead Guest</span>
                  <p className="font-extrabold text-slate-900 mt-0.5">{selectedVoucher.guestName}</p>
                  <p className="text-[11px] text-slate-500">{selectedVoucher.guestPhone}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Travel Dates</span>
                  <p className="font-extrabold text-slate-900 mt-0.5">📅 {selectedVoucher.travelDate}</p>
                  {selectedVoucher.returnDate && (
                    <p className="text-[11px] text-slate-500">Checkout: {selectedVoucher.returnDate}</p>
                  )}
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Party Size</span>
                  <p className="font-extrabold text-slate-900 mt-0.5">👥 {selectedVoucher.travelers}</p>
                  <p className="text-[11px] text-emerald-600 font-bold">Prepaid in Full</p>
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
              </div>

              {/* Verification & Emergency Care Notice */}
              <div className="rounded-2xl border border-dashed border-slate-300 p-4 bg-amber-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                <div>
                  <h4 className="font-bold text-amber-900">
                    24/7 Traveler Assistance & Pure Veg / Jain Care
                  </h4>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    For any support upon arrival, WhatsApp or Call: <strong>+91 9875095616</strong>
                  </p>
                </div>
                <div className="text-right sm:shrink-0 font-mono text-[10px] text-slate-400">
                  QR Code Verified
                  <div className="h-10 w-10 border border-slate-300 bg-white flex items-center justify-center font-mono text-[8px] text-slate-500 mt-1">
                    [QR]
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

