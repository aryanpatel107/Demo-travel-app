"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getCruiseById, createRealBooking } from "@/lib/moduleDataService";

export default function CruiseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || "");
  const { branding, primaryColor } = useAppConfig();
  const { user } = useAuth();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice, currency } = useLocalization();

  const [cruise, setCruise] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCabin, setSelectedCabin] = useState<any | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Booking form state
  const defaultSail = new Date(Date.now() + 86400000 * 20).toISOString().split("T")[0];
  const [sailDate, setSailDate] = useState(defaultSail);
  const [guestCount, setGuestCount] = useState(2);
  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [savedBookingData, setSavedBookingData] = useState<any | null>(null);
  const [bookingSuccessModal, setBookingSuccessModal] = useState(false);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    if (user) {
      if (user.name && !passengerName) setPassengerName(user.name);
      if (user.email && !passengerEmail) setPassengerEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    getCruiseById(slug)
      .then((data) => {
        if (isMounted) {
          setCruise(data);
          const cabins = data?.CabinTypes || [];
          if (cabins.length > 0) {
            setSelectedCabin(cabins[0]);
          }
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
      <div className="min-h-screen bg-slate-50 py-16 px-4 max-w-6xl mx-auto font-body">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-6" />
        <div className="h-96 w-full bg-slate-200 rounded-3xl animate-pulse mb-8" />
      </div>
    );
  }

  if (!cruise) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 text-center px-4 font-body">
        <span className="text-5xl">⚓</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Cruise Voyage Not Found</h2>
        <p className="mt-2 text-xs text-slate-500">The requested sailing could not be loaded or has been rescheduled.</p>
        <Link
          href="/cruises"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          ← Back to All Cruises
        </Link>
      </div>
    );
  }

  const id = cruise.Id || cruise.id || slug;
  const wish = isWishlisted(id);
  const images = cruise.Images && cruise.Images.length > 0 ? cruise.Images : [
    "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1200&q=80",
  ];
  const cabins = cruise.CabinTypes || [];
  const itinerary = cruise.Itinerary || [];
  const pricePerPerson = Number(selectedCabin?.PricePerPerson || cruise.PriceFrom || 25000);
  const grandTotal = pricePerPerson * guestCount;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }
    if (!passengerName.trim() || !passengerPhone.trim()) {
      setBookingError("Please provide the primary passenger full name and contact phone number.");
      return;
    }
    if (!passengerEmail.trim() || !passengerEmail.includes("@")) {
      setBookingError("Please provide a valid Email Address for your cruise ticket voucher.");
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const res = await createRealBooking({
        moduleType: "CRUISE",
        itemId: id,
        itemTitle: cruise.Title,
        itemSubtitle: `${cruise.ShipName} • ${cruise.DeparturePort} (${cruise.DurationNights} Nights)`,
        itemImage: images[0] || "",
        brandId: "gujjutours",
        userId: user?.id,
        customerName: passengerName.trim(),
        customerEmail: passengerEmail.trim(),
        customerPhone: passengerPhone.trim(),
        specialRequests: `Cabin: ${selectedCabin?.Name || "Standard"}, Sailing Date: ${sailDate}. ${specialRequests}`,
        startDate: sailDate,
        optionName: `${selectedCabin?.Name || "Oceanview Cabin"} (${guestCount} Guests)`,
        guestsCount: guestCount,
        adultsCount: guestCount,
        childrenCount: 0,
        infantsCount: 0,
        clientEstimatedPrice: grandTotal,
        currency: currency || "INR",
        bookingDetailsJson: JSON.stringify({
          ship: cruise.ShipName,
          port: cruise.DeparturePort,
          destination: cruise.Destination,
          cabinType: selectedCabin?.Name,
          durationNights: cruise.DurationNights,
          guestsCount: guestCount,
          sailDate,
        }),
      });

      setSavedBookingData(res);
      setBookingSuccessModal(true);
    } catch (err: any) {
      setBookingError(err?.message || "Failed to confirm cruise sailing in database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-body pb-24">
      {/* Top Breadcrumbs */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/cruises")}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors shadow-sm"
            >
              <span>←</span>
              <span>Back to Cruises</span>
            </button>
            <nav className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
              <Link href="/" className="hover:text-slate-800">Home</Link>
              <span>/</span>
              <Link href="/cruises" className="hover:text-slate-800">Cruises</Link>
              <span>/</span>
              <span className="text-slate-900 font-semibold truncate max-w-xs">{cruise.Title}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toggleItemWishlist({
                  id,
                  type: "tour",
                  title: cruise.Title,
                  subtitle: `${cruise.ShipName} • ${cruise.DeparturePort}`,
                  image: images[0],
                  price: `${cruise.Currency || "₹"} ${Number(cruise.PriceFrom || 0).toLocaleString()}`,
                  rating: cruise.Rating,
                  link: `/cruises/${slug}`,
                })
              }
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold shadow-sm ${wish ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
            >
              <span>{wish ? "❤️" : "🤍"}</span>
              <span className="hidden sm:inline">{wish ? "Saved" : "Save Cruise"}</span>
            </button>
            <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700 border border-sky-100">
              {cruise.DurationNights} Nights • {cruise.CruiseLine}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-sky-900 px-2.5 py-0.5 text-xs font-bold text-white">
                ⚓ {cruise.ShipName}
              </span>
              <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                {cruise.Badge || "Luxury All-Inclusive"}
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              {cruise.Title}
            </h1>
            <p className="mt-1 flex items-center gap-2 text-xs sm:text-sm text-slate-500">
              <span>📍 Departs from: <strong className="text-slate-800">{cruise.DeparturePort}</strong></span>
              <span>•</span>
              <span>Destination: <strong className="text-slate-800">{cruise.Destination}</strong></span>
            </p>
          </div>

          <div className="text-left md:text-right">
            <span className="text-xs uppercase font-bold text-slate-400 block">Starting Fare</span>
            <span className="text-3xl font-black text-slate-900">
              {formatPrice(cruise.PriceFrom || 0)}
            </span>
            <span className="text-xs text-slate-500 block">/ person + all meals</span>
          </div>
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-3xl overflow-hidden shadow-lg border border-slate-200">
          <div className="md:col-span-2 relative h-72 sm:h-96">
            <img
              src={images[activeImageIdx] || images[0]}
              alt={cruise.Title}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-1 gap-2 p-2 bg-slate-900/5">
            {images.slice(0, 3).map((img: string, idx: number) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`relative h-28 sm:h-32 w-full rounded-2xl overflow-hidden border-2 transition ${activeImageIdx === idx ? "border-sky-500 ring-2 ring-sky-300" : "border-transparent opacity-80 hover:opacity-100"
                  }`}
              >
                <img src={img} alt="Gallery" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Itinerary, Cabins & Inclusions */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview */}
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Voyage Overview</h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {cruise.Subtitle || "Embark on an unforgettable voyage featuring oceanview luxury staterooms, world-class fine dining, Broadway-style nightly theatre productions, multi-deck swimming pools, and scenic port excursions."}
              </p>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-xl">🚢</span>
                  <div className="font-bold text-slate-900 mt-1">{cruise.ShipName}</div>
                  <div className="text-[10px] text-slate-400">Cruise Vessel</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-xl">🌙</span>
                  <div className="font-bold text-slate-900 mt-1">{cruise.DurationNights} Nights</div>
                  <div className="text-[10px] text-slate-400">Sailing Duration</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-xl">⚓</span>
                  <div className="font-bold text-slate-900 mt-1">{cruise.DeparturePort}</div>
                  <div className="text-[10px] text-slate-400">Embarkation Port</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-xl">🍽️</span>
                  <div className="font-bold text-slate-900 mt-1">Full Board</div>
                  <div className="text-[10px] text-slate-400">All Meals Included</div>
                </div>
              </div>
            </div>

            {/* Select Cabin Type */}
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Choose Stateroom / Cabin Category</h2>
                <span className="text-xs text-slate-500">{cabins.length} Categories Available</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {cabins.map((cabin: any) => {
                  const isSelected = selectedCabin?.Id === cabin.Id || selectedCabin?.Name === cabin.Name;
                  return (
                    <div
                      key={cabin.Id || cabin.Name}
                      onClick={() => setSelectedCabin(cabin)}
                      className={`cursor-pointer rounded-2xl border p-4 transition-all ${isSelected
                        ? "border-sky-500 bg-sky-50/50 ring-2 ring-sky-400 shadow-md"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                        }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{cabin.Name}</h4>
                          <span className="text-[11px] text-slate-500">{cabin.Occupancy} • Deck {cabin.Deck}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-extrabold text-sm text-sky-700">
                            {formatPrice(cabin.PricePerPerson || 0)}
                          </span>
                          <span className="text-[10px] text-slate-400 block">/ guest</span>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(cabin.Amenities || []).map((amen: string, idx: number) => (
                          <span key={idx} className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            ✓ {amen}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Day by Day Port Itinerary */}
            {itinerary.length > 0 && (
              <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Port-to-Port Sailing Itinerary</h2>
                <div className="space-y-4">
                  {itinerary.map((day: any, idx: number) => (
                    <div key={idx} className="flex gap-4 items-start border-l-2 border-sky-400 pl-4 py-1">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-xs font-bold text-sky-800">
                        D{day.Day}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{day.Port}</span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            Arr: {day.Arrive} • Dep: {day.Depart}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{day.Activity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Booking Widget */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs uppercase font-bold text-slate-400">Selected Stateroom</span>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-sm font-extrabold text-slate-800">
                    {selectedCabin?.Name || "Standard Cabin"}
                  </span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-900">
                      {formatPrice(selectedCabin?.PricePerPerson || cruise.PriceFrom || 0)}
                    </span>
                    <span className="text-xs text-slate-400 block">/ guest</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleBookingSubmit} className="mt-5 space-y-3.5">
                {!user && (
                  <div className="rounded-xl bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200 flex items-start gap-2">
                    <span className="text-base leading-none">🔒</span>
                    <div>
                      <p className="font-bold">Login Required</p>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Please log in to your Gujju Tours account to book this cruise.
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
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Sailing Date
                  </label>
                  <input
                    type="date"
                    required
                    value={sailDate}
                    onChange={(e) => setSailDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Number of Guests
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                      className="h-8 w-8 rounded-lg border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-slate-900">{guestCount} Guests</span>
                    <button
                      type="button"
                      onClick={() => setGuestCount(guestCount + 1)}
                      className="h-8 w-8 rounded-lg border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Primary Passenger Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="As shown in Passport"
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="passenger@example.com"
                    value={passengerEmail}
                    onChange={(e) => setPassengerEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    WhatsApp Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 9875095616"
                    value={passengerPhone}
                    onChange={(e) => setPassengerPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-100">
                  <div className="flex justify-between py-1">
                    <span>Cabin Fare ({guestCount} Guests)</span>
                    <span className="font-semibold">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 text-slate-500">
                    <span>Port Taxes & Gratuities</span>
                    <span className="font-semibold">Included</span>
                  </div>
                  <div className="mt-2 border-t border-slate-200 pt-2 flex justify-between font-bold text-slate-900 text-sm">
                    <span>Total Cruise Fare</span>
                    <span className="text-sky-800">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {isSubmitting
                    ? "Confirming Cabin with Cruise Line..."
                    : !user
                    ? "🔒 Sign In to Book with Gujju Tours"
                    : "Book Cruise Cabin Now"}
                </button>
              </form>

              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-medium text-slate-500">
                <span>🔒 Secure SSL Reservation</span>
                <span>•</span>
                <span>⚡ Real SQL Server Persistence</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {bookingSuccessModal && savedBookingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-3 text-xl font-black text-slate-900">Cruise Voyage Confirmed!</h3>
            <p className="mt-1 text-xs text-slate-500">
              Your cabin reservation for <span className="font-bold text-slate-800">{passengerName}</span> on{" "}
              <span className="font-bold text-slate-800">{cruise.ShipName}</span> is saved in SQL Server database.
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-left text-xs text-slate-700 border border-slate-200 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-blue-600">{savedBookingData.bookingReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Voucher / Boarding Pass:</span>
                <span className="font-mono font-bold text-emerald-600">{savedBookingData.voucherNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{savedBookingData.bookingStatus}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold">
                <span>Total Amount:</span>
                <span>{formatPrice(savedBookingData.totalPrice || grandTotal)}</span>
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
