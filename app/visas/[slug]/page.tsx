"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { getVisaById } from "@/lib/moduleDataService";
import type { VisaDetail, VisaTypeDetail } from "@/data/detailedModuleData";

export default function VisaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || "");
  const { branding, primaryColor } = useAppConfig();

  const [visa, setVisa] = useState<VisaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<VisaTypeDetail | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [travelDate, setTravelDate] = useState("2026-11-15");
  const [phone, setPhone] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [successModal, setSuccessModal] = useState(false);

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
  }, [slug]);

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
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/visas")}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
              title="Back to Visas"
            >
              <span>←</span>
              <span>Back to Visas</span>
            </button>
            <nav className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500">
              <Link href="/" className="hover:text-slate-800">Home</Link>
              <span>/</span>
              <Link href="/visas" className="hover:text-slate-800">Visas</Link>
              <span>/</span>
              <span className="text-slate-900 font-semibold truncate max-w-xs">{visa.Country}</span>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toggleItemWishlist({
                  id: visa.Id || slug,
                  type: "visa",
                  title: `${visa.Country} Tourist eVisa`,
                  subtitle: `${selectedType?.ProcessingTime || "Fast Track"} • ${visa.SuccessRate}% Success`,
                  image: visa.HeroImage || "https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=800&q=80",
                  price: `${selectedType?.Currency || "₹"} ${lowestPrice.toLocaleString()}`,
                  rating: 4.9,
                  link: `/visas/${slug}`,
                  badge: "eVisa Assistance",
                  location: visa.Country,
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
              {visa.SuccessRate || (visa as any).successRate || "99.4%"} Visa Approval Guarantee
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Hero Section */}
        <div className="relative h-[280px] sm:h-[360px] rounded-3xl overflow-hidden bg-slate-900">
          <img src={visa.HeroImage} alt={visa.Country} className="h-full w-full object-cover brightness-[0.75]" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white max-w-2xl">
            <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              Official E-Visa Assistance
            </span>
            <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight">
              {visa.Title}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-200 line-clamp-2">
              {visa.Description}
            </p>
          </div>
        </div>

        {/* Content & Sticky Form */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Visa Types Selector */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Select Visa Category</h2>
              <div className="space-y-3">
                {visa.VisaTypes.map((vt) => {
                  const isSelected = selectedType?.Name === vt.Name;
                  return (
                    <div
                      key={vt.Name}
                      onClick={() => setSelectedType(vt)}
                      className={`cursor-pointer rounded-2xl border p-4 sm:p-5 transition-all ${
                        isSelected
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
                            {vt.Currency || "₹"} {Number(vt.Fees ?? (vt as any).fees ?? 0).toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-400 block">Govt + Service Fee</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Documents Required */}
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

            {/* FAQs Accordion */}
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
          </div>

          {/* Sticky Application Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <span className="text-xs uppercase font-bold text-slate-400">Apply E-Visa Online</span>
              <div className="mt-2 flex items-baseline justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-800">{selectedType?.Name}</span>
                <span className="text-2xl font-black text-slate-900">
                  {selectedType?.Currency || "₹"} {Number(selectedType?.Fees ?? (selectedType as any)?.fees ?? 0).toLocaleString()}
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSuccessModal(true);
                }}
                className="mt-4 space-y-3.5"
              >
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
                    placeholder="+91 9875095616"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs border border-slate-100 flex justify-between font-bold text-slate-900">
                  <span>Total Application Fee</span>
                  <span>{selectedType?.Currency || "₹"} {Number(selectedType?.Fees ?? (selectedType as any)?.fees ?? 0).toLocaleString()}</span>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  Submit Visa Application
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Back Navigation Button */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-12 text-center">
        <button
          type="button"
          onClick={() => router.push("/visas")}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition hover:scale-105 active:scale-95"
        >
          <span>←</span>
          <span>Back to All Tourist Visas</span>
        </button>
      </div>

      {successModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-3 text-xl font-black text-slate-900">Visa Application Submitted!</h3>
            <p className="mt-1 text-xs text-slate-500">
              Application for <span className="font-bold text-slate-800">{applicantName || "Applicant"}</span> ({selectedType?.Name}) has been received! Our visa desk will verify your passport and contact you on WhatsApp.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setSuccessModal(false)}
                className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => router.push("/visas")}
                className="flex-1 rounded-xl py-2.5 text-xs font-bold text-white"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Explore More Visas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

