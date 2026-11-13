"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { getRestaurantById, getRestaurants, createRealBooking } from "@/lib/moduleDataService";
import type { RestaurantDetail } from "@/data/detailedModuleData";

export default function RestaurantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || "");
  const { branding, primaryColor, brandKey } = useAppConfig();
  const isTechnoheaven = brandKey === "mytravel";
  const { user } = useAuth();

  const [restaurant, setRestaurant] = useState<RestaurantDetail | null>(null);
  const [relatedRestaurants, setRelatedRestaurants] = useState<RestaurantDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const todayStr = new Date().toISOString().split("T")[0];
  const [diningDate, setDiningDate] = useState(todayStr);
  const [diningTime, setDiningTime] = useState("8:00 PM");
  const [guestsCount, setGuestsCount] = useState(4);
  const [specialCare, setSpecialCare] = useState("Strict Jain (No Root Veg)");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [reservationModal, setReservationModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [savedBookingData, setSavedBookingData] = useState<any>(null);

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
    getRestaurantById(slug)
      .then((data) => {
        if (isMounted) {
          setRestaurant(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    getRestaurants(brandKey || undefined)
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedRestaurants(all.filter((r) => (r.Id || r.id) !== slug).slice(0, 3));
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

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 text-center px-4">
        <span className="text-5xl">🍽️</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Restaurant Not Found</h2>
        <Link
          href="/restaurants"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Back to Restaurants
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(restaurant.Id || slug);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top Breadcrumbs with dedicated Back button */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/restaurants")}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
              title="Back to Restaurants"
            >
              <span>←</span>
              <span>Back to Restaurants</span>
            </button>
            <nav className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
              <Link href="/" className="hover:text-slate-800">Home</Link>
              <span>/</span>
              <Link href="/restaurants" className="hover:text-slate-800">Restaurants</Link>
              <span>/</span>
              <span className="text-slate-900 font-semibold truncate max-w-xs">{restaurant.Name}</span>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toggleItemWishlist({
                  id: restaurant.Id || slug,
                  type: "restaurant",
                  title: restaurant.Name,
                  subtitle: `${restaurant.Cuisine} • ${restaurant.City}`,
                  image: (restaurant.Images || (restaurant as any).images || [])[0] || "",
                  price: restaurant.PriceLevel,
                  rating: restaurant.Rating,
                  link: `/restaurants/${slug}`,
                  badge: "Pure Veg & Jain",
                  location: restaurant.City,
                })
              }
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-all shadow-sm ${
                wishlisted
                  ? "border-rose-200 bg-rose-50 text-rose-600 font-bold"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>{wishlisted ? "❤️" : "🤍"}</span>
              <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save to Wishlist"}</span>
            </button>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              {restaurant.PriceLevel} • {restaurant.Cuisine}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                {restaurant.PriceLevel}
              </span>
              <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                ★ {Number(restaurant.Rating ?? (restaurant as any).rating ?? 4.8).toFixed(1)} ({restaurant.ReviewsCount ?? (restaurant as any).reviewsCount ?? 0} diners)
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              {restaurant.Name}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              📍 {restaurant.Address}, {restaurant.City}, {restaurant.Country} • 🕒 {restaurant.OpeningHours}
            </p>
          </div>

          {restaurant.Phone && (
            <div className="text-right">
              <span className="text-xs text-slate-400 font-semibold block uppercase">Direct Reservation Desk</span>
              <div className="text-xl font-black text-slate-900">
                📞 {restaurant.Phone}
              </div>
            </div>
          )}
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden bg-slate-200 shadow-sm">
          <div className="md:col-span-3 h-[320px] sm:h-[440px] relative overflow-hidden bg-slate-900">
            <Image
              src={restaurant.Images[activeImageIndex] || restaurant.Images[0]}
              alt={restaurant.Name}
              fill
              className="object-cover transition-all duration-300"
              sizes="(max-width: 768px) 100vw, 75vw"
              priority
            />
            <div className="absolute bottom-4 left-4 rounded-xl bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              Photo {activeImageIndex + 1} of {restaurant.Images.length}
            </div>
          </div>
          {restaurant.Images.length > 1 && (
            <div className="hidden md:flex flex-col gap-3 h-[440px] overflow-y-auto pr-1">
              {restaurant.Images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative h-[100px] w-full rounded-2xl overflow-hidden transition-all ${
                    activeImageIndex === idx ? "ring-4 ring-offset-2 ring-emerald-600 scale-[0.98]" : "opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image src={imgUrl} alt={`Restaurant thumb ${idx + 1}`} fill className="object-cover" sizes="200px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content & Sticky Reservation Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Dining Highlights & Features */}
            {restaurant.Features && restaurant.Features.length > 0 && (
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 mb-3">Dietary Care & Special Features</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {restaurant.Features.map((f, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 rounded-xl bg-emerald-50/70 p-3 text-xs font-bold text-emerald-900 border border-emerald-100">
                      <span className="text-emerald-600 text-sm">🌱</span>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Menu Highlights */}
            {restaurant.MenuHighlights && restaurant.MenuHighlights.length > 0 && (
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Popular Chef Specials & Menu Highlights</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {restaurant.MenuHighlights.map((dish, idx) => (
                    <div key={idx} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                        🍲
                      </span>
                      <span className="text-xs font-bold text-slate-800">{dish}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            {restaurant.Reviews && restaurant.Reviews.length > 0 && (
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Diner Reviews</h2>
                <div className="space-y-3">
                  {restaurant.Reviews.map((rev, idx) => (
                    <div key={idx} className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{rev.AuthorName} {rev.AuthorLocation ? `(${rev.AuthorLocation})` : ""}</span>
                        <span className="text-amber-500 text-xs">{"★".repeat(rev.Rating)}</span>
                      </div>
                      <h5 className="mt-1 text-xs font-bold text-slate-800">{rev.Title}</h5>
                      <p className="mt-0.5 text-xs text-slate-600">{rev.Comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Table Reservation Form */}
          <div id="booking-card-restaurants" className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <span className="text-xs uppercase font-bold text-slate-400">Reserve a Table</span>
              <div className="mt-2 flex items-baseline justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-800">Priority Seating</span>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                  Free Table Booking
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

                  if (!guestName.trim() || !guestPhone.trim()) {
                    setBookingError("Please provide Guest Name and Contact Mobile Number.");
                    return;
                  }
                  if (!guestEmail.trim() || !guestEmail.includes("@")) {
                    setBookingError("Please provide a valid Email Address for table confirmation.");
                    return;
                  }
                  setIsSubmitting(true);
                  setBookingError(null);
                  try {
                    const priceForTwo = Number((restaurant as any).PriceForTwo ?? (restaurant as any).priceForTwo ?? 1000);
                    const pricePerPerson = Math.round(priceForTwo / 2);
                    const totalEstimate = pricePerPerson * guestsCount;
                    const res = await createRealBooking({
                      moduleType: "RESTAURANT",
                      itemId: restaurant.Id || slug,
                      itemTitle: restaurant.Name,
                      itemSubtitle: `${restaurant.Cuisine} • ${restaurant.City}`,
                      itemImage: ((restaurant as any).Images || [])[0] || "",
                      brandId: (branding as any)?.brandKey || "wanderly",
                      userId: user?.id,
                      customerName: guestName.trim(),
                      customerEmail: guestEmail.trim(),
                      customerPhone: guestPhone.trim(),
                      specialRequests: `Dietary: ${specialCare}, Time: ${diningTime}`,
                      startDate: diningDate,
                      optionName: `Table for ${guestsCount} Guests (${diningTime})`,
                      guestsCount: guestsCount,
                      adultsCount: guestsCount,
                      childrenCount: 0,
                      infantsCount: 0,
                      clientEstimatedPrice: 0,
                      currency: (restaurant as any).Currency || "INR",
                      bookingDetailsJson: JSON.stringify({
                        restaurantName: restaurant.Name,
                        city: restaurant.City,
                        diningDate,
                        diningTime,
                        specialCare,
                        guestsCount,
                        estimatedSpend: totalEstimate,
                      }),
                    });
                    setSavedBookingData(res);
                    setReservationModal(true);
                  } catch (err: any) {
                    setBookingError(err?.message || "Failed to reserve table in database.");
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
                        Please log in to your {branding.name || "account"} to reserve a table.
                      </p>
                    </div>
                  </div>
                )}

                {bookingError && (
                  <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                    ⚠️ {bookingError}
                  </div>
                )}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={diningDate}
                    onChange={(e) => setDiningDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Time Slot</label>
                  <select
                    value={diningTime}
                    onChange={(e) => setDiningTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  >
                    <option value="12:30 PM (Lunch)">12:30 PM (Lunch)</option>
                    <option value="1:30 PM (Lunch)">1:30 PM (Lunch)</option>
                    <option value="7:30 PM (Dinner)">7:30 PM (Dinner)</option>
                    <option value="8:00 PM (Dinner)">8:00 PM (Dinner)</option>
                    <option value="9:00 PM (Dinner)">9:00 PM (Dinner)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Party Size</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setGuestsCount(Math.max(1, guestsCount - 1))}
                      className="h-9 w-9 rounded-xl bg-slate-100 font-bold text-slate-700"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold text-slate-900">{guestsCount} Diners</span>
                    <button
                      type="button"
                      onClick={() => setGuestsCount(guestsCount + 1)}
                      className="h-9 w-9 rounded-xl bg-slate-100 font-bold text-slate-700"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Dietary Care</label>
                  <select
                    value={specialCare}
                    onChange={(e) => setSpecialCare(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  >
                    <option value="Strict Jain (No Root Veg)">Strict Jain (No Root Veg)</option>
                    <option value="Pure Vegetarian (North/South Indian)">Pure Vegetarian</option>
                    <option value="Gujarati Kathiyawadi Spices">Gujarati Spices</option>
                    <option value="Vegan Care">Vegan Care</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Guest Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aryan Patel"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. guest@example.com"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">WhatsApp Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02] disabled:opacity-50"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {isSubmitting
                    ? "Confirming Table..."
                    : !user
                    ? `🔒 Sign In to Reserve with ${branding.name || "Us"}`
                    : "Reserve Table Now"}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Related Restaurants Section (Dynamic from SQL Server) */}
        {relatedRestaurants.length > 0 && (
          <div className="mt-16 pt-10 border-t border-slate-200">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  Pure Veg & Jain Dining
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-1">
                  Other Recommended Pure Veg Restaurants
                </h2>
              </div>
              <Link
                href="/restaurants"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors"
              >
                <span>View All Restaurants</span>
                <span>→</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedRestaurants.map((rel) => {
                const relImg =
                  rel.Images?.[0] ||
                  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80";
                const p2 = (rel as any).PriceForTwo ?? (rel as any).priceForTwo ?? 1200;

                return (
                  <Link
                    key={rel.Id || rel.id}
                    href={`/restaurants/${rel.Id || rel.id}`}
                    className="group flex flex-col rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                      <Image
                        src={relImg}
                        alt={rel.Name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      <div className="absolute top-3 left-3 rounded-full bg-slate-900/80 backdrop-blur-sm px-3 py-1 text-[11px] font-bold text-white">
                        📍 {rel.City}
                      </div>
                      <div className="absolute top-3 right-3 rounded-full bg-emerald-500 text-white px-2.5 py-0.5 text-[10px] font-bold">
                        ★ {rel.Rating || 4.8}
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-emerald-600 block">
                          {rel.Cuisine}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-1 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                          {rel.Name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {(rel as any).Description || rel.Address}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-medium">Avg for two</span>
                          <span className="text-base font-black text-slate-900">
                            ₹{p2.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <span
                          className="rounded-xl px-3 py-1.5 text-xs font-bold text-white shadow-sm"
                          style={{ backgroundColor: resolvedPrimary }}
                        >
                          Book Table →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Mobile Floating Sticky Action Bar */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] border-t border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              Table Reservation
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-emerald-600">
                Free Booking
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                ({guestsCount} Guests)
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!user) {
                const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
                router.push(`/login?returnUrl=${returnUrl}`);
                return;
              }
              const el = document.getElementById("booking-card-restaurants");
              if (el) {
                el.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="rounded-xl px-6 py-3 text-xs font-extrabold text-white shadow-lg shadow-emerald-500/20 active:scale-95 transition-transform"
            style={{ backgroundColor: resolvedPrimary }}
          >
            {!user ? "Sign In to Book" : "Reserve Table Now"}
          </button>
        </div>

        {/* Bottom Return to Listings */}
        <div className="mt-12 text-center pt-8 border-t border-slate-200">
          <button
            type="button"
            onClick={() => router.push("/restaurants")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900 transition-all"
          >
            <span>←</span>
            <span>Back to All Indian Dining & Restaurants</span>
          </button>
        </div>
      </div>

      {reservationModal && savedBookingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-3 text-xl font-black text-slate-900">Table Reserved!</h3>
            <p className="mt-1 text-xs text-slate-500">
              Table for {guestsCount} guests at <span className="font-bold text-slate-800">{restaurant.Name}</span> on {diningDate} at {diningTime} has been {isTechnoheaven ? "confirmed" : "registered in SQL Server"} for {guestName}! Dietary note: <strong className="text-emerald-700">{specialCare}</strong> forwarded to head chef.
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-left text-xs text-slate-700 border border-slate-200 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-blue-600">{savedBookingData.bookingReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Voucher / Table Slip:</span>
                <span className="font-mono font-bold text-emerald-600">{savedBookingData.voucherNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{savedBookingData.bookingStatus}</span>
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
                onClick={() => setReservationModal(false)}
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

