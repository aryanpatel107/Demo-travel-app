"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getCarRentalById, getCarRentals, createRealBooking } from "@/lib/moduleDataService";
import type { CarRentalDetail } from "@/data/detailedModuleData";

const LOCATIONS = [
  "Ahmedabad Airport (AMD)",
  "Surat Railway Station / City Center",
  "Vadodara Airport (BDQ)",
  "Rajkot Junction",
  "Dwarka & Somnath Coastal Terminal",
  "Mumbai International Airport (BOM)",
  "Goa Dabolim Airport (GOI)",
  "Langkawi International Airport (LGK)",
];

const TIME_SLOTS = [
  "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM",
  "06:00 PM", "07:00 PM", "08:00 PM", "09:00 PM", "10:00 PM",
];

export default function CarRentalDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const slug = String(params?.slug || "");

  const { branding, primaryColor, defaultCurrency, brandKey } = useAppConfig();
  const { user } = useAuth();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, currency } = useLocalization();

  const [car, setCar] = useState<CarRentalDetail | null>(null);
  const [relatedCars, setRelatedCars] = useState<CarRentalDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Booking Widget State
  const defaultPickupStr = new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0];
  const defaultDropoffStr = new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0];
  const initialPickup = searchParams.get("pickup") || defaultPickupStr;
  const initialDropoff = searchParams.get("dropoff") || defaultDropoffStr;
  const initialLocation = searchParams.get("location") || LOCATIONS[0];

  const [pickupLocation, setPickupLocation] = useState(initialLocation);
  const [dropoffLocation, setDropoffLocation] = useState(initialLocation);
  const [pickupDate, setPickupDate] = useState(initialPickup);
  const [dropoffDate, setDropoffDate] = useState(initialDropoff);
  const [pickupTime, setPickupTime] = useState("10:00 AM");
  const [dropoffTime, setDropoffTime] = useState("10:00 AM");

  // Optional Add-ons
  const [includeChildSeat, setIncludeChildSeat] = useState(false);
  const [includeExtraDriver, setIncludeExtraDriver] = useState(false);
  const [includeGps, setIncludeGps] = useState(false);

  // Guest Info & Modal
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");
  const [driverEmail, setDriverEmail] = useState("");
  const [flightNumber, setFlightNumber] = useState("");
  const [bookingSuccessModal, setBookingSuccessModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [savedBookingData, setSavedBookingData] = useState<any>(null);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    if (user) {
      if (user.name && !driverName) setDriverName(user.name);
      if (user.email && !driverEmail) setDriverEmail(user.email);
    }
  }, [user]);

  const currencySymbol =
    typeof defaultCurrency === "object" && defaultCurrency !== null
      ? defaultCurrency.symbol || "$"
      : "$";

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    getCarRentalById(slug)
      .then((data) => {
        if (isMounted) {
          setCar(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    getCarRentals(brandKey || "travelpro")
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedCars(all.filter((c) => (c.Id || c.id) !== slug).slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [slug, brandKey]);

  // Calculate rental duration in days
  const rentalDays = useMemo(() => {
    try {
      const p = new Date(pickupDate).getTime();
      const d = new Date(dropoffDate).getTime();
      const diff = Math.ceil((d - p) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 1;
    } catch {
      return 3;
    }
  }, [pickupDate, dropoffDate]);

  // Price calculations
  const pricePerDay = Number(car?.PricePerDay ?? car?.pricePerDay ?? 35);
  const baseRentalTotal = pricePerDay * rentalDays;
  const childSeatCost = includeChildSeat ? 5 * rentalDays : 0;
  const extraDriverCost = includeExtraDriver ? 10 : 0;
  const gpsCost = includeGps ? 4 * rentalDays : 0;
  const grandTotal = baseRentalTotal + childSeatCost + extraDriverCost + gpsCost;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4 max-w-6xl mx-auto font-body">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-6" />
        <div className="h-96 w-full bg-slate-200 rounded-3xl animate-pulse mb-8" />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 text-center px-4 font-body">
        <span className="text-5xl">🚘</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Vehicle Not Found</h2>
        <p className="mt-2 text-xs text-slate-500">
          The requested car rental model could not be found or has been reserved.
        </p>
        <Link
          href="/car-rental"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          ← Back to Car Rentals
        </Link>
      </div>
    );
  }

  const id = car.Id || car.id || slug;
  const title = car.Title || car.title || "Rental Vehicle";
  const subtitle = car.Subtitle || car.subtitle || "";
  const category = car.Category || car.category || "Economy";
  const seats = car.Seats ?? car.seats ?? 5;
  const doors = car.Doors ?? car.doors ?? 4;
  const largeBags = car.LargeBags ?? car.largeBags ?? 2;
  const smallBags = car.SmallBags ?? car.smallBags ?? 2;
  const transmission = car.Transmission || car.transmission || "Automatic";
  const fuel = car.FuelType || car.fuelType || "Petrol";
  const mileage = car.Mileage || car.mileage || "Unlimited Mileage";
  const rating = Number(car.Rating ?? car.rating ?? 4.8);
  const reviewsCount = Number(car.ReviewsCount ?? car.reviewsCount ?? 0);
  const deposit = Number(car.SecurityDeposit ?? car.securityDeposit ?? 50);
  const minAge = Number(car.MinimumAge ?? car.minimumAge ?? 21);
  const cancellation = car.CancellationPolicy || car.cancellationPolicy || "Free cancellation up to 48 hours before pickup.";

  const images = car.Images || car.images || [
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
  ];

  const features = car.Features || car.features || [];
  const inclusions = car.Inclusions || car.inclusions || [];
  const requirements = car.Requirements || car.requirements || [];
  const reviews = car.Reviews || car.reviews || [];

  const wish = isWishlisted(id);

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }
    if (!driverName.trim() || !driverPhone.trim()) {
      setBookingError("Please provide the lead driver name and contact phone number.");
      return;
    }
    if (!driverEmail.trim() || !driverEmail.includes("@")) {
      setBookingError("Please provide a valid Email Address for your car rental voucher.");
      return;
    }
    setIsSubmitting(true);
    setBookingError(null);
    try {
      const res = await createRealBooking({
        moduleType: "CARRENTAL",
        itemId: car?.Id || car?.id || slug,
        itemTitle: title,
        itemSubtitle: `${category} • ${transmission} • ${seats} Seats`,
        itemImage: (car?.Images || [])[0] || "",
        brandId: "gujjutours",
        userId: user?.id,
        customerName: driverName.trim(),
        customerEmail: driverEmail.trim(),
        customerPhone: driverPhone.trim(),
        specialRequests: `Pickup: ${pickupLocation} (${pickupTime}), Dropoff: ${dropoffLocation} (${dropoffTime}), Flight: ${flightNumber || "N/A"}`,
        startDate: pickupDate,
        endDate: dropoffDate,
        optionName: `${title} (${rentalDays} Days Rental)`,
        guestsCount: seats,
        adultsCount: 1,
        childrenCount: 0,
        infantsCount: 0,
        clientEstimatedPrice: grandTotal,
        currency: currency || "INR",
        bookingDetailsJson: JSON.stringify({
          vehicle: title,
          category,
          pickupLocation,
          dropoffLocation,
          pickupDate,
          pickupTime,
          dropoffDate,
          dropoffTime,
          rentalDays,
          flightNumber,
          additions: {
            childSeat: includeChildSeat,
            extraDriver: includeExtraDriver,
            gps: includeGps,
          },
        }),
      });
      setSavedBookingData(res);
      setBookingSuccessModal(true);
    } catch (err: any) {
      setBookingError(err?.message || "Failed to confirm vehicle reservation in database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-body pb-24">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/car-rental")}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
              title="Back to Car Rentals"
            >
              <span>←</span>
              <span>Back to Car Rentals</span>
            </button>
            <nav className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
              <Link href="/" className="hover:text-slate-800">
                Home
              </Link>
              <span>/</span>
              <Link href="/car-rental" className="hover:text-slate-800">
                Car Rental
              </Link>
              <span>/</span>
              <span className="font-semibold text-slate-900 truncate max-w-xs">{title}</span>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => {
              toggleItemWishlist({
                id,
                type: "carrental",
                title,
                subtitle,
                image: images[0],
                price: `${currencySymbol} ${pricePerDay}/day`,
                rating,
                link: `/car-rental/${id}`,
                location: "Langkawi, Malaysia",
              });
            }}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm transition-all ${
              wish
                ? "bg-rose-50 text-rose-600 border border-rose-200 font-bold"
                : "border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span className={wish ? "text-rose-500" : "text-slate-400"}>❤️</span>
            <span>{wish ? "Saved to Wishlist" : "Save Vehicle"}</span>
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-6">
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                {category}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                📍 Langkawi, Malaysia
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-2xl bg-white border border-slate-200 px-3 py-2 text-right shadow-sm">
              <div className="flex items-center gap-1 justify-end">
                <span className="text-amber-500 text-sm">★</span>
                <span className="text-sm font-extrabold text-slate-900">{rating.toFixed(1)}</span>
                <span className="text-xs text-slate-400">({reviewsCount} reviews)</span>
              </div>
              <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider block">
                ✓ Verified Fleet
              </span>
            </div>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ========================================================
              LEFT COLUMN (2/3 width): Photos, Specs, Inclusions, Reviews
              ======================================================== */}
          <div className="lg:col-span-2 space-y-8">
            {/* Gallery Card */}
            <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm">
              <div className="relative h-72 sm:h-96 w-full bg-slate-100">
                <img
                  src={images[activeImageIdx] || images[0]}
                  alt={title}
                  className="h-full w-full object-cover transition-all duration-300"
                />
                <div className="absolute top-4 left-4 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                  Photo {activeImageIdx + 1} of {images.length}
                </div>
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex items-center gap-3 p-3 bg-slate-50 border-t border-slate-100 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={img + idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                        activeImageIdx === idx
                          ? "border-[#FF932C] scale-105 shadow-md"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt={`Thumb ${idx + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Vehicle Specs Grid */}
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span>🚘</span> Vehicle Technical Specifications
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[11px] mb-1">Seating</span>
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    👥 {seats} Passengers
                  </span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[11px] mb-1">Luggage Capacity</span>
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    🧳 {largeBags} Big + {smallBags} Small
                  </span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[11px] mb-1">Transmission</span>
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    ⚙️ {transmission}
                  </span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[11px] mb-1">Air Conditioning</span>
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    ❄️ Cold Climate A/C
                  </span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[11px] mb-1">Fuel Type</span>
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    ⛽ {fuel}
                  </span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[11px] mb-1">Mileage Allowance</span>
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    🛣️ {mileage}
                  </span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[11px] mb-1">Driver Age</span>
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    🎂 Min {minAge} Years Old
                  </span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="text-slate-400 block text-[11px] mb-1">Deposit (Refundable)</span>
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    💵 {currencySymbol} {deposit}
                  </span>
                </div>
              </div>
            </div>

            {/* Features & Equipment */}
            {features.length > 0 && (
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <span>✨</span> Vehicle Features & Equipment
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700">
                  {features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <span className="text-[#FF932C] font-bold">✓</span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Free Inclusions & Insurance Coverage */}
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span>🛡️</span> Inclusions & Insurance Protection
              </h3>
              <div className="space-y-3 text-xs sm:text-sm text-slate-700">
                {inclusions.map((inc, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <span className="text-emerald-500 font-bold text-base leading-none">✓</span>
                    <span>{inc}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-2xl bg-orange-50 border border-orange-100 p-4 text-xs text-slate-700">
                <span className="font-bold text-[#CC6C15] block mb-1">Cancellation Policy:</span>
                <p>{cancellation}</p>
              </div>
            </div>

            {/* Rental Requirements */}
            {requirements.length > 0 && (
              <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <span>📋</span> Driver Requirements & Pickup Instructions
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 list-disc list-inside">
                  {requirements.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reviews Section */}
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Customer Reviews</h3>
                  <p className="text-xs text-slate-500">Verified rental customers in Langkawi</p>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 border border-amber-200">
                  <span className="text-amber-500 text-base">★</span>
                  <span className="text-sm font-black text-slate-900">{rating.toFixed(1)}</span>
                  <span className="text-xs text-slate-500">/ 5.0</span>
                </div>
              </div>

              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500 italic">
                  Be the first to review this {title} after your upcoming trip!
                </p>
              ) : (
                <div className="space-y-4 divide-y divide-slate-100">
                  {reviews.map((rv, idx) => (
                    <div key={idx} className="pt-4 first:pt-0">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-slate-800">{rv.AuthorName}</span>
                        <span className="text-slate-400">{rv.Date}</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500 text-xs mb-1">
                        {"★".repeat(Math.round(rv.Rating))}
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-900">{rv.Title}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rv.Comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ========================================================
              RIGHT COLUMN (1/3 width): Interactive Booking Widget
              ======================================================== */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white border border-slate-200 p-6 shadow-xl space-y-6">
              {/* Price Banner */}
              <div className="pb-4 border-b border-slate-100 flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                    Daily Rate
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900">
                      {formatPrice(pricePerDay)}
                    </span>
                    <span className="text-xs text-slate-500">/ day</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 text-xs font-bold">
                    Instant Confirm
                  </span>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleReserve} className="space-y-4">
                {!user && (
                  <div className="rounded-xl bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
                    <span className="text-base leading-none">🔒</span>
                    <div>
                      <p className="font-bold">Login Required</p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Please log in to your Gujju Tours account to reserve this rental vehicle.
                      </p>
                    </div>
                  </div>
                )}
                {/* Pickup Location */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Pickup Location
                  </label>
                  <select
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Return Location */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Return Location
                  </label>
                  <select
                    value={dropoffLocation}
                    onChange={(e) => setDropoffLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dates & Times */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Pickup Date
                    </label>
                    <input
                      type="date"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Pickup Time
                    </label>
                    <select
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Return Date
                    </label>
                    <input
                      type="date"
                      value={dropoffDate}
                      onChange={(e) => setDropoffDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Return Time
                    </label>
                    <select
                      value={dropoffTime}
                      onChange={(e) => setDropoffTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Optional Add-Ons */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Optional Add-ons
                  </span>
                  <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={includeChildSeat}
                        onChange={(e) => setIncludeChildSeat(e.target.checked)}
                        className="rounded text-[#FF932C]"
                      />
                      <span>Child Safety Seat</span>
                    </span>
                    <span className="font-bold text-slate-900">+{currencySymbol} 5/day</span>
                  </label>
                  <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={includeExtraDriver}
                        onChange={(e) => setIncludeExtraDriver(e.target.checked)}
                        className="rounded text-[#FF932C]"
                      />
                      <span>Additional Driver</span>
                    </span>
                    <span className="font-bold text-slate-900">+{currencySymbol} 10 flat</span>
                  </label>
                  <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={includeGps}
                        onChange={(e) => setIncludeGps(e.target.checked)}
                        className="rounded text-[#FF932C]"
                      />
                      <span>GPS Navigation Unit</span>
                    </span>
                    <span className="font-bold text-slate-900">+{currencySymbol} 4/day</span>
                  </label>
                </div>

                {/* Driver Details */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Lead Driver Information
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Full Name (as per Passport / License)"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="tel"
                      required
                      placeholder="WhatsApp / Phone"
                      value={driverPhone}
                      onChange={(e) => setDriverPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Flight No. (Optional)"
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Price Breakdown Calculation */}
                <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>
                      {formatPrice(pricePerDay)} × {rentalDays} {rentalDays === 1 ? "day" : "days"}
                    </span>
                    <span className="font-bold text-slate-900">{formatPrice(baseRentalTotal)}</span>
                  </div>
                  {includeChildSeat && (
                    <div className="flex justify-between">
                      <span>Child Safety Seat</span>
                      <span>+{currencySymbol} {childSeatCost}</span>
                    </div>
                  )}
                  {includeExtraDriver && (
                    <div className="flex justify-between">
                      <span>Additional Driver</span>
                      <span>+{currencySymbol} {extraDriverCost}</span>
                    </div>
                  )}
                  {includeGps && (
                    <div className="flex justify-between">
                      <span>GPS Navigation</span>
                      <span>+{currencySymbol} {gpsCost}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                    <span>Grand Total:</span>
                    <span className="text-base text-[#CC6C15]">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>

                {bookingError && (
                  <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                    ⚠️ {bookingError}
                  </div>
                )}

                {/* Reserve CTA */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl py-3 text-xs sm:text-sm font-bold text-white shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {isSubmitting
                    ? "Reserving Vehicle in Database..."
                    : !user
                    ? "🔒 Sign In to Book with Gujju Tours"
                    : "Reserve Vehicle Now"}
                </button>
                <p className="text-center text-[10px] text-slate-400">
                  🔒 Instant SQL Server Voucher • Pay upon vehicle handover
                </p>
              </form>
            </div>
          </div>
        </div>

        {/* ========================================================
            RELATED VEHICLES SECTION (Same Brand / City Fleet)
            ======================================================== */}
        {relatedCars.length > 0 && (
          <div className="mt-16 border-t border-slate-200 pt-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#FF932C]">
                  More from our fleet
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  Similar Rental Vehicles
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Compare other verified rental options available in {car?.City || "the same destination"}
                </p>
              </div>
              <Link
                href="/car-rental"
                className="text-xs font-bold text-[#FF932C] hover:underline"
              >
                Browse All Vehicles →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedCars.map((relCar) => {
                const relId = relCar.Id || relCar.id || "";
                const relTitle = relCar.Title || relCar.title || "Rental Vehicle";
                const relCategory = relCar.Category || relCar.category || "Economy";
                const relPrice = Number(relCar.PricePerDay || relCar.pricePerDay || 30);
                const relImg = relCar.Images?.[0] || "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80";
                const relSeats = Number(relCar.Seats ?? relCar.seats ?? 5);
                const relTrans = relCar.Transmission || relCar.transmission || "Automatic";
                const relFuel = relCar.FuelType || relCar.fuelType || "Petrol";

                return (
                  <div
                    key={relId}
                    className="group flex flex-col justify-between rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <Link href={`/car-rental/${relId}`} className="block relative">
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
                          <span>{Number(relCar.Rating || relCar.rating || 4.9).toFixed(1)}</span>
                        </span>
                      </div>

                      <div className="p-4">
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-1">
                          {relTitle}
                        </h4>
                        <span className="text-xs text-slate-500 mt-0.5 block truncate">
                          📍 {relCar.City || "Langkawi"}, {relCar.Country || "Malaysia"}
                        </span>

                        <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-600">
                          <span className="rounded bg-slate-50 border border-slate-100 px-2 py-0.5">
                            👥 {relSeats} Seats
                          </span>
                          <span className="rounded bg-slate-50 border border-slate-100 px-2 py-0.5">
                            ⚙️ {relTrans}
                          </span>
                          <span className="rounded bg-slate-50 border border-slate-100 px-2 py-0.5">
                            ⛽ {relFuel.split(" ")[0]}
                          </span>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="text-xs text-slate-400">from </span>
                            <span className="text-base font-extrabold text-slate-900">
                              {formatPrice(relPrice)}
                            </span>
                            <span className="text-xs text-slate-500"> /day</span>
                          </div>
                          <span className="text-xs font-bold text-[#FF932C] group-hover:translate-x-1 transition-transform">
                            View Details →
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
          <span className="text-[11px] text-slate-500 block">Total for {rentalDays} {rentalDays === 1 ? "day" : "days"}</span>
          <span className="text-lg font-black text-[#CC6C15]">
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

      {/* Booking Confirmation Success Modal */}
      {bookingSuccessModal && savedBookingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 text-2xl mx-auto mb-4">
              ✓
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              Reservation Confirmed!
            </h3>
            <p className="text-xs text-slate-600 mt-2">
              Thank you, <strong className="text-slate-800">{driverName}</strong>. Your rental reservation for <strong className="text-slate-800">{title}</strong> is saved in SQL Server database.
            </p>

            <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-left text-xs space-y-1.5 text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-blue-600">{savedBookingData.bookingReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Voucher Number:</span>
                <span className="font-mono font-bold text-emerald-600">{savedBookingData.voucherNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{savedBookingData.bookingStatus}</span>
              </div>
              <div>
                <strong>Vehicle:</strong> {title} ({category})
              </div>
              <div>
                <strong>Pickup:</strong> {pickupLocation} ({pickupDate} at {pickupTime})
              </div>
              <div>
                <strong>Return:</strong> {dropoffLocation} ({dropoffDate} at {dropoffTime})
              </div>
              <div className="border-t border-slate-200 pt-1.5 font-bold flex justify-between">
                <span>Total Amount:</span>
                <span className="text-[#CC6C15]">{formatPrice(savedBookingData.totalPrice || grandTotal)}</span>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Link
                href="/my-bookings"
                className="flex-1 rounded-xl py-2.5 text-xs font-bold text-white shadow-sm transition-transform hover:scale-105 inline-flex items-center justify-center"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Go to My Bookings
              </Link>
              <button
                type="button"
                onClick={() => setBookingSuccessModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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

