"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getHotelById, getHotels, createRealBooking } from "@/lib/moduleDataService";
import type { HotelDetail, RoomType } from "@/data/detailedModuleData";

export default function HotelDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || "");
  const { branding, primaryColor, brandKey } = useAppConfig();
  const isTechnoheaven = brandKey === "mytravel";
  const portalBrandName = isTechnoheaven ? "Technoheaven" : "Gujju Tours";
  const { user } = useAuth();
  const { formatPrice, currency } = useLocalization();

  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [relatedHotels, setRelatedHotels] = useState<HotelDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
  const [bookingSuccessModal, setBookingSuccessModal] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBookingData, setConfirmedBookingData] = useState<any>(null);

  // Real Hotel booking variables
  const todayStr = new Date().toISOString().split("T")[0];
  const defaultCheckOut = new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0];
  const [checkInDate, setCheckInDate] = useState(todayStr);
  const [checkOutDate, setCheckOutDate] = useState(defaultCheckOut);
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [roomsCount, setRoomsCount] = useState(1);
  const [mealPlan, setMealPlan] = useState("Room Only");
  const [specialRequests, setSpecialRequests] = useState("");

  const nights = useMemo(() => {
    if (!checkInDate || !checkOutDate) return 1;
    const d1 = new Date(checkInDate);
    const d2 = new Date(checkOutDate);
    const diff = Math.round((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24));
    return diff > 0 ? diff : 1;
  }, [checkInDate, checkOutDate]);

  useEffect(() => {
    if (user) {
      if (user.name && !guestName) setGuestName(user.name);
      if (user.email && !guestEmail) setGuestEmail(user.email);
    }
  }, [user]);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    getHotelById(slug)
      .then((data) => {
        if (isMounted) {
          setHotel(data);
          const rooms = data?.RoomTypes || (data as any)?.roomTypes || [];
          if (rooms.length > 0) {
            setSelectedRoom(rooms[0]);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    getHotels(brandKey || "wanderly")
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedHotels(all.filter((h) => (h.Id || h.id) !== slug).slice(0, 3));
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-32 bg-slate-200 rounded-2xl animate-pulse" />
            <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
          </div>
          <div className="h-80 bg-slate-200 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 text-center px-4">
        <span className="text-5xl">🏨</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Hotel Not Found</h2>
        <p className="mt-2 text-sm text-slate-500">The hotel you are looking for does not exist or has been moved.</p>
        <Link
          href="/hotels"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Back to Hotels
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(hotel.Id || slug);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top Breadcrumb Nav with dedicated Back button */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/hotels")}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
              title="Back to Hotels"
            >
              <span>←</span>
              <span>Back to Hotels</span>
            </button>
            <nav className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
              <Link href="/" className="hover:text-slate-800 transition-colors">Home</Link>
              <span>/</span>
              <Link href="/hotels" className="hover:text-slate-800 transition-colors">Hotels</Link>
              <span>/</span>
              <span className="text-slate-900 font-semibold truncate max-w-xs">{hotel.Name}</span>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toggleItemWishlist({
                  id: hotel.Id || slug,
                  type: "hotel",
                  title: hotel.Name,
                  subtitle: `${hotel.City}, ${hotel.Country}`,
                  image: (hotel.Images || [])[0] || "",
                  price: `${hotel.Currency || "₹"} ${Number(hotel.PriceFrom || 0).toLocaleString()}`,
                  rating: hotel.Rating,
                  link: `/hotels/${slug}`,
                  badge: hotel.Badge || hotel.StarRating,
                  location: `${hotel.City}, ${hotel.Country}`,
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
              {hotel.PropertyCategory} • {hotel.StarRating}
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
                {hotel.StarRating}
              </span>
              <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                {hotel.Badge || "Verified Stay"}
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              {hotel.Name}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-xs sm:text-sm text-slate-500">
              <span>📍 {hotel.Address}, {hotel.City}, {hotel.Country}</span>
              {hotel.Latitude && hotel.Longitude ? (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="text-blue-600 font-medium">GPS: {hotel.Latitude}, {hotel.Longitude}</span>
                </>
              ) : null}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-xs text-slate-400 font-semibold block uppercase">Price from</span>
              <div className="text-2xl font-black text-slate-900">
                {formatPrice(hotel.PriceFrom ?? (hotel as any).priceFrom ?? 0)}
                <span className="text-xs font-normal text-slate-500"> / night</span>
              </div>
            </div>
            <a
              href="#room-selection"
              className="rounded-xl px-5 py-3 text-sm font-bold text-white shadow-md transition-all hover:scale-105"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Select Room
            </a>
          </div>
        </div>

        {/* 4 to 6 Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden bg-slate-200 shadow-sm">
          {/* Main Large Image */}
          <div className="md:col-span-3 h-[320px] sm:h-[440px] relative overflow-hidden bg-slate-900">
            <Image
              src={hotel.Images[activeImageIndex] || hotel.Images[0]}
              alt={hotel.Name}
              fill
              className="object-cover transition-all duration-300"
              sizes="(max-width: 1024px) 100vw, 75vw"
              priority
            />
            <div className="absolute bottom-4 left-4 z-10 rounded-xl bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              Photo {activeImageIndex + 1} of {hotel.Images.length}
            </div>
          </div>

          {/* Thumbnails Column */}
          <div className="hidden md:flex flex-col gap-3 h-[440px] overflow-y-auto pr-1">
            {hotel.Images.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative h-[100px] w-full rounded-2xl overflow-hidden transition-all ${activeImageIndex === idx
                  ? "ring-4 ring-offset-2 ring-blue-600 scale-[0.98]"
                  : "opacity-75 hover:opacity-100"
                  }`}
              >
                <Image
                  src={imgUrl}
                  alt={`${hotel.Name} thumb ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes="200px"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Horizontal Thumbnail Slider */}
        <div className="flex md:hidden gap-2 overflow-x-auto py-2 no-scrollbar">
          {hotel.Images.map((imgUrl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveImageIndex(idx)}
              className={`relative h-16 w-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${activeImageIndex === idx ? "border-blue-600 scale-95" : "border-transparent opacity-80"
                }`}
            >
              <Image
                src={imgUrl}
                alt={`${hotel.Name} mobile thumb ${idx + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>

        {/* Main Grid: Content (Left) & Booking Sticky Sidebar (Right) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Details Column (2 Cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview & Key Highlights */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">About {hotel.Name}</h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {hotel.Description}
              </p>

              {/* Check-In / Check-Out */}
              <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-100">
                <div>
                  <span className="text-xs font-semibold text-slate-400 block uppercase">Check-in</span>
                  <span className="text-sm font-bold text-slate-800">From {hotel.CheckInTime}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400 block uppercase">Check-out</span>
                  <span className="text-sm font-bold text-slate-800">Until {hotel.CheckOutTime}</span>
                </div>
              </div>
            </div>

            {/* Hotel Amenities */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Property Amenities</h2>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(hotel.Amenities || (hotel as any).amenities || []).map((amenity: string, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-100"
                  >
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Room Types Selector */}
            <div id="room-selection" className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Available Room Types</h2>
                <span className="text-xs font-semibold text-slate-400">
                  {(hotel.RoomTypes || (hotel as any).roomTypes || []).length} types available
                </span>
              </div>

              <div className="space-y-4">
                {(hotel.RoomTypes || (hotel as any).roomTypes || []).map((room) => {
                  const isSelected = selectedRoom?.Name === room.Name;
                  return (
                    <div
                      key={room.Name}
                      onClick={() => setSelectedRoom(room)}
                      className={`cursor-pointer rounded-2xl border p-4 sm:p-5 transition-all ${isSelected
                        ? "border-blue-600 bg-blue-50/30 ring-2 ring-blue-600/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                        }`}
                    >
                      <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative h-28 w-full sm:w-36 rounded-xl overflow-hidden shrink-0">
                          <Image
                            src={room.ImageUrl || hotel.Images[0]}
                            alt={room.Name}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, 144px"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-base font-bold text-slate-900">{room.Name}</h3>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {room.Occupancy} • {room.Bedding} • {room.Size}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-lg font-black text-slate-900">
                                {formatPrice(room.PricePerNight ?? (room as any).pricePerNight ?? 0)}
                              </span>
                              <span className="text-xs text-slate-500 block">per night</span>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                              ✓ {room.CancellationRule}
                            </span>
                            {room.Amenities &&
                              room.Amenities.map((ra, ridx) => (
                                <span key={ridx} className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600">
                                  {ra}
                                </span>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Policies */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Hotel Policies & Guidelines</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {(hotel.Policies || (hotel as any).policies || []).map((p: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Guest Reviews Summary */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Guest Reviews & Ratings</h2>
                <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1 text-sm font-bold text-amber-800">
                  <span>★</span>
                  <span>{Number(hotel.Rating ?? (hotel as any).rating ?? 4.8).toFixed(1)} / 5.0</span>
                  <span className="text-slate-400 font-normal">({hotel.ReviewsCount ?? (hotel as any).reviewsCount ?? 0} reviews)</span>
                </div>
              </div>

              <div className="space-y-4 mt-6">
                {(hotel.Reviews || (hotel as any).reviews || []).map((rev: any, idx: number) => (
                  <div key={idx} className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white">
                          {rev.AuthorName[0]}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{rev.AuthorName}</span>
                            {rev.IsVerified && (
                              <span className="text-[10px] text-emerald-600 font-bold">✓ Verified Guest</span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400">{rev.AuthorLocation} • {rev.Date}</span>
                        </div>
                      </div>
                      <div className="flex text-amber-400 text-xs">
                        {"★".repeat(rev.Rating)}
                      </div>
                    </div>
                    <h4 className="mt-2 text-xs font-bold text-slate-800">{rev.Title}</h4>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{rev.Comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Booking Widget */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs uppercase font-bold text-slate-400">Selected Option</span>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-sm font-extrabold text-slate-800">
                    {selectedRoom?.Name || "Standard Room"}
                  </span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-900">
                      {formatPrice(selectedRoom?.PricePerNight || hotel.PriceFrom || 0)}
                    </span>
                    <span className="text-xs text-slate-400 block">/ night</span>
                  </div>
                </div>
              </div>

              {/* Booking Quick Form */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!user) {
                    const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
                    router.push(`/login?returnUrl=${returnUrl}`);
                    return;
                  }

                  if (!guestName.trim() || !guestPhone.trim()) {
                    setBookingError("Please provide your Full Name and Contact Mobile Number.");
                    return;
                  }
                  if (!guestEmail.trim() || !guestEmail.includes("@")) {
                    setBookingError("Please enter a valid Email Address for your booking confirmation voucher.");
                    return;
                  }
                  if (new Date(checkOutDate) <= new Date(checkInDate)) {
                    setBookingError("Check-out date must be strictly after check-in date.");
                    return;
                  }

                  setIsSubmittingBooking(true);
                  setBookingError(null);
                  try {
                    const nightlyRate = Number(selectedRoom?.PricePerNight || hotel.PriceFrom || 0);
                    const basePriceCalc = nightlyRate * nights * roomsCount;
                    const taxCalc = Math.round(basePriceCalc * 0.12);
                    const totalCalc = basePriceCalc + taxCalc;

                    const bookingPayload = {
                      moduleType: "HOTEL",
                      itemId: hotel.Id || slug,
                      itemTitle: hotel.Name,
                      itemSubtitle: `${hotel.City}, ${hotel.Country}`,
                      itemImage: (hotel.Images || [])[0] || "",
                      brandId: brandKey || "wanderly",
                      userId: user?.id,
                      customerName: guestName.trim(),
                      customerEmail: guestEmail.trim(),
                      customerPhone: guestPhone.trim(),
                      specialRequests: `Rooms: ${roomsCount}, Meal: ${mealPlan}. ${specialRequests}`,
                      optionName: `${selectedRoom?.Name || "Deluxe Room"} (${mealPlan})`,
                      guestsCount: adultsCount + childrenCount,
                      adultsCount: adultsCount,
                      childrenCount: childrenCount,
                      infantsCount: 0,
                      clientEstimatedPrice: totalCalc,
                      currency: currency || "INR",
                      startDate: checkInDate,
                      endDate: checkOutDate,
                      bookingDetailsJson: JSON.stringify({
                        city: hotel.City,
                        country: hotel.Country,
                        roomType: selectedRoom?.Name || "Standard",
                        nights: nights,
                        rooms: roomsCount,
                        mealPlan: mealPlan,
                      }),
                    };
                    const res = await createRealBooking(bookingPayload);
                    setConfirmedBookingData(res);
                    setBookingSuccessModal(true);
                  } catch (err: any) {
                    setBookingError(err?.message || "Failed to book hotel in database. Please try again.");
                  } finally {
                    setIsSubmittingBooking(false);
                  }
                }}
                className="mt-5 space-y-3.5"
              >
                {bookingError && (
                  <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                    ⚠️ {bookingError}
                  </div>
                )}

                {!user && (
                  <div className="rounded-xl bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
                    <span className="text-base leading-none">🔒</span>
                    <div>
                      <p className="font-bold">Login Required</p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Please log in to your {portalBrandName} account to confirm this reservation.
                      </p>
                    </div>
                  </div>
                )}

                {/* Stay Dates */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Check-In Date
                    </label>
                    <input
                      type="date"
                      required
                      min={todayStr}
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Check-Out Date
                    </label>
                    <input
                      type="date"
                      required
                      min={checkInDate || todayStr}
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Guests & Rooms */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Adults
                    </label>
                    <select
                      value={adultsCount}
                      onChange={(e) => setAdultsCount(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs text-slate-800 bg-white"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? "Adult" : "Adults"}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Children
                    </label>
                    <select
                      value={childrenCount}
                      onChange={(e) => setChildrenCount(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs text-slate-800 bg-white"
                    >
                      {[0, 1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>{n} Kids</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Rooms
                    </label>
                    <select
                      value={roomsCount}
                      onChange={(e) => setRoomsCount(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs text-slate-800 bg-white"
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? "Room" : "Rooms"}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Meal Plan */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Meal Preference
                  </label>
                  <select
                    value={mealPlan}
                    onChange={(e) => setMealPlan(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white"
                  >
                    <option value="Room Only (EP)">Room Only (EP)</option>
                    <option value="With Breakfast (CP)">With Daily Breakfast (CP)</option>
                    <option value="Pure Veg & Jain Meal Package">Pure Veg & Jain Meal Plan (MAP)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Lead Guest Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aryan Patel"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Email Address (For Official Voucher)
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. aryan@example.com"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Mobile / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder={branding.phone || "+91 98750 95616"}
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Price Breakdown Calculation */}
                {(() => {
                  const nightlyRate = Number(selectedRoom?.PricePerNight || hotel.PriceFrom || 0);
                  const subTotal = nightlyRate * nights * roomsCount;
                  const gst = Math.round(subTotal * 0.12);
                  const total = subTotal + gst;
                  const curr = selectedRoom?.Currency || hotel.Currency || "INR";

                  return (
                    <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 border border-slate-200 space-y-1.5">
                      <div className="flex justify-between">
                        <span>Stay Duration</span>
                        <span className="font-semibold text-slate-800">{nights} {nights === 1 ? "Night" : "Nights"} ({roomsCount} Room)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Room Rate ({nights}N × {formatPrice(nightlyRate)})</span>
                        <span className="font-semibold text-slate-800">{formatPrice(subTotal)}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Hospitality GST (12%)</span>
                        <span className="font-semibold">{formatPrice(gst)}</span>
                      </div>
                      <div className="mt-2 border-t border-slate-200 pt-2 flex justify-between font-bold text-slate-900 text-sm">
                        <span>Total Due</span>
                        <span style={{ color: resolvedPrimary }}>{formatPrice(total)}</span>
                      </div>
                    </div>
                  );
                })()}

                <button
                  type="submit"
                  disabled={isSubmittingBooking}
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {isSubmittingBooking
                    ? isTechnoheaven
                      ? "Confirming Reservation..."
                      : "Saving to SQL Database..."
                    : !user
                      ? `🔒 Sign In to Book with ${portalBrandName}`
                      : isTechnoheaven
                        ? "Confirm Hotel Booking"
                        : "Confirm & Save Hotel Booking"}
                </button>
              </form>

              {!isTechnoheaven && (
                <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-medium text-slate-500">
                  <span>🔒 256-bit Secure Reservation</span>
                  <span>•</span>
                  <span>⚡ Instant Voucher</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================
            RELATED HOTELS SECTION
            ======================================================== */}
        {relatedHotels.length > 0 && (
          <div className="mt-16 border-t border-slate-200 pt-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#2882c5]">
                  More Stays in Destination
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  Similar Hotels & Resorts
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Explore other handpicked stays in {hotel?.City || "the same destination"}
                </p>
              </div>
              <Link
                href="/hotels"
                className="text-xs font-bold text-[#2882c5] hover:underline"
              >
                Browse All Hotels →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedHotels.map((relHotel) => {
                const relId = relHotel.Id;
                const relName = relHotel.Name || "Luxury Hotel";
                const relPrice = Number(relHotel.PriceFrom || 0);
                const relImg = relHotel.Images?.[0] || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80";
                const relStars = relHotel.StarRating || "4★";
                const relBadge = relHotel.Badge || "Verified Stay";

                return (
                  <div
                    key={relId}
                    className="group flex flex-col justify-between rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <Link href={`/hotels/${relId}`} className="block relative">
                      <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                        <Image
                          src={relImg}
                          alt={relName}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase backdrop-blur-sm">
                          {relStars} · {relBadge}
                        </span>
                        <span className="absolute top-3 right-3 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1">
                          <span className="text-amber-500">★</span>
                          <span>{Number(relHotel.Rating || 4.8).toFixed(1)}</span>
                        </span>
                      </div>

                      <div className="p-4">
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {relName}
                        </h4>
                        <span className="text-xs text-slate-500 mt-0.5 block truncate">
                          📍 {relHotel.City || "Dubai"}, {relHotel.Country || "UAE"}
                        </span>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="text-xs text-slate-400">from </span>
                            <span className="text-base font-extrabold text-slate-900">
                              {formatPrice(relPrice)}
                            </span>
                            <span className="text-xs text-slate-500"> /night</span>
                          </div>
                          <span className="text-xs font-bold text-[#2882c5] group-hover:translate-x-1 transition-transform">
                            View Rooms →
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
          <span className="text-[11px] text-slate-500 block">{nights} {nights === 1 ? "Night" : "Nights"} Stay</span>
          <span className="text-lg font-black text-blue-700">
            {formatPrice(Number(selectedRoom?.PricePerNight || hotel?.PriceFrom || 0) * nights * roomsCount)}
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
          Book Room
        </button>
      </div>

      {/* Bottom Back Navigation Button */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-12 text-center">
        <button
          type="button"
          onClick={() => router.push("/hotels")}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition hover:scale-105 active:scale-95"
        >
          <span>←</span>
          <span>Back to All Hotels & Stays</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {bookingSuccessModal && confirmedBookingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-3 text-xl font-black text-slate-900">Hotel Booking Confirmed!</h3>
            <p className="mt-1 text-xs text-slate-500">
              Your stay at <span className="font-bold text-slate-800">{hotel.Name}</span> ({selectedRoom?.Name || "Standard Room"}) is confirmed{isTechnoheaven ? " with instant digital voucher." : " in SQL Server database."}
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-left text-xs text-slate-700 border border-slate-200 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-blue-600">{confirmedBookingData.bookingReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Official Voucher:</span>
                <span className="font-mono font-bold text-emerald-600">{confirmedBookingData.voucherNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{confirmedBookingData.bookingStatus}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold">
                <span>Total Amount:</span>
                <span>{formatPrice(confirmedBookingData.totalPrice || 0)}</span>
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
                className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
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

