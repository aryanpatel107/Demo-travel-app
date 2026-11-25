"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getCarRentals } from "@/lib/moduleDataService";
import type { CarRentalDetail } from "@/data/detailedModuleData";

const CATEGORIES = ["All", "Economy", "Compact", "Sedan", "SUV", "MPV", "Luxury"];

const LOCATIONS = [
  "Langkawi International Airport (LGK)",
  "Kuah Ferry Terminal Jetty",
  "Pantai Cenang Beach Area",
  "Kuah Town Center",
  "Pantai Kok & Telaga Harbor",
  "Tanjung Rhu Luxury Resorts",
  "Kuala Lumpur International Airport (KLIA)",
];

const TECHNO_LOCATIONS = [
  "Edinburgh Airport (EDI)",
  "Dubai Int'l Airport (DXB)",
  "Cairo Int'l Airport (CAI)",
  "Santorini Port & Airport (JTR)",
];

const FAQS = [
  {
    q: "What documents do I need to rent a car in Langkawi?",
    a: "You need a valid driving license (either in English or accompanied by an International Driving Permit), your passport, and a valid credit/debit card for the refundable security deposit.",
  },
  {
    q: "Can I pick up at Langkawi Airport and drop off at Kuah Jetty?",
    a: "Yes! Different pickup and dropoff locations within Langkawi are fully supported with free handover and zero one-way dropoff fees.",
  },
  {
    q: "Is unlimited mileage and insurance included?",
    a: "All TripGoAsia rental vehicles include unlimited mileage across Langkawi Island, Collision Damage Waiver (CDW), and 24/7 roadside assistance.",
  },
  {
    q: "What is the minimum age to rent a car?",
    a: "The standard minimum driver age is 21 years old with at least 1 year of driving experience. Luxury models require the driver to be 25 years or older.",
  },
  {
    q: "What is the fuel policy?",
    a: "We operate on a fair same-to-same fuel policy. Pick up the vehicle with a given fuel level and return it with the same level.",
  },
];

export default function CarRentalListingPage() {
  const router = useRouter();
  const { branding, primaryColor, brandKey, defaultCurrency } = useAppConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, t } = useLocalization();
  const isTechnoheaven = brandKey === "mytravel";
  const locationsList = isTechnoheaven ? TECHNO_LOCATIONS : LOCATIONS;

  const [cars, setCars] = useState<CarRentalDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState(
    isTechnoheaven ? TECHNO_LOCATIONS[0] : LOCATIONS[0]
  );
  const [pickupDate, setPickupDate] = useState("2026-11-05");
  const [dropoffDate, setDropoffDate] = useState("2026-11-08");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recommended");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#FF932C";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get("destination") || sp.get("search") || "";
    if (q.trim()) setSearchQuery(q.trim());
  }, []);

  const currencySymbol =
    typeof defaultCurrency === "object" && defaultCurrency !== null
      ? defaultCurrency.symbol || "$"
      : "$";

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

  useEffect(() => {
    let isMounted = true;
    getCarRentals(brandKey || "travelpro")
      .then((data) => {
        if (isMounted) {
          setCars(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [brandKey]);

  const filteredCars = useMemo(() => {
    let list = cars.filter((c) => {
      // Category filter
      if (selectedCategory !== "All") {
        const cat = (c.Category || c.category || "").toLowerCase();
        if (cat !== selectedCategory.toLowerCase()) return false;
      }
      // Text search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const title = (c.Title || c.title || "").toLowerCase();
        const subtitle = (c.Subtitle || c.subtitle || "").toLowerCase();
        const city = (c.City || c.city || "").toLowerCase();
        const country = (c.Country || "").toLowerCase();
        const location = (c.Location || c.location || "").toLowerCase();
        return (
          title.includes(q) ||
          subtitle.includes(q) ||
          city.includes(q) ||
          country.includes(q) ||
          location.includes(q)
        );
      }
      return true;
    });

    // Sorting
    if (sortBy === "price-low") {
      list.sort(
        (a, b) =>
          Number(a.PricePerDay ?? a.pricePerDay ?? 0) -
          Number(b.PricePerDay ?? b.pricePerDay ?? 0)
      );
    } else if (sortBy === "price-high") {
      list.sort(
        (a, b) =>
          Number(b.PricePerDay ?? b.pricePerDay ?? 0) -
          Number(a.PricePerDay ?? a.pricePerDay ?? 0)
      );
    } else if (sortBy === "rating") {
      list.sort(
        (a, b) =>
          Number(b.Rating ?? b.rating ?? 0) - Number(a.Rating ?? a.rating ?? 0)
      );
    }

    return list;
  }, [cars, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50 font-body pb-24">
      {/* ========================================================
          1) HERO BANNER & SEARCH COMPONENT
          ======================================================== */}
      <div className="relative bg-[#171717] text-white pt-10 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Breadcrumbs */}
          <nav className="text-xs text-slate-400 mb-4 flex items-center gap-2">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-slate-200 font-semibold">Car Rental</span>
          </nav>

          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
            <div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white shadow-sm mb-3"
                style={{ backgroundColor: resolvedPrimary }}
              >
                <span>🚘</span>{" "}
                {isTechnoheaven
                  ? "Technoheaven Global Self-Drive Fleet"
                  : "Self-Drive Car Hire in Malaysia"}
              </span>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                {isTechnoheaven
                  ? "Rent A Car Worldwide"
                  : "Rent A Car in Langkawi & Malaysia"}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                {isTechnoheaven
                  ? "Explore iconic routes across Scotland, Europe, and the Middle East at your own pace. Instant confirmation, unlimited mileage, and flexible pickup."
                  : "Explore the lush geoparks, hidden waterfalls, and sandy bays of Langkawi at your own pace. Instant booking, unlimited mileage, free delivery, and zero deposit deduction on return."}
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400 shrink-0">
              <span className="flex items-center gap-1">
                <span className="text-[#FF932C]">✓</span> Free Cancellation
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <span className="text-[#FF932C]">✓</span> Unlimited km
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <span className="text-[#FF932C]">✓</span> CDW Included
              </span>
            </div>
          </div>

          {/* Search Box Card */}
          <div className="mt-8 rounded-2xl bg-white p-4 sm:p-6 shadow-xl text-slate-800">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Pickup Location */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Pickup & Return Location
                </label>
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                >
                  {locationsList.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pickup Date */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Dropoff Date */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Return Date
                </label>
                <input
                  type="date"
                  value={dropoffDate}
                  onChange={(e) => setDropoffDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Search Keyword */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Vehicle Model Search
                </label>
                <input
                  type="text"
                  placeholder="e.g. Myvi, Axia, Innova, SUV..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:border-[#FF932C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">Rental Duration:</span>
                <span className="rounded-md bg-orange-50 text-[#FF932C] px-2 py-0.5 font-bold">
                  {rentalDays} {rentalDays === 1 ? "Day" : "Days"}
                </span>
                <span className="text-slate-400 hidden sm:inline">
                  ({pickupDate} to {dropoffDate})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-500">Need airport delivery?</span>
                <span className="font-semibold text-slate-800">Free meet & greet included</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          2) CATEGORY TABS & FILTER TOOLBAR
          ======================================================== */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all shrink-0 ${
                  selectedCategory === cat
                    ? "text-white shadow-sm"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                }`}
                style={
                  selectedCategory === cat
                    ? { backgroundColor: resolvedPrimary }
                    : undefined
                }
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-500 font-medium">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
            >
              <option value="recommended">Recommended</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Customer Rated</option>
            </select>
          </div>
        </div>

        {/* Results Counter */}
        <div className="pt-4 flex items-center justify-between text-xs text-slate-600">
          <p>
            Showing <span className="font-bold text-slate-900">{filteredCars.length}</span> rental vehicles in Langkawi
          </p>
          <span className="text-slate-400">All prices include CDW & taxes</span>
        </div>

        {/* ========================================================
            3) CAR RENTAL INVENTORY GRID
            ======================================================== */}
        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-96 rounded-2xl bg-white border border-slate-200 p-4 shadow-sm animate-pulse"
              />
            ))}
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="mt-12 text-center py-16 bg-white rounded-3xl border border-slate-200 p-6">
            <span className="text-5xl">🚘</span>
            <h3 className="mt-3 text-lg font-bold text-slate-800">
              No vehicles found matching your criteria
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Try selecting another category or clearing your search term.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCars.map((car) => {
              const id = car.Id || car.id || "";
              const title = car.Title || car.title || "Rental Car";
              const subtitle = car.Subtitle || car.subtitle || "";
              const category = car.Category || car.category || "Standard";
              const seats = car.Seats ?? car.seats ?? 5;
              const bags = car.LargeBags ?? car.largeBags ?? 2;
              const transmission = car.Transmission || car.transmission || "Automatic";
              const fuel = car.FuelType || car.fuelType || "Petrol";
              const pricePerDay = Number(car.PricePerDay ?? car.pricePerDay ?? 35);
              const totalPrice = pricePerDay * rentalDays;
              const rating = Number(car.Rating ?? car.rating ?? 4.8);
              const reviewsCount = Number(car.ReviewsCount ?? car.reviewsCount ?? 0);
              const badge = car.Badge || car.badge || "";
              const images = car.Images || car.images || [];
              const mainImage = images[0] || "";

              const wish = isWishlisted(id);

              return (
                <div
                  key={id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Image Container with Badges */}
                  <div className="relative h-52 w-full overflow-hidden bg-slate-100 block">
                    <Link href={`/car-rental/${id}`}>
                      {mainImage ? (
                        <img
                          src={mainImage}
                          alt={title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center p-4 text-center">
                          <span className="text-3xl mb-1">🚗</span>
                          <span className="text-xs font-semibold text-slate-200">{title}</span>
                        </div>
                      )}
                    </Link>

                    {/* Category Pill */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
                      <span className="rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm shadow-sm">
                        {category}
                      </span>
                      {badge && (
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm"
                          style={{ backgroundColor: resolvedPrimary }}
                        >
                          {badge}
                        </span>
                      )}
                    </div>

                    {/* Wishlist Heart Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleItemWishlist({
                          id,
                          type: "carrental",
                          title,
                          subtitle,
                          image: mainImage,
                          price: `${currencySymbol} ${pricePerDay}/day`,
                          rating,
                          link: `/car-rental/${id}`,
                          location: "Langkawi, Malaysia",
                        });
                      }}
                      className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all ${
                        wish
                          ? "bg-rose-500 text-white"
                          : "bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500"
                      }`}
                      title={wish ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill={wish ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                        />
                      </svg>
                    </button>

                    {/* Rating Pill */}
                    <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-2 py-0.5 text-xs font-bold text-slate-900 shadow-md backdrop-blur-sm flex items-center gap-1">
                      <span className="text-amber-500">★</span>
                      <span>{rating.toFixed(1)}</span>
                      {reviewsCount > 0 && (
                        <span className="text-slate-400 font-normal">({reviewsCount})</span>
                      )}
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <Link
                      href={`/car-rental/${id}`}
                      className="text-base font-bold text-slate-900 hover:text-[#CC6C15] transition-colors"
                    >
                      {title}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-1">
                      {subtitle || "Clean, air-conditioned verified rental vehicle in Langkawi"}
                    </p>

                    {/* Specs Grid */}
                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] font-medium text-slate-700 border border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">👥</span>
                        <span>{seats} Seats</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">🧳</span>
                        <span>{bags} Bags</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">⚙️</span>
                        <span className="truncate">{transmission}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">❄️</span>
                        <span>A/C</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">⛽</span>
                        <span className="truncate">{fuel.split(" ")[0]}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">🛣️</span>
                        <span>Unlimited</span>
                      </div>
                    </div>

                    {/* Free Inclusions list */}
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-md bg-emerald-50 text-emerald-700 px-2 py-0.5 font-semibold">
                        ✓ Free Cancellation
                      </span>
                      <span className="rounded-md bg-blue-50 text-blue-700 px-2 py-0.5 font-semibold">
                        ✓ CDW Included
                      </span>
                      <span className="rounded-md bg-slate-100 text-slate-600 px-2 py-0.5 font-medium">
                        ✓ Airport Handover
                      </span>
                    </div>

                    {/* Pricing & CTA Footer */}
                    <div className="mt-auto pt-4 flex items-end justify-between border-t border-slate-100">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                          Daily Rate
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-xl font-black text-slate-900">
                            {formatPrice(pricePerDay)}
                          </span>
                          <span className="text-xs text-slate-500">/ day</span>
                        </div>
                        {rentalDays > 1 && (
                          <span className="text-[11px] text-slate-500 font-medium block">
                            Total: <strong className="text-slate-700">{formatPrice(totalPrice)}</strong> for {rentalDays} days
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/car-rental/${id}?pickup=${pickupDate}&dropoff=${dropoffDate}&location=${encodeURIComponent(
                            selectedLocation
                          )}`}
                          className="rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-transform hover:scale-105"
                          style={{ backgroundColor: resolvedPrimary }}
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ========================================================
            4) FREQUENTLY ASKED QUESTIONS SECTION
            ======================================================== */}
        <div className="mt-16 rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-10 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span
              className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Need Assistance?
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Frequently Asked Questions About Car Rental
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isTechnoheaven
                ? "Everything you need to know about renting self-drive vehicles with Technoheaven."
                : "Everything you need to know about driving and renting cars in Langkawi with TripGoAsia."}
            </p>
          </div>

          <div className="divide-y divide-slate-100 max-w-3xl mx-auto">
            {FAQS.map((faq, idx) => {
              const isOpen = expandedFaq === idx;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between text-left text-sm sm:text-base font-bold text-slate-800 hover:text-[#CC6C15] transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="text-lg text-slate-400 font-normal ml-3">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed pl-1">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Contact Banner */}
          <div className="mt-8 rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <h4 className="text-sm font-bold text-slate-900">
                Have specific rental requirements or large groups?
              </h4>
              <p className="text-xs text-slate-500">
                Our Langkawi fleet specialists are available 24/7 on WhatsApp & Phone.
              </p>
            </div>
            <a
              href="tel:+60174969786"
              className="rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 shrink-0"
              style={{ backgroundColor: resolvedPrimary }}
            >
              📞 Call +6017 496 9786
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

