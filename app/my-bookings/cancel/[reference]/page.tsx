"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { fetchBookingById, cancelUserBooking } from "@/lib/moduleDataService";

export default function CancelBookingPage() {
  const params = useParams();
  const router = useRouter();
  const reference = String(params?.reference || "");

  const { branding, primaryColor } = useAppConfig();
  const { user, loading: authLoading } = useAuth();

  const [booking, setBooking] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cancellation form state
  const [reasonCategory, setReasonCategory] = useState("Change of travel dates or plans");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [confirmedCheckbox, setConfirmedCheckbox] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cancellationSuccess, setCancellationSuccess] = useState(false);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  // Auth requirement
  useEffect(() => {
    if (!authLoading && !user) {
      const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname) : "";
      router.replace(`/login?returnUrl=${returnUrl}`);
    }
  }, [authLoading, user, router]);

  // Fetch booking details
  useEffect(() => {
    if (!reference) return;
    let isMounted = true;
    setLoading(true);

    fetchBookingById(reference)
      .then((data) => {
        if (!isMounted) return;
        if (data) {
          setBooking(data);
          if (data.bookingStatus === "Cancelled") {
            setCancellationSuccess(true);
          }
        } else {
          setError(`No booking found matching reference "${reference}".`);
        }
      })
      .catch((err) => {
        if (isMounted) setError(err?.message || "Failed to retrieve booking details.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reference]);

  const handleConfirmCancellation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmedCheckbox) {
      setError("Please check the confirmation box to confirm this cancellation.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const fullReason = additionalNotes.trim()
      ? `${reasonCategory}: ${additionalNotes.trim()}`
      : reasonCategory;

    try {
      await cancelUserBooking(reference, fullReason);
      setCancellationSuccess(true);
    } catch (err: any) {
      setError(err?.message || "Failed to cancel booking. Please contact Gujju Tours support.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center font-body">
        <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <h2 className="text-base font-bold text-slate-800">Gujju Tours Customer Portal</h2>
        <p className="text-xs text-slate-500 mt-1">Loading reservation details...</p>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4 font-body">
        <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <span className="text-4xl">⚠️</span>
          <h2 className="mt-3 text-lg font-extrabold text-slate-900">Booking Not Found</h2>
          <p className="mt-1 text-xs text-slate-500">{error}</p>
          <div className="mt-6">
            <Link
              href="/my-bookings"
              className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: resolvedPrimary }}
            >
              <span>← Return to My Bookings</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-body text-slate-900 pb-20">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white px-4 py-8 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="mx-auto max-w-3xl">
          <nav className="text-xs text-slate-400 mb-2 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/my-bookings" className="hover:text-white transition-colors">
              My Bookings
            </Link>
            <span>/</span>
            <span className="text-white font-medium">Cancel Booking</span>
          </nav>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
              Trip Cancellation Request
            </span>
            <span className="text-xs text-slate-400">Ref: {reference}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 text-white">
            Cancel Reservation
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review your booking details, refund policy, and submit your cancellation request securely.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 mt-8">
        {cancellationSuccess ? (
          /* ========================================================
             SUCCESS RECEIPT VIEW
             ======================================================== */
          <div className="rounded-3xl border border-rose-200 bg-white p-6 sm:p-8 shadow-sm text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-2xl text-rose-600">
              ✓
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900">
              Booking Cancelled Successfully
            </h2>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              Your reservation <span className="font-mono font-bold text-slate-800">{reference}</span> has been cancelled in Gujju Tours SQL database.
            </p>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 border border-slate-200 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Service:</span>
                <span className="font-bold text-slate-900">{booking?.itemTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Travel Date:</span>
                <span className="font-medium text-slate-800">{booking?.startDate ? new Date(booking.startDate).toLocaleDateString() : "Scheduled"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Refund Status:</span>
                <span className="font-bold text-emerald-600">Full Refund Initiated (100%)</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
                <span>Refund Amount:</span>
                <span className="text-rose-600">{booking?.currency || "INR"} {Number(booking?.totalPrice || 0).toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-blue-50/70 p-3 text-left text-[11px] text-blue-900 border border-blue-200 flex items-start gap-2">
              <span>ℹ️</span>
              <div>
                <p className="font-bold">Refund Information</p>
                <p className="mt-0.5 text-blue-800">
                  Refund of {booking?.currency || "INR"} {Number(booking?.totalPrice || 0).toLocaleString()} will be credited back to your original payment method within 3 to 5 business days. A confirmation email has been dispatched to <strong>{booking?.customerEmail || user?.email}</strong>.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/my-bookings"
                className="rounded-xl px-6 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:opacity-90"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Return to My Bookings
              </Link>
              <Link
                href="/"
                className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition-all"
              >
                Explore Destinations
              </Link>
            </div>
          </div>
        ) : (
          /* ========================================================
             CANCELLATION FORM VIEW
             ======================================================== */
          <div className="space-y-6">
            {/* 1) Reservation Summary Card */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Reservation to be Cancelled
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {booking?.itemTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {booking?.itemSubtitle || `Gujju Tours ${booking?.moduleType}`}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="font-mono text-sm font-extrabold text-blue-600 block">
                    {booking?.bookingReference}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Voucher: {booking?.voucherNumber}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 text-[11px] block">Travel Date</span>
                  <p className="font-bold text-slate-800 mt-0.5">
                    📅 {booking?.startDate ? new Date(booking.startDate).toLocaleDateString() : "Scheduled"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Guests</span>
                  <p className="font-bold text-slate-800 mt-0.5">
                    👥 {booking?.guestsCount || 1} Traveler(s)
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Current Status</span>
                  <p className="font-bold text-emerald-600 mt-0.5">
                    ✓ {booking?.bookingStatus}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">Booking Fare</span>
                  <p className="font-black text-slate-900 mt-0.5">
                    {booking?.currency || "INR"} {Number(booking?.totalPrice || 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* 2) Cancellation Policy Notice */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 space-y-1.5">
              <div className="flex items-center gap-2 font-bold">
                <span>🛡️</span>
                <span>Gujju Tours Free Cancellation Policy</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Eligible reservations cancelled at least 24 hours prior to travel departure qualify for a <strong>100% full refund</strong> with zero cancellation penalty charges. Refunds will be processed back to the original bank / card within 3-5 business days.
              </p>
            </div>

            {/* 3) Cancellation Submission Form */}
            <form onSubmit={handleConfirmCancellation} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Reason for Cancellation
              </h3>

              {error && (
                <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                  ⚠️ {error}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Primary Reason
                </label>
                <select
                  value={reasonCategory}
                  onChange={(e) => setReasonCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="Change of travel dates or plans">Change of travel dates or plans</option>
                  <option value="Found better flight / accommodation options">Found alternative flights or hotel accommodations</option>
                  <option value="Medical or personal emergency">Medical or personal emergency</option>
                  <option value="Flight / visa delay or cancellation">Flight or visa delay / denial</option>
                  <option value="Booked by mistake / duplicate booking">Booked by mistake / duplicate reservation</option>
                  <option value="Other reason">Other reason</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Additional Details or Feedback (Optional)
                </label>
                <textarea
                  rows={3}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Tell us what happened so we can assist your future bookings better..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {/* Confirmation Acknowledgement */}
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer pt-2 border-t border-slate-100">
                <input
                  type="checkbox"
                  required
                  checked={confirmedCheckbox}
                  onChange={(e) => setConfirmedCheckbox(e.target.checked)}
                  className="mt-0.5 rounded text-rose-600 focus:ring-rose-500"
                />
                <span className="font-medium text-[11px] leading-relaxed">
                  I understand that by confirming, my reservation will be officially cancelled in the Gujju Tours system and the reserved inventory released.
                </span>
              </label>

              {/* Action Buttons */}
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
                <Link
                  href="/my-bookings"
                  className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors text-center"
                >
                  ← Keep My Booking
                </Link>

                <button
                  type="submit"
                  disabled={isSubmitting || !confirmedCheckbox}
                  className="w-full sm:w-auto rounded-xl bg-rose-600 px-6 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-rose-700 disabled:opacity-50"
                >
                  {isSubmitting ? "Processing Cancellation..." : "Confirm & Cancel Booking"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

