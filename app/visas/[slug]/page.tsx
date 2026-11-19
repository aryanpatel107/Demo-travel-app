"use client";
import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";
import { DetailGallery } from "@/components/detail/DetailGallery";
import { DetailTopBar } from "@/components/detail/DetailTopBar";

import { useEffect, useState, useMemo, Suspense } from "react";
import { useParams, useRouter , useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { getVisaById, getVisas, createRealBooking } from "@/lib/moduleDataService";
import type { VisaDetail, VisaTypeDetail } from "@/data/detailedModuleData";

function VisaDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentModule = normalizeModuleKey(searchParams?.get("module")) || "VISA";

  const slug = String(params?.slug || "");
  const { branding, primaryColor, brandKey } = useAppConfig();
  const isTechnoheaven = brandKey === "mytravel";
  const { user } = useAuth();
  const { formatPrice, currency } = useLocalization();

  const [visa, setVisa] = useState<VisaDetail | null>(null);
    const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<VisaTypeDetail | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const defaultTravelDate = new Date(Date.now() + 86400000 * 14).toISOString().split("T")[0];
  const minTravelDate = new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0];
  const [travelDate, setTravelDate] = useState(defaultTravelDate);
  const [phone, setPhone] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [successModal, setSuccessModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [savedBookingData, setSavedBookingData] = useState<any>(null);

  useEffect(() => {
    if (user) {
      if (user.name && !applicantName) setApplicantName(user.name);
      if (user.email && !applicantEmail) setApplicantEmail(user.email);
    }
  }, [user]);

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    getVisaById(slug)
      .then((data) => {
        if (isMounted) {
          setVisa(data);
          if (data && data.VisaTypes.length > 0) {
            setSelectedType(data.VisaTypes[0]);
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
  }, [slug, brandKey]);

  const galleryImages = useMemo(() => {
    if (!visa) return [];
    if ((visa as any).Images && (visa as any).Images.length > 0) return (visa as any).Images;
    if (visa.HeroImage) return [visa.HeroImage];
    return [];
  }, [visa, slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4 max-w-6xl mx-auto">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-6" />
        <div className="h-96 w-full bg-slate-200 rounded-3xl animate-pulse mb-8" />
      </div>
    );
  }

  if (!visa) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 text-center px-4">
        <span className="text-5xl">🛂</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Visa Service Not Found</h2>
        <Link
          href="/visas"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Back to Visas
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(visa.Id || slug);
  const lowestPrice = visa.VisaTypes && visa.VisaTypes.length > 0
    ? Math.min(...visa.VisaTypes.map((v) => Number(v.Fees || 0)))
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top Breadcrumb with dedicated Back button */}
      {/* Shared DetailTopBar */}
      <DetailTopBar
        moduleKey={currentModule}
        itemTitle={`${visa.Country} Tourist eVisa`}
        chip={
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
            {visa.SuccessRate || (visa as any).successRate || "99.4%"} Approval Rate
          </span>
        }
        rightAction={
          <button
            type="button"
            onClick={() =>
              toggleItemWishlist({
                id: visa.Id || slug,
                type: "visa",
                title: `${visa.Country} Tourist eVisa`,
                subtitle: `${selectedType?.ProcessingTime || "Fast Track"} • ${visa.SuccessRate}% Success`,
                image: galleryImages[0] || visa.HeroImage,
                price: `${selectedType?.Currency || "₹"} ${lowestPrice.toLocaleString()}`,
                rating: 4.9,
                link: `/visas/${slug}`,
                badge: "eVisa Assistance",
                location: visa.Country,
              })
            }
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-all shadow-sm ${wishlisted ? "border-rose-200 bg-rose-50 text-rose-600 font-bold" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
          >
            <span>{wishlisted ? "❤️" : "🤍"}</span>
            <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save"}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Unified Deduplicated Gallery */}
        <DetailGallery
          images={galleryImages}
          mainImage={galleryImages[0] || visa.HeroImage}
          title={visa.Title || `${visa.Country} Tourist eVisa`}
          badge="Official E-Visa Assistance"
        />

        {/* Key Specifications Grid */}
        <div id="visa-key-specs" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">⏱️</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Processing Time</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{selectedType?.ProcessingTime || "24 to 72 Hours"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">📅</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Max Stay</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{selectedType?.StayDuration || "30 Days"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">🛂</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Entry Mode</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{selectedType?.EntryType || "Single Entry"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-xl text-purple-600">📄</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Submission</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">100% Online Paperless</strong>
            </div>
          </div>
        </div>


        {/* Content & Sticky Form */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Visa Types Selector */}
            {visa.VisaTypes && visa.VisaTypes.length > 0 && (
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Select Visa Category</h2>
                <div className="space-y-3">
                  {visa.VisaTypes.map((vt) => {
                    const isSelected = selectedType?.Name === vt.Name;
                    return (
                      <div
                        key={vt.Name}
                        onClick={() => setSelectedType(vt)}
                        className={`cursor-pointer rounded-2xl border p-4 sm:p-5 transition-all ${isSelected
                          ? "border-blue-600 bg-blue-50/30 ring-2 ring-blue-600/20"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-base font-bold text-slate-900">{vt.Name}</h3>
                            <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500">
                              <span>⏱ Processing: <strong className="text-slate-800">{vt.ProcessingTime}</strong></span>
                              <span>•</span>
                              <span>Stay: <strong className="text-slate-800">{vt.StayDuration}</strong></span>
                              <span>•</span>
                              <span>Validity: <strong className="text-slate-800">{vt.Validity}</strong></span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-black text-slate-900">
                              {formatPrice(vt.Fees ?? (vt as any).fees ?? 0)}
                            </span>
                            <span className="text-xs text-slate-400 block">Govt + Service Fee</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Documents Required */}
            {visa.DocumentsRequired && visa.DocumentsRequired.length > 0 && (
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Required Documents Checklist</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {visa.DocumentsRequired.map((doc, idx) => (
                    <div key={idx} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700 border border-slate-100">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold shrink-0">
                        📄
                      </span>
                      <span>{doc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FAQs Accordion */}
            {visa.Faqs && visa.Faqs.length > 0 && (
              <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
                <div className="space-y-3">
                  {visa.Faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={idx} className="rounded-xl border border-slate-200 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between p-4 text-left font-bold text-xs sm:text-sm text-slate-900 bg-slate-50/50 hover:bg-slate-100 transition-colors"
                        >
                          <span>{faq.Question}</span>
                          <span className="text-slate-400">{isOpen ? "▲" : "▼"}</span>
                        </button>
                        {isOpen && (
                          <div className="p-4 text-xs text-slate-600 bg-white border-t border-slate-100 leading-relaxed">
                            {faq.Answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Application Form */}
          <div id="booking-card-visas" className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <span className="text-xs uppercase font-bold text-slate-400">Apply E-Visa Online</span>
              <div className="mt-2 flex items-baseline justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-800">{selectedType?.Name}</span>
                <span className="text-2xl font-black text-slate-900">
                  {formatPrice(selectedType?.Fees ?? (selectedType as any)?.fees ?? 0)}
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

                  if (!applicantName.trim() || !passportNumber.trim() || !phone.trim()) {
                    setBookingError("Please provide Applicant Full Name, Passport Number, and WhatsApp Mobile.");
                    return;
                  }
                  if (!applicantEmail.trim() || !applicantEmail.includes("@")) {
                    setBookingError("Please enter a valid Email Address for your visa acknowledgment.");
                    return;
                  }
                  setIsSubmitting(true);
                  setBookingError(null);
                  try {
                    const feeEst = Number(selectedType?.Fees ?? (selectedType as any)?.fees ?? 0);
                    const res = await createRealBooking({
                      moduleType: "VISA",
                      itemId: visa.Id || slug,
                      itemTitle: `${visa.Country} Tourist Visa`,
                      itemSubtitle: `${selectedType?.Name || "Standard Visa"} • ${selectedType?.ProcessingTime || "3-5 Working Days"}`,
                      itemImage: visa.HeroImage || (visa as any).Images?.[0] || (visa as any).images?.[0] || "",
                      brandId: (branding as any)?.brandKey || "wanderly",
                      userId: user?.id,
                      customerName: applicantName.trim(),
                      customerEmail: applicantEmail.trim(),
                      customerPhone: phone.trim(),
                      specialRequests: `Passport: ${passportNumber.trim().toUpperCase()}, Entry Type: ${selectedType?.EntryType || "Single Entry"}`,
                      startDate: travelDate,
                      optionName: selectedType?.Name || "Tourist E-Visa",
                      guestsCount: 1,
                      adultsCount: 1,
                      childrenCount: 0,
                      infantsCount: 0,
                      clientEstimatedPrice: feeEst,
                      currency: currency || "INR",
                      bookingDetailsJson: JSON.stringify({
                        country: visa.Country,
                        visaType: selectedType?.Name,
                        passportNumber: passportNumber.trim().toUpperCase(),
                        travelDate,
                        validity: selectedType?.Validity,
                      }),
                    });
                    setSavedBookingData(res);
                    setSuccessModal(true);
                  } catch (err: any) {
                    setBookingError(err?.message || "Failed to submit visa application to database.");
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
                        Please log in to your {branding.name || "account"} to apply for a tourist visa.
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
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Applicant Name</label>
                  <input
                    type="text"
                    required
                    placeholder="As shown in Passport"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Email Address (For Visa Updates)</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. applicant@example.com"
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Passport Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Z1234567"
                    value={passportNumber}
                    onChange={(e) => setPassportNumber(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Expected Travel Date</label>
                  <input
                    type="date"
                    required
                    min={minTravelDate}
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">WhatsApp Mobile</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs border border-slate-100 flex justify-between font-bold text-slate-900">
                  <span>Total Application Fee</span>
                  <span>{formatPrice(selectedType?.Fees ?? (selectedType as any)?.fees ?? 0)}</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02] disabled:opacity-50"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {isSubmitting
                    ? "Submitting Application..."
                    : !user
                      ? `🔒 Sign In to Apply with ${branding.name || "Us"}`
                      : "Submit Visa Application"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Floating Sticky Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] border-t border-slate-200 flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Application Fee
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-slate-900">
              {formatPrice(selectedType?.Fees ?? (selectedType as any)?.fees ?? 0)}
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              ({selectedType?.Name || "Standard"})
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
            const el = document.getElementById("booking-card-visas");
            if (el) {
              el.scrollIntoView({ behavior: "smooth" });
            }
          }}
          className="rounded-xl px-6 py-3 text-xs font-extrabold text-white shadow-lg shadow-blue-500/20 active:scale-95 transition-transform"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {!user ? "Sign In to Apply" : "Apply E-Visa Now"}
        </button>
      </div>

      {/* Bottom Back Navigation Button */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-12 text-center">
        <button
          type="button"
          onClick={() => handleDetailBack(router, currentModule)}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition hover:scale-105 active:scale-95"
        >
          <span>←</span>
          <span>Back to All Tourist Visas</span>
        </button>
      </div>

      {successModal && savedBookingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-3 text-xl font-black text-slate-900">Visa Application Submitted!</h3>
            <p className="mt-1 text-xs text-slate-500">
              Application for <span className="font-bold text-slate-800">{applicantName}</span> ({selectedType?.Name}) is {isTechnoheaven ? "submitted and confirmed." : "recorded in SQL Server database."}
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-left text-xs text-slate-700 border border-slate-200 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Reference:</span>
                <span className="font-mono font-bold text-blue-600">{savedBookingData.bookingReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Voucher / Tracking No:</span>
                <span className="font-mono font-bold text-emerald-600">{savedBookingData.voucherNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">{savedBookingData.bookingStatus}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold">
                <span>Total Fee:</span>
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
                onClick={() => setSuccessModal(false)}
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

export default function VisaDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 py-16 px-4 max-w-6xl mx-auto"><div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-6" /><div className="h-96 w-full bg-slate-200 rounded-3xl animate-pulse" /></div>}>
      <VisaDetailPageContent />
    </Suspense>
  );
}
