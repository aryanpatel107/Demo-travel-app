"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getPackageById, getPackages, createRealBooking } from "@/lib/moduleDataService";
import type { PackageDetail } from "@/data/detailedModuleData";

export default function PackageDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || "");
  const { branding, primaryColor, brandKey } = useAppConfig();
  const { user } = useAuth();
  const { formatPrice, currency } = useLocalization();

  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [relatedPackages, setRelatedPackages] = useState<PackageDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const defaultDeparture = new Date(Date.now() + 86400000 * 7).toISOString().split("T")[0];
  const [travelDate, setTravelDate] = useState(defaultDeparture);
  const [departureSchedule, setDepartureSchedule] = useState("Standard Departure");
  const [paxCount, setPaxCount] = useState(2);
  const [bookingSuccessModal, setBookingSuccessModal] = useState(false);
  const [travelerName, setTravelerName] = useState("");
  const [travelerEmail, setTravelerEmail] = useState("");
  const [travelerPhone, setTravelerPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [savedBookingData, setSavedBookingData] = useState<any>(null);

  useEffect(() => {
    if (user) {
      if (user.name && !travelerName) setTravelerName(user.name);
      if (user.email && !travelerEmail) setTravelerEmail(user.email);
    }
  }, [user]);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";
  const isTechnoheaven = brandKey === "mytravel";
  const portalBrandName = isTechnoheaven ? "Technoheaven" : "Gujju Tours";
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    getPackageById(slug)
      .then((data) => {
        if (isMounted) {
          setPkg(data);
          if (data && data.DepartureDates.length > 0) {
            setDepartureSchedule(data.DepartureDates[0]);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    getPackages(brandKey || "wanderly")
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedPackages(all.filter((p) => (p.Id || p.id) !== slug).slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [slug, brandKey]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4 max-w-6xl mx-auto">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-6" />
        <div className="h-96 w-full bg-slate-200 rounded-3xl animate-pulse mb-8" />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 text-center px-4">
        <span className="text-5xl">📦</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Package Not Found</h2>
        <Link
          href="/packages"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Back to Packages
        </Link>
      </div>
    );
  }

  const totalPrice = Number(pkg.Price ?? (pkg as any).price ?? 0) * paxCount;
  const wishlisted = isWishlisted(pkg.Id || slug);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top Nav with dedicated Back button */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/packages")}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
              title="Back to Packages"
            >
              <span>←</span>
              <span>Back to Packages</span>
            </button>
            <nav className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
              <Link href="/" className="hover:text-slate-800">Home</Link>
              <span>/</span>
              <Link href="/packages" className="hover:text-slate-800">Holiday Packages</Link>
              <span>/</span>
              <span className="text-slate-900 font-semibold truncate max-w-xs">{pkg.Title}</span>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toggleItemWishlist({
                  id: pkg.Id || slug,
                  type: "package",
                  title: pkg.Title,
                  subtitle: `${pkg.DurationDays}D / ${pkg.DurationNights}N • ${(pkg.Destinations || []).join(", ")}`,
                  image: (pkg.Images || (pkg as any).images || [])[0] || "",
                  price: `${pkg.Currency || "₹"} ${Number(pkg.Price || 0).toLocaleString()}`,
                  rating: pkg.Rating,
                  link: `/packages/${slug}`,
                  badge: `${pkg.DurationDays}D / ${pkg.DurationNights}N`,
                  location: (pkg.Destinations || [])[0] || "Holiday",
                })
              }
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-all shadow-sm ${wishlisted
                  ? "border-rose-200 bg-rose-50 text-rose-600 font-bold"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
            >
              <span>{wishlisted ? "❤️" : "🤍"}</span>
              <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save to Wishlist"}</span>
            </button>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              {pkg.DurationDays} Days / {pkg.DurationNights} Nights
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                {pkg.DurationDays}D / {pkg.DurationNights}N
              </span>
              <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                {pkg.Badge || "Bestseller Package"}
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              {pkg.Title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              📍 Destinations: {(pkg.Destinations || (pkg as any).destinations || []).join(" • ")}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 font-semibold block uppercase">All-Inclusive Per Person</span>
            <div className="text-3xl font-black text-slate-900">
              {formatPrice(pkg.Price ?? (pkg as any).price ?? 0)}
            </div>
          </div>
        </div>

        {/* 4 to 6 Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden bg-slate-200 shadow-sm">
          <div className="md:col-span-3 h-[320px] sm:h-[440px] relative overflow-hidden bg-slate-900">
            <Image
              src={pkg.Images[activeImageIndex] || pkg.Images[0]}
              alt={pkg.Title}
              fill
              className="object-cover transition-all duration-300"
              sizes="(max-width: 1024px) 100vw, 75vw"
              priority
            />
            <div className="absolute bottom-4 left-4 z-10 rounded-xl bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              Photo {activeImageIndex + 1} of {pkg.Images.length}
            </div>
          </div>
          <div className="hidden md:flex flex-col gap-3 h-[440px] overflow-y-auto pr-1">
            {pkg.Images.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative h-[100px] w-full rounded-2xl overflow-hidden transition-all ${
                  activeImageIndex === idx ? "ring-4 ring-offset-2 ring-blue-600 scale-[0.98]" : "opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={imgUrl}
                  alt={`${pkg.Title} thumb ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes="200px"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Overview */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Holiday Overview</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{pkg.Subtitle}</p>

              {/* Hotels Included */}
              <div className="mt-5 rounded-xl bg-blue-50/50 p-4 border border-blue-100">
                <span className="text-xs font-bold uppercase text-blue-900 block mb-2">
                  🏨 Luxury Hotels Included in this Package:
                </span>
                <div className="flex flex-wrap gap-2">
                  {pkg.HotelsIncluded.map((hName, idx) => (
                    <span key={idx} className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm border border-slate-200">
                      {hName}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Day-Wise Itinerary */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-6">Detailed Day-Wise Itinerary</h2>
              <div className="space-y-6">
                {pkg.DayWiseItinerary.map((day) => (
                  <div key={day.Day} className="rounded-2xl bg-slate-50 p-5 border border-slate-100">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                      <span className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-black text-white">
                        Day {day.Day}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        🍽️ {day.Meals} • 🏨 {day.Hotel}
                      </span>
                    </div>
                    <h4 className="mt-3 text-base font-bold text-slate-900">{day.Title}</h4>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                      {day.Description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Inclusions & Exclusions */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-bold text-emerald-800 flex items-center gap-1.5 mb-3">
                  <span>✓</span> Package Inclusions
                </h3>
                <ul className="space-y-2 text-xs text-slate-600">
                  {pkg.Inclusions.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold text-rose-800 flex items-center gap-1.5 mb-3">
                  <span>✕</span> Package Exclusions
                </h3>
                <ul className="space-y-2 text-xs text-slate-600">
                  {pkg.Exclusions.map((exc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-rose-500 font-bold">✕</span>
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Terms & Booking Conditions */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-3">Terms & Cancellation Rules</h2>
              <ul className="space-y-2 text-xs text-slate-600">
                {pkg.Terms.map((term, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Traveler Reviews */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Traveler Reviews ({pkg.ReviewsCount})</h2>
              <div className="space-y-3">
                {pkg.Reviews.map((rev, idx) => (
                  <div key={idx} className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{rev.AuthorName} ({rev.AuthorLocation})</span>
                      <span className="text-amber-500 text-xs">{"★".repeat(rev.Rating)}</span>
                    </div>
                    <h5 className="mt-1 text-xs font-bold text-slate-800">{rev.Title}</h5>
                    <p className="mt-0.5 text-xs text-slate-600">{rev.Comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Widget Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <span className="text-xs uppercase font-bold text-slate-400">Reserve Holiday Package</span>
              <div className="mt-2 flex items-baseline justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-800">{pkg.DurationDays}D / {pkg.DurationNights}N</span>
                <span className="text-2xl font-black text-slate-900">
                  {formatPrice(pkg.Price ?? (pkg as any).price ?? 0)} <span className="text-xs text-slate-400 font-normal">/ person</span>
                </span>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!user) {
                    const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
                    router.push(`/login?returnUrl=${returnUrl}`);
                    return;
                  }

                  if (!travelerName.trim() || !travelerPhone.trim()) {
                    setBookingError("Please provide the Lead Traveler Full Name and Contact Mobile Number.");
                    return;
                  }
                  if (!travelerEmail.trim() || !travelerEmail.includes("@")) {
                    setBookingError("Please provide a valid Email Address for your package voucher.");
                    return;
                  }
                  setIsSubmitting(true);
                  setBookingError(null);
                  try {
                    const res = await createRealBooking({
                      moduleType: "PACKAGE",
                      itemId: pkg.Id || slug,
                      itemTitle: pkg.Title,
                      itemSubtitle: `${pkg.DurationDays || 4}D / ${pkg.DurationNights || 3}N • ${(pkg.Destinations || []).join(", ") || (pkg as any).Destination || "Holiday Package"}`,
                      itemImage: (pkg.Images || [])[0] || "",
                      brandId: brandKey || "wanderly",
                      userId: user?.id,
                      customerName: travelerName.trim(),
                      customerEmail: travelerEmail.trim(),
                      customerPhone: travelerPhone.trim(),
                      startDate: travelDate,
                      optionName: `Departure: ${travelDate} (${departureSchedule})`,
                      guestsCount: paxCount,
                      adultsCount: paxCount,
                      childrenCount: 0,
                      infantsCount: 0,
                      clientEstimatedPrice: totalPrice,
                      currency: currency || "INR",
                      bookingDetailsJson: JSON.stringify({
                        destination: (pkg.Destinations || []).join(", ") || (pkg as any).Destination || "Holiday Package",
                        durationDays: pkg.DurationDays,
                        departureDate: travelDate,
                        schedule: departureSchedule,
                        travelers: paxCount,
                      }),
                    });
                    setSavedBookingData(res);
                    setBookingSuccessModal(true);
                  } catch (err: any) {
                    setBookingError(err?.message || "Failed to reserve package in database.");
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="mt-4 space-y-3.5"
              >
                {!user && (
                  <div className="rounded-xl bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
                    <span className="text-base leading-none">🔒</span>
                    <div>
                      <p className="font-bold">Login Required</p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Please log in to your {portalBrandName} account to book this holiday package.
                      </p>
                    </div>
                  </div>
                )}

                {bookingError && (
                  <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                    ⚠️ {bookingError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Departure Date
                    </label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split("T")[0]}
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 font-semibold focus:outline-none"
                    />
                  </div>

                  {pkg.DepartureDates && pkg.DepartureDates.length > 0 && (
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                        Departure Schedule
                      </label>
                      <select
                        value={departureSchedule}
                        onChange={(e) => setDepartureSchedule(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                      >
                        {pkg.DepartureDates.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Number of Travelers</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPaxCount(Math.max(1, paxCount - 1))}
                      className="h-9 w-9 rounded-xl bg-slate-100 font-bold text-slate-700"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold text-slate-900">{paxCount} Travelers</span>
                    <button
                      type="button"
                      onClick={() => setPaxCount(paxCount + 1)}
                      className="h-9 w-9 rounded-xl bg-slate-100 font-bold text-slate-700"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Lead Traveler Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aryan Patel"
                    value={travelerName}
                    onChange={(e) => setTravelerName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. traveler@example.com"
                    value={travelerEmail}
                    onChange={(e) => setTravelerEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">WhatsApp Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 9875095616"
                    value={travelerPhone}
                    onChange={(e) => setTravelerPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs border border-slate-100 space-y-1">
                  <div className="flex justify-between">
                    <span>{formatPrice(pkg.Price ?? (pkg as any).price ?? 0)} × {paxCount} Travelers</span>
                    <span className="font-bold">{formatPrice(totalPrice ?? 0)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>5% GST & TCS</span>
                    <span>Included</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between font-extrabold text-sm text-slate-900">
                    <span>Total Package Fare</span>
                    <span>{formatPrice(totalPrice ?? 0)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02] disabled:opacity-50"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {isSubmitting
                    ? isTechnoheaven
                      ? "Confirming Package..."
                      : "Reserving in SQL Server..."
                    : !user
                      ? `🔒 Sign In to Book with ${portalBrandName}`
                      : "Confirm & Reserve Package"}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* ========================================================
            RELATED PACKAGES SECTION
            ======================================================== */}
        {relatedPackages.length > 0 && (
          <div className="mt-16 border-t border-slate-200 pt-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#2882c5]">
                  Curated Itineraries
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  Similar Holiday Packages
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Discover other complete multi-day vacation packages
                </p>
              </div>
              <Link
                href="/packages"
                className="text-xs font-bold text-[#2882c5] hover:underline"
              >
                Browse All Packages →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPackages.map((relPkg) => {
                const relId = relPkg.Id;
                const relTitle = relPkg.Title || "Holiday Package";
                const relPrice = Number(relPkg.Price || 0);
                const relImg = relPkg.Images?.[0] || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80";
                const relBadge = relPkg.Badge || "Popular Package";
                const relDays = relPkg.DurationDays || 5;
                const relNights = relPkg.DurationNights || 4;

                return (
                  <div
                    key={relId}
                    className="group flex flex-col justify-between rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <Link href={`/packages/${relId}`} className="block relative">
                      <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                        <Image
                          src={relImg}
                          alt={relTitle}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase backdrop-blur-sm">
                          {relBadge}
                        </span>
                        <span className="absolute top-3 right-3 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1">
                          <span className="text-amber-500">★</span>
                          <span>{Number(relPkg.Rating || 4.9).toFixed(1)}</span>
                        </span>
                        <span className="absolute bottom-3 left-3 rounded-md bg-black/60 backdrop-blur-sm px-2 py-0.5 text-[11px] font-semibold text-white">
                          ⏳ {relDays}D / {relNights}N
                        </span>
                      </div>

                      <div className="p-4">
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {relTitle}
                        </h4>
                        <span className="text-xs text-slate-500 mt-0.5 block truncate">
                          📍 {(relPkg.Destinations || []).join(" • ") || "Exotic Destinations"}
                        </span>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="text-xs text-slate-400">from </span>
                            <span className="text-base font-extrabold text-slate-900">
                              {formatPrice(relPrice)}
                            </span>
                            <span className="text-xs text-slate-500"> /person</span>
                          </div>
                          <span className="text-xs font-bold text-[#2882c5] group-hover:translate-x-1 transition-transform">
                            View Package →
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Floating Sticky Booking Bar for Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 shadow-2xl flex items-center justify-between">
        <div>
          <span className="text-[11px] text-slate-500 block">Total for {paxCount} Travelers</span>
          <span className="text-lg font-black text-blue-700">
            {formatPrice(totalPrice)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
          }}
          className="rounded-xl px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition-all active:scale-95"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Book Package
        </button>
      </div>

      {/* Bottom Back Navigation Button */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-12 text-center">
        <button
          type="button"
          onClick={() => router.push("/packages")}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition hover:scale-105 active:scale-95"
        >
          <span>←</span>
          <span>Back to All Holiday Packages</span>
        </button>
      </div>

      {bookingSuccessModal && savedBookingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-3 text-xl font-black text-slate-900">Holiday Package Booked!</h3>
            <p className="mt-1 text-xs text-slate-500">
              Reservation for <span className="font-bold text-slate-800">{pkg.Title}</span> departing on {travelDate} ({paxCount} travelers) is {isTechnoheaven ? "confirmed." : "recorded in SQL Server."}
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-left text-xs text-slate-700 border border-slate-200 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Ref:</span>
                <span className="font-mono font-bold text-blue-600">{savedBookingData.bookingReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Voucher No:</span>
                <span className="font-mono font-bold text-emerald-600">{savedBookingData.voucherNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{savedBookingData.bookingStatus}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold">
                <span>Total Amount:</span>
                <span>{formatPrice(savedBookingData.totalPrice || 0)}</span>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <Link
                href="/my-bookings"
                className="flex-1 rounded-xl py-2.5 text-xs font-bold text-white shadow-sm inline-flex items-center justify-center"
                style={{ backgroundColor: resolvedPrimary }}
              >
                View in My Bookings
              </Link>
              <button
                type="button"
                onClick={() => setBookingSuccessModal(false)}
                className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700"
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

