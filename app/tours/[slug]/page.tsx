"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getTourById, getTours, createRealBooking } from "@/lib/moduleDataService";
import type { TourDetail } from "@/data/detailedModuleData";

export default function TourDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || "");
  const { branding, primaryColor, secondaryColor, brandKey } = useAppConfig();
  const { user } = useAuth();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, currency, t } = useLocalization();

  const [tour, setTour] = useState<TourDetail | null>(null);
  const [relatedTours, setRelatedTours] = useState<TourDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Booking config
  const [tourDate, setTourDate] = useState("2026-11-06");
  const [timeSlot, setTimeSlot] = useState("Morning (09:30 AM)");
  const [adultCount, setAdultCount] = useState(2);
  const [childCount, setChildCount] = useState(0);
  const [infantCount, setInfantCount] = useState(0);

  // Add-ons
  const [includeHotelTransfer, setIncludeHotelTransfer] = useState(false);
  const [includePhotoPackage, setIncludePhotoPackage] = useState(false);

  // Passenger form
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [hotelPickupAddress, setHotelPickupAddress] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  // Modal
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingReference, setBookingReference] = useState("");
  const [savedBookingData, setSavedBookingData] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";
  const resolvedSecondary = secondaryColor || branding.secondaryColor || "#f58e83";
  const isTechnoheaven = brandKey === "mytravel";
  const portalBrandName = isTechnoheaven ? "Technoheaven" : "Gujju Tours";

  useEffect(() => {
    if (user) {
      if (user.name && !leadName) setLeadName(user.name);
      if (user.email && !leadEmail) setLeadEmail(user.email);
    }
  }, [user]);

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

    getTours(brandKey || "wanderly")
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedTours(all.filter((t) => (t.Id || t.id) !== slug).slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [slug, brandKey]);

  const images = useMemo(() => {
    if (!tour) return [];
    if (tour.Images && tour.Images.length > 0) return tour.Images;
    return [
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    ];
  }, [tour]);

  // Price calculations
  const adultPrice = tour ? Number(tour.Price || 0) : 0;
  const childPrice = Math.round(adultPrice * 0.75); // 25% discount for children
  const transferCost = includeHotelTransfer ? 10 * (adultCount + childCount) : 0;
  const photoCost = includePhotoPackage ? 15 : 0;

  const totalBase = (adultPrice * adultCount) + (childPrice * childCount);
  const grandTotal = totalBase + transferCost + photoCost;

  const currencySymbol = tour?.Currency === "USD" ? "$" : tour?.Currency === "MYR" ? "RM" : "$";

  const handleBookNow = async () => {
    if (!user) {
      const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }
    if (!tour) return;
    if (!leadName.trim() || !leadPhone.trim()) {
      setBookingError("Please provide the Lead Traveler's Full Name and Contact Mobile Number.");
      return;
    }
    if (!leadEmail.trim() || !leadEmail.includes("@")) {
      setBookingError("Please provide a valid Email Address for your confirmation voucher.");
      return;
    }
    setIsSubmitting(true);
    setBookingError(null);
    try {
      const res = await createRealBooking({
        moduleType: "TOUR",
        itemId: tour.Id || slug,
        itemTitle: tour.Title,
        itemSubtitle: `${tour.City}, ${tour.Country}`,
        itemImage: (tour.Images || [])[0] || "",
        brandId: brandKey || (branding.name?.toLowerCase().includes("tripgo") ? "travelpro" : "wanderly"),
        userId: user?.id,
        customerName: leadName.trim(),
        customerEmail: leadEmail.trim(),
        customerPhone: leadPhone.trim(),
        specialRequests: specialRequests || (includeHotelTransfer ? `Pickup: ${hotelPickupAddress}` : undefined),
        startDate: tourDate,
        optionName: `${timeSlot}${includeHotelTransfer ? " + Hotel Pickup" : ""}`,
        guestsCount: adultCount + childCount,
        adultsCount: adultCount,
        childrenCount: childCount,
        infantsCount: infantCount,
        clientEstimatedPrice: grandTotal,
        currency: currency || tour.Currency || "INR",
        bookingDetailsJson: JSON.stringify({
          city: tour.City,
          timeSlot,
          meetingPoint: includeHotelTransfer ? hotelPickupAddress : tour.MeetingPoint,
          includeTransfer: includeHotelTransfer,
          includePhotos: includePhotoPackage,
        }),
      });
      setSavedBookingData(res);
      setBookingReference(res.bookingReference);
      setBookingConfirmed(true);
    } catch (err: any) {
      setBookingError(err?.message || "Failed to confirm tour booking. Please check database connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
        <p className="mt-2 text-sm text-slate-500">
          The requested tour or attraction may have moved or been updated.
        </p>
        <Link
          href="/tours"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Back to Attractions & Tours
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(tour.Id || slug);
  const targetSlug = tour.Slug || tour.Id || slug;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/tours")}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
              title="Back to Tours"
            >
              <span>←</span>
              <span>All Tours</span>
            </button>
            <nav className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
              <Link href="/" className="hover:text-slate-800">Home</Link>
              <span>/</span>
              <Link href="/tours" className="hover:text-slate-800">Attractions & Tours</Link>
              <span>/</span>
              <span className="text-slate-800 font-bold truncate max-w-xs">{tour.Title}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toggleItemWishlist({
                  id: tour.Id || slug,
                  type: "tour",
                  title: tour.Title,
                  subtitle: `${tour.City}, ${tour.Country}`,
                  image: images[0],
                  price: `${currencySymbol}${adultPrice}`,
                  rating: tour.Rating,
                  link: `/tours/${targetSlug}`,
                  badge: tour.Category,
                  location: `${tour.City}, ${tour.Country}`,
                })
              }
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all shadow-sm ${
                wishlisted
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span className={wishlisted ? "text-rose-500" : "text-slate-400"}>♥</span>
              <span>{wishlisted ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        {/* Title & Badge Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-black text-amber-900">
                📍 {tour.City}, {tour.Country}
              </span>
              <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-black text-[#3542bd]">
                {tour.Category}
              </span>
              <span className="rounded-full bg-slate-900 text-white px-2.5 py-0.5 text-xs font-bold">
                ⏱ {tour.Duration}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
              {tour.Title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-3xl leading-relaxed">
              {tour.Subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-2xl bg-amber-50 px-3.5 py-2 border border-amber-200">
              <span className="text-amber-500 text-lg">★</span>
              <div>
                <span className="text-sm font-black text-slate-900">{(tour.Rating || 4.9).toFixed(1)}</span>
                <span className="text-xs text-slate-500 block">({tour.ReviewsCount || 100} verified reviews)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Photo Gallery & Quick Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Main Photo Gallery */}
          <div className="lg:col-span-2 space-y-3">
            <div className="relative h-72 sm:h-96 w-full overflow-hidden rounded-3xl bg-slate-100 shadow-md">
              <Image
                src={images[activeImageIndex] || images[0]}
                alt={tour.Title}
                fill
                className="object-cover transition-all duration-300"
                sizes="(max-width: 1024px) 100vw, 66vw"
                priority
              />
              <div className="absolute bottom-4 left-4 z-10 rounded-xl bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                {branding.name || "Verified"} Local Partner
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      activeImageIndex === idx ? "border-[#FF932C] scale-95" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${tour.Title} thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="112px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Experience Info Card */}
          <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                <span>⚡</span> Experience Highlights
              </h3>

              <ul className="space-y-3 text-xs sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-600 font-bold text-base">✓</span>
                  <div>
                    <strong className="text-slate-800 block">Instant Mobile Voucher</strong>
                    <span className="text-slate-500 text-xs">Show QR code directly on your phone at entry.</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-600 font-bold text-base">✓</span>
                  <div>
                    <strong className="text-slate-800 block">Flexible Cancellation</strong>
                    <span className="text-slate-500 text-xs">{tour.CancellationPolicy || "Cancel up to 24 hours in advance for a full refund."}</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-600 font-bold text-base">✓</span>
                  <div>
                    <strong className="text-slate-800 block">English-Speaking Tour Leader</strong>
                    <span className="text-slate-500 text-xs">Certified professional local naturalists and guides.</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-600 font-bold text-base">✓</span>
                  <div>
                    <strong className="text-slate-800 block">Meeting Location</strong>
                    <span className="text-slate-500 text-xs">{tour.MeetingPoint || "Central hotel lobby pickup or main attraction gate."}</span>
                  </div>
                </li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 bg-amber-50/50 rounded-2xl p-3 text-xs text-amber-900 flex items-center gap-2">
              <span className="text-xl">🏆</span>
              <div>
                <span className="font-bold block">Best Price Guarantee</span>
                <span>Found it cheaper elsewhere? We match and beat by 5%.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Details & Interactive Booking Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Full Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Highlights Section */}
            {tour.Highlights && tour.Highlights.length > 0 && (
              <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
                  <span>✨</span> What You Will Experience
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tour.Highlights.map((hl, hlIdx) => (
                    <div
                      key={hlIdx}
                      className="flex items-start gap-2.5 rounded-2xl bg-slate-50 p-3.5 border border-slate-100 text-xs sm:text-sm text-slate-700 font-medium"
                    >
                      <span className="text-[#FF932C] font-bold">★</span>
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step-by-Step Itinerary Section */}
            {tour.Itinerary && tour.Itinerary.length > 0 && (
              <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                  <span>🗺️</span> Tour Schedule & Itinerary
                </h2>

                <div className="relative border-l-2 border-[#FF932C]/30 ml-4 pl-6 space-y-6">
                  {tour.Itinerary.map((item, itemIdx) => (
                    <div key={itemIdx} className="relative">
                      <div className="absolute -left-[31px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-[#FF932C] text-[10px] font-black text-white shadow-md">
                        {itemIdx + 1}
                      </div>

                      <div className="flex items-center gap-2 text-xs font-bold text-[#FF932C]">
                        <span>⏱</span>
                        <span>{item.TimeSlot}</span>
                      </div>

                      <h4 className="text-base font-extrabold text-slate-900 mt-1">
                        {item.Title}
                      </h4>

                      <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.Description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inclusions & Exclusions */}
            {((tour.Inclusions && tour.Inclusions.length > 0) || (tour.Exclusions && tour.Exclusions.length > 0)) && (
              <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
                  <span>📋</span> Inclusions & Exclusions
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {tour.Inclusions && tour.Inclusions.length > 0 && (
                    <div>
                      <h4 className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <span>✓</span> Included in Your Ticket
                      </h4>
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                        {tour.Inclusions.map((inc, iIdx) => (
                          <li key={iIdx} className="flex items-start gap-2">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {tour.Exclusions && tour.Exclusions.length > 0 && (
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <span>✕</span> Not Included
                      </h4>
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-500">
                        {tour.Exclusions.map((exc, eIdx) => (
                          <li key={eIdx} className="flex items-start gap-2">
                            <span className="text-slate-400 font-bold">✕</span>
                            <span>{exc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tour FAQs */}
            {tour.Faqs && tour.Faqs.length > 0 && (
              <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                  <span>❓</span> Frequently Asked Questions
                </h3>
                <div className="space-y-3">
                  {tour.Faqs.map((faq, fIdx) => (
                    <div key={fIdx} className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                        Q: {faq.Question}
                      </h4>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {faq.Answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Verified Traveler Reviews */}
            {tour.Reviews && tour.Reviews.length > 0 && (
              <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
                  <span>💬</span> Verified Traveler Reviews
                </h3>
                <div className="space-y-4">
                  {tour.Reviews.map((rev, revIdx) => (
                    <div key={revIdx} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-900 text-sm">{rev.AuthorName}</span>
                          <span className="text-xs text-slate-400 ml-2">from {rev.AuthorLocation}</span>
                        </div>
                        <div className="flex text-amber-500 text-xs">
                          {"★".repeat(rev.Rating || 5)}
                        </div>
                      </div>
                      <p className="font-bold text-slate-800 text-xs mt-1">{rev.Title}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rev.Comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Reservation Box */}
          <div>
            <div className="sticky top-6 rounded-3xl bg-white p-6 border border-slate-200 shadow-xl space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Reserve Tickets
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-3xl font-black text-slate-900">
                    {formatPrice(adultPrice)}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">/ adult ticket</span>
                </div>
                <span className="inline-block rounded-md bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[11px] font-bold mt-1">
                  ✓ Instant QR Voucher
                </span>
              </div>

              {/* Date & Time Slot */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Select Activity Date *
                  </label>
                  <input
                    type="date"
                    value={tourDate}
                    onChange={(e) => setTourDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Departure Slot *
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  >
                    <option value="Morning (09:00 AM)">Morning Slot (09:00 AM)</option>
                    <option value="Morning (10:30 AM)">Morning Slot (10:30 AM)</option>
                    <option value="Afternoon (02:00 PM)">Afternoon Slot (02:00 PM)</option>
                    <option value="Sunset (04:30 PM)">Sunset Session (04:30 PM)</option>
                  </select>
                </div>
              </div>

              {/* Participant Counters */}
              <div className="border-t border-slate-100 pt-3 space-y-3">
                <label className="block text-xs font-bold text-slate-700">
                  Select Participants:
                </label>

                {/* Adults */}
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Adults (Age 12+)</span>
                    <span className="text-slate-400 text-[11px]">{formatPrice(adultPrice)} each</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAdultCount(Math.max(1, adultCount - 1))}
                      className="h-7 w-7 rounded-lg border border-slate-300 font-bold text-slate-600 hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-bold text-slate-900">{adultCount}</span>
                    <button
                      type="button"
                      onClick={() => setAdultCount(adultCount + 1)}
                      className="h-7 w-7 rounded-lg border border-slate-300 font-bold text-slate-600 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Children */}
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Children (Age 3-11)</span>
                    <span className="text-slate-400 text-[11px]">{formatPrice(childPrice)} (25% off)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setChildCount(Math.max(0, childCount - 1))}
                      className="h-7 w-7 rounded-lg border border-slate-300 font-bold text-slate-600 hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-bold text-slate-900">{childCount}</span>
                    <button
                      type="button"
                      onClick={() => setChildCount(childCount + 1)}
                      className="h-7 w-7 rounded-lg border border-slate-300 font-bold text-slate-600 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Infants */}
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Infants (Age 0-2)</span>
                    <span className="text-emerald-600 text-[11px] font-semibold">FREE ($0)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInfantCount(Math.max(0, infantCount - 1))}
                      className="h-7 w-7 rounded-lg border border-slate-300 font-bold text-slate-600 hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-bold text-slate-900">{infantCount}</span>
                    <button
                      type="button"
                      onClick={() => setInfantCount(infantCount + 1)}
                      className="h-7 w-7 rounded-lg border border-slate-300 font-bold text-slate-600 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Optional Add-ons */}
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <label className="block text-xs font-bold text-slate-700">Optional Add-ons:</label>

                <label className="flex items-center justify-between rounded-xl border border-slate-200 p-2.5 hover:bg-slate-50 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includeHotelTransfer}
                      onChange={(e) => setIncludeHotelTransfer(e.target.checked)}
                      className="h-4 w-4 accent-[#FF932C]"
                    />
                    <span className="text-xs font-semibold text-slate-800">Hotel Pickup & Return</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900">+${10}/pax</span>
                </label>

                <label className="flex items-center justify-between rounded-xl border border-slate-200 p-2.5 hover:bg-slate-50 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includePhotoPackage}
                      onChange={(e) => setIncludePhotoPackage(e.target.checked)}
                      className="h-4 w-4 accent-[#FF932C]"
                    />
                    <span className="text-xs font-semibold text-slate-800">GoPro HD Photos / Video</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900">+${15}</span>
                </label>
              </div>

              {/* Lead Traveler Contact Input */}
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <label className="block text-xs font-bold text-slate-700">Lead Traveler Information:</label>
                <input
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Lead Passenger Full Name *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                />
                <input
                  type="email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="Email Address (for QR tickets) *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                />
                <input
                  type="tel"
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="WhatsApp Mobile Number *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                />

                {includeHotelTransfer && (
                  <input
                    type="text"
                    value={hotelPickupAddress}
                    onChange={(e) => setHotelPickupAddress(e.target.value)}
                    placeholder="Hotel Name & Room Number for pickup *"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  />
                )}
              </div>

              {/* Total Price & Book CTA */}
              <div className="border-t border-slate-100 pt-3">
                <div className="flex items-baseline justify-between mb-3">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block">
                      Total Payable
                    </span>
                    <span className="text-2xl sm:text-3xl font-black text-slate-900">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {adultCount + childCount} Traveler{adultCount + childCount > 1 ? "s" : ""}
                  </span>
                </div>

                {!user && (
                  <div className="rounded-xl bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
                    <span className="text-base leading-none">🔒</span>
                    <div>
                      <p className="font-bold">Login Required</p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Please log in to your {portalBrandName} account to book this tour experience.
                      </p>
                    </div>
                  </div>
                )}

                {bookingError && (
                  <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                    ⚠️ {bookingError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleBookNow}
                  disabled={isSubmitting}
                  className="w-full rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-xl transition-all hover:brightness-105 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  <span>
                    {isSubmitting
                      ? "Reserving with Operator..."
                      : !user
                      ? `🔒 Sign In to Book with ${portalBrandName}`
                      : "Confirm & Get Tickets"}
                  </span>
                  <span>→</span>
                </button>
              </div>

              {!isTechnoheaven && (
                <div className="text-center text-[11px] text-slate-400 space-y-1">
                  <p>🔒 256-Bit SSL Instant QR Ticketing</p>
                  <p>Real SQL Server Database Persistence</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================
            RELATED TOURS SECTION
            ======================================================== */}
        {relatedTours.length > 0 && (
          <div className="mt-16 border-t border-slate-200 pt-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#FF932C]">
                  More Experiences
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  Similar Tours & Activities
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Explore other handpicked guided excursions in {tour?.City || "the same destination"}
                </p>
              </div>
              <Link
                href="/tours"
                className="text-xs font-bold text-[#FF932C] hover:underline"
              >
                Browse All Tours →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedTours.map((relTour) => {
                const relId = relTour.Id;
                const relTitle = relTour.Title || "Tour Experience";
                const relCategory = relTour.Category || "Guided Tour";
                const relPrice = Number(relTour.Price || 0);
                const relImg = relTour.Images?.[0] || "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80";
                const relDuration = relTour.Duration || "Full Day";

                return (
                  <div
                    key={relId}
                    className="group flex flex-col justify-between rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <Link href={`/tours/${relId}`} className="block relative">
                      <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                        <Image
                          src={relImg}
                          alt={relTitle}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase backdrop-blur-sm">
                          {relCategory}
                        </span>
                        <span className="absolute top-3 right-3 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1">
                          <span className="text-amber-500">★</span>
                          <span>{Number(relTour.Rating || 4.9).toFixed(1)}</span>
                        </span>
                        <span className="absolute bottom-3 left-3 rounded-md bg-black/60 backdrop-blur-sm px-2 py-0.5 text-[11px] font-semibold text-white">
                          ⏳ {relDuration}
                        </span>
                      </div>

                      <div className="p-4">
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-1">
                          {relTitle}
                        </h4>
                        <span className="text-xs text-slate-500 mt-0.5 block truncate">
                          📍 {relTour.City || "Dubai"}, {relTour.Country || "UAE"}
                        </span>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="text-xs text-slate-400">from </span>
                            <span className="text-base font-extrabold text-slate-900">
                              {formatPrice(relPrice)}
                            </span>
                            <span className="text-xs text-slate-500"> /person</span>
                          </div>
                          <span className="text-xs font-bold text-[#FF932C] group-hover:translate-x-1 transition-transform">
                            View Tour →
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
          <span className="text-[11px] text-slate-500 block">Total for {adultCount + childCount} Guests</span>
          <span className="text-lg font-black text-emerald-700">
            {formatPrice(grandTotal)}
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
          Book Now
        </button>
      </div>

      {/* Booking Confirmation Modal */}
      {bookingConfirmed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 text-slate-900">
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
                ✓
              </div>
              <h3 className="mt-3 text-xl font-black text-slate-900">
                Tour Tickets Confirmed!
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {isTechnoheaven
                  ? "Your tour booking is confirmed with instant digital voucher."
                  : "Your booking is registered in SQL Server database with real voucher number."}
              </p>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-xs space-y-2 border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-slate-900 text-sm text-[#FF932C]">
                  {bookingReference}
                </span>
              </div>
              {savedBookingData?.voucherNumber && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Voucher Number:</span>
                  <span className="font-mono font-bold text-emerald-600">
                    {savedBookingData.voucherNumber}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  {savedBookingData?.bookingStatus || "Confirmed"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Experience:</span>
                <span className="font-bold text-slate-800">{tour.Title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Slot:</span>
                <span className="font-bold text-slate-800">{tourDate} ({timeSlot})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Participants:</span>
                <span className="font-bold text-slate-800">
                  {adultCount} Adult{adultCount > 1 ? "s" : ""}{childCount > 0 ? `, ${childCount} Child` : ""}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lead Passenger:</span>
                <span className="font-bold text-slate-800">{leadName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Meeting Point:</span>
                <span className="font-bold text-slate-800">{includeHotelTransfer ? (hotelPickupAddress || "Hotel Lobby") : tour.MeetingPoint}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-sm">
                <span>Total Amount:</span>
                <span className="text-emerald-700">{formatPrice(savedBookingData?.totalPrice || grandTotal)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-amber-50 p-3 text-[11px] text-amber-900 leading-relaxed">
              <strong>Entry Reminder:</strong> Present your booking reference <strong>{bookingReference}</strong> or display this screen at the entrance turnstile or to your tour guide.
            </div>

            <div className="mt-6 flex items-center gap-3">
              <Link
                href="/my-bookings"
                className="flex-1 rounded-xl py-2.5 text-xs font-bold text-white shadow-md text-center inline-flex items-center justify-center transition-all hover:brightness-105"
                style={{ backgroundColor: resolvedPrimary }}
              >
                View in My Bookings
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                🖨️ Print Voucher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
