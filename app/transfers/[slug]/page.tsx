"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getTransferById } from "@/lib/moduleDataService";
import type { TransferDetail, TransferVehicle } from "@/data/detailedModuleData";

export default function TransferDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || "");
  const { branding, primaryColor } = useAppConfig();

  const [transfer, setTransfer] = useState<TransferDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<TransferVehicle | null>(null);
  const [pickupDate, setPickupDate] = useState("2026-11-01");
  const [pickupTime, setPickupTime] = useState("10:00 AM");
  const [flightNumber, setFlightNumber] = useState("EK-501");
  const [hotelAddress, setHotelAddress] = useState("Downtown Dubai Hotel");
  const [bookingSuccessModal, setBookingSuccessModal] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;
    getTransferById(slug)
      .then((data) => {
        if (isMounted) {
          setTransfer(data);
          const vehicles = data?.VehicleTypes || (data as any)?.vehicleTypes || [];
          if (vehicles.length > 0) {
            setSelectedVehicle(vehicles[0]);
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

  if (!transfer) {
    return (
      <div className="min-h-screen bg-slate-50 py-24 text-center px-4">
        <span className="text-5xl">🚗</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Transfer Route Not Found</h2>
        <Link
          href="/transfers"
          className="mt-6 inline-block rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Back to Transfers
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top Breadcrumbs */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-slate-800">Home</Link>
            <span>/</span>
            <Link href="/transfers" className="hover:text-slate-800">Transfers</Link>
            <span>/</span>
            <span className="text-slate-900 font-semibold truncate max-w-xs">{transfer.Title}</span>
          </nav>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            Private Chauffeur Service
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
          <div>
            <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              ★ {transfer.Rating.toFixed(1)} ({transfer.ReviewsCount} verified trips)
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              {transfer.Title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              🛣️ Route: <span className="font-semibold text-slate-800">{transfer.Route}</span> • {transfer.City}, {transfer.Country}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 font-semibold block uppercase">Selected vehicle price</span>
            <div className="text-3xl font-black text-slate-900">
              {selectedVehicle?.Currency || (selectedVehicle as any)?.currency || "₹"}{" "}
              {Number(selectedVehicle?.Price ?? (selectedVehicle as any)?.price ?? 0).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Content & Sticky Booking Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Vehicle Selection List */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Choose Your Vehicle Type</h2>
              <div className="space-y-4">
                {(transfer.VehicleTypes || (transfer as any).vehicleTypes || []).map((vehicle: any) => {
                  const modelName = vehicle.VehicleModel || vehicle.vehicleModel;
                  const isSelected = (selectedVehicle?.VehicleModel || (selectedVehicle as any)?.vehicleModel) === modelName;
                  const price = vehicle.Price ?? vehicle.price ?? 0;
                  const currency = vehicle.Currency || vehicle.currency || "₹";
                  const maxPax = vehicle.MaxPax ?? vehicle.maxPax ?? 4;
                  const maxBags = vehicle.MaxBags ?? vehicle.maxBags ?? 2;
                  const category = vehicle.Category || vehicle.category || "Sedan";
                  const imgUrl = vehicle.ImageUrl || vehicle.imageUrl || "";
                  const features = vehicle.Features || vehicle.features || [];
                  return (
                    <div
                      key={modelName}
                      onClick={() => setSelectedVehicle(vehicle)}
                      className={`cursor-pointer rounded-2xl border p-4 sm:p-5 transition-all ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/30 ring-2 ring-blue-600/20"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row gap-4 items-center">
                        <img
                          src={imgUrl}
                          alt={modelName}
                          className="h-24 w-full sm:w-36 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                                {category}
                              </span>
                              <h3 className="text-base font-bold text-slate-900 mt-1">{modelName}</h3>
                              <p className="text-xs text-slate-500 mt-0.5">
                                👥 Max {maxPax} Passengers • 🧳 {maxBags} Luggage Bags
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-lg font-black text-slate-900">
                                {currency} {price.toLocaleString()}
                              </span>
                              <span className="text-xs text-slate-400 block">per vehicle</span>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {features.map((f: string, fidx: number) => (
                              <span key={fidx} className="rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-100">
                                ✓ {f}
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

            {/* Luggage Rules & Cancellation */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Transfer Guidelines</h2>
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <span className="font-bold text-slate-900 text-xs block mb-1">🧳 Luggage Policy:</span>
                <p className="text-xs text-slate-600 leading-relaxed">{transfer.LuggageRules}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <span className="font-bold text-slate-900 text-xs block mb-1">🛡️ Cancellation & Wait Policy:</span>
                <p className="text-xs text-slate-600 leading-relaxed">{transfer.CancellationPolicy}</p>
              </div>
            </div>

            {/* Reviews */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Passenger Reviews</h2>
              <div className="space-y-3">
                {(transfer.Reviews || (transfer as any).reviews || []).map((rev: any, idx: number) => (
                  <div key={idx} className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{rev.AuthorName || rev.authorName}</span>
                      <span className="text-amber-500 text-xs">{"★".repeat(rev.Rating || rev.rating || 5)}</span>
                    </div>
                    <h5 className="mt-1 text-xs font-bold text-slate-800">{rev.Title || rev.title}</h5>
                    <p className="mt-0.5 text-xs text-slate-600">{rev.Comment || rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Booking Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
              <span className="text-xs uppercase font-bold text-slate-400">Reserve Chauffeur</span>
              <div className="mt-2 flex items-baseline justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-800">{selectedVehicle?.VehicleModel}</span>
                <span className="text-2xl font-black text-slate-900">
                  {selectedVehicle?.Currency || "₹"} {selectedVehicle?.Price.toLocaleString()}
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBookingSuccessModal(true);
                }}
                className="mt-4 space-y-3.5"
              >
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Pickup Date</label>
                  <input
                    type="date"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Pickup Time</label>
                  <input
                    type="text"
                    required
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    placeholder="e.g. 10:00 AM"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Flight Number</label>
                  <input
                    type="text"
                    required
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    placeholder="e.g. EK-501 (for flight tracking)"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Drop-off Destination</label>
                  <input
                    type="text"
                    required
                    value={hotelAddress}
                    onChange={(e) => setHotelAddress(e.target.value)}
                    placeholder="Hotel name or address"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Passenger Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Aryan Patel"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">WhatsApp Contact</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 9875095616"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs border border-slate-100 flex justify-between font-bold text-slate-900">
                  <span>Total Payable</span>
                  <span>{selectedVehicle?.Currency || "₹"} {selectedVehicle?.Price.toLocaleString()}</span>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  Book Private Transfer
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
            <h3 className="mt-3 text-xl font-black text-slate-900">Transfer Booked!</h3>
            <p className="mt-1 text-xs text-slate-500">
              {selectedVehicle?.VehicleModel} reserved for {leadName || "Passenger"} on {pickupDate} at {pickupTime}. Chauffeur will track flight {flightNumber}!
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
                onClick={() => router.push("/transfers")}
                className="flex-1 rounded-xl py-2.5 text-xs font-bold text-white"
                style={{ backgroundColor: resolvedPrimary }}
              >
                Browse Transfers
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

