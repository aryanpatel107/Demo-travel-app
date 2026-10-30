"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getTourById } from "@/lib/moduleDataService";
import type { TourDetail } from "@/data/detailedModuleData";

export default function TourDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || "");
  const { branding, primaryColor } = useAppConfig();

  const [tour, setTour] = useState<TourDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [paxCount, setPaxCount] = useState(2);
  const [tourDate, setTourDate] = useState("2026-11-05");
  const [bookingSuccessModal, setBookingSuccessModal] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    getTourById(slug)
      .then((data) => {
        if (isMounted) {
          setTour(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4 max-w-6xl mx-auto">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-6" />
        <div className="h-96 w-full bg-slate-200 rounded-3xl animate-pulse mb-8" />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 text-center px-4">
        <span className="text-5xl">🧭</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Tour Experience Not Found</h2>
        <Link
          href="/tours"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Back to Tours
        </Link>
      </div>
    );
  }

  const totalPrice = tour.Price * paxCount;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top Breadcrumb Nav */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-slate-800">Home</Link>
            <span>/</span>
            <Link href="/tours" className="hover:text-slate-800">Tours & Activities</Link>
            <span>/</span>
            <span className="text-slate-900 font-semibold truncate max-w-xs">{tour.Title}</span>
          </nav>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            ⏱ {tour.Duration} • {tour.Category}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                {tour.Category}
              </span>
              <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                ★ {tour.Rating.toFixed(1)} ({tour.ReviewsCount} reviews)
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              {tour.Title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              📍 {tour.City}, {tour.Country} • Meeting: {tour.MeetingPoint}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 font-semibold block uppercase">Price per person</span>
            <div className="text-3xl font-black text-slate-900">
              {tour.Currency} {tour.Price.toLocaleString()}
            </div>
          </div>
        </div>

        {/* 4 to 6 Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden bg-slate-200 shadow-sm">
          <div className="md:col-span-3 h-[320px] sm:h-[440px] relative overflow-hidden bg-slate-900">
            <img
              src={tour.Images[activeImageIndex] || tour.Images[0]}
              alt={tour.Title}
              className="h-full w-full object-cover transition-all duration-300"
            />
            <div className="absolute bottom-4 left-4 rounded-xl bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              Photo {activeImageIndex + 1} of {tour.Images.length}
            </div>
          </div>
          <div className="hidden md:flex flex-col gap-3 h-[440px] overflow-y-auto pr-1">
            {tour.Images.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative h-[100px] w-full rounded-2xl overflow-hidden transition-all ${
                  activeImageIndex === idx ? "ring-4 ring-offset-2 ring-blue-600 scale-[0.98]" : "opacity-75 hover:opacity-100"
                }`}
              >
                <img src={imgUrl} alt={`Tour thumb ${idx + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Grid: Details (Left) + Sticky Booking (Right) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Highlights */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Experience Highlights</h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tour.Highlights.map((hl, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700 border border-slate-100">
                    <span className="text-amber-500 font-bold text-sm">✨</span>
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Itinerary Timeline */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Activity Itinerary & Schedule</h2>
              <div className="mt-6 space-y-4">
                {tour.Itinerary.map((step, idx) => (
                  <div key={idx} className="relative flex items-start gap-4 pb-4 border-l-2 border-blue-200 pl-4 ml-2">
                    <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-blue-600 ring-4 ring-blue-100" />
                    <div>
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                        {step.TimeSlot}
                      </span>
                      <h4 className="mt-1 text-sm font-bold text-slate-900">{step.Title}</h4>
                      <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{step.Description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inclusions & Exclusions */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-bold text-emerald-800 flex items-center gap-1.5 mb-3">
                  <span>✓</span> What's Included
                </h3>
                <ul className="space-y-2 text-xs text-slate-600">
                  {tour.Inclusions.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold text-rose-800 flex items-center gap-1.5 mb-3">
                  <span>✕</span> What's Excluded
                </h3>
                <ul className="space-y-2 text-xs text-slate-600">
                  {tour.Exclusions.map((exc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-rose-500 font-bold">✕</span>
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Meeting Point & Policies */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Meeting Point & Cancellation Rules</h2>
              <div className="mt-4 space-y-3 text-xs text-slate-700">
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="font-bold text-slate-900 block mb-1">📍 Meeting / Pickup Point:</span>
                  <span>{tour.MeetingPoint}</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="font-bold text-slate-900 block mb-1">🛡️ Cancellation Policy:</span>
                  <span>{tour.CancellationPolicy}</span>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Traveler Reviews</h2>
              <div className="space-y-3">
                {tour.Reviews.map((rev, idx) => (
                  <div key={idx} className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-slate-800 text-xs font-bold text-white flex items-center justify-center">
                          {rev.AuthorName[0]}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-900">{rev.AuthorName}</span>
                          <span className="text-[11px] text-slate-400 block">{rev.AuthorLocation} • {rev.Date}</span>
                        </div>
                      </div>
                      <span className="text-amber-500 text-xs">{"★".repeat(rev.Rating)}</span>
                    </div>
                    <h5 className="mt-2 text-xs font-bold text-slate-800">{rev.Title}</h5>
                    <p className="mt-0.5 text-xs text-slate-600">{rev.Comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Booking Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <span className="text-xs uppercase font-bold text-slate-400">Reserve Tour Tickets</span>
              <div className="mt-2 flex items-baseline justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-800">Instant Voucher</span>
                <span className="text-2xl font-black text-slate-900">
                  {tour.Currency} {tour.Price.toLocaleString()} <span className="text-xs text-slate-400 font-normal">/ pax</span>
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBookingSuccessModal(true);
                }}
                className="mt-4 space-y-3"
              >
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Select Date</label>
                  <input
                    type="date"
                    required
                    value={tourDate}
                    onChange={(e) => setTourDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Participants</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPaxCount(Math.max(1, paxCount - 1))}
                      className="h-9 w-9 rounded-xl bg-slate-100 font-bold text-slate-700 hover:bg-slate-200"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold text-slate-900">{paxCount} Travelers</span>
                    <button
                      type="button"
                      onClick={() => setPaxCount(paxCount + 1)}
                      className="h-9 w-9 rounded-xl bg-slate-100 font-bold text-slate-700 hover:bg-slate-200"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aryan Patel"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">WhatsApp Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 9875095616"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs border border-slate-100 space-y-1">
                  <div className="flex justify-between">
                    <span>{tour.Price} × {paxCount} pax</span>
                    <span className="font-bold">{tour.Currency} {totalPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>GST & Service Charge</span>
                    <span>Included</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between font-extrabold text-sm text-slate-900">
                    <span>Total Amount</span>
                    <span>{tour.Currency} {totalPrice.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  Confirm & Reserve Tickets
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {bookingSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-3 text-xl font-black text-slate-900">Activity Reserved!</h3>
            <p className="mt-1 text-xs text-slate-500">
              Vouchers for <span className="font-bold text-slate-800">{tour.Title}</span> ({paxCount} pax) on {tourDate} have been confirmed!
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setBookingSuccessModal(false)}
                className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => router.push("/tours")}
                className="flex-1 rounded-xl py-2.5 text-xs font-bold text-white"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Explore More Tours
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

