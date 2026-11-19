"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DetailGallery } from "@/components/detail/DetailGallery";
import { DetailTopBar } from "@/components/detail/DetailTopBar";
import { handleImageError } from "@/lib/images";
import { getFlightOfferById, getFlightOffers } from "@/lib/moduleDataService";

export default function FlightDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawSlug = String(params?.slug || "");

  const [flight, setFlight] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getFlightOfferById(rawSlug)
      .then((data) => {
        if (!active) return;
        if (data) {
          setFlight(data);
          setLoading(false);
        } else {
          return getFlightOffers().then((flights) => {
            if (!active) return;
            const match = flights.find(
              (f: any) =>
                (f.Id && f.Id.toLowerCase() === rawSlug.toLowerCase()) ||
                (f.id && f.id.toLowerCase() === rawSlug.toLowerCase()) ||
                `${f.OriginCity || f.originCity}-to-${f.DestinationCity || f.destinationCity}`.toLowerCase().includes(rawSlug.toLowerCase())
            );
            setFlight(match || flights[0] || null);
            setLoading(false);
          });
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [rawSlug]);

  const [travelers, setTravelers] = useState(1);
  const [cabinClass, setCabinClass] = useState("Economy");
  const [mealPref, setMealPref] = useState("Vegetarian");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-500">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent" />
          <p className="mt-3 text-sm font-semibold">Loading flight details...</p>
        </div>
      </div>
    );
  }

  if (!flight) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Flight Route Not Found</h2>
        <p className="mt-2 text-sm text-slate-500">The requested flight route is not currently available.</p>
        <Link href="/flights" className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
          Back to Flights
        </Link>
      </div>
    );
  }

  const fromCity = flight.OriginCity || flight.originCity || "Origin";
  const toCity = flight.DestinationCity || flight.destinationCity || "Destination";
  const airline = flight.Airline || flight.airline || "Airline";
  const flightNum = flight.FlightNumber || flight.flightNumber || "Direct";
  const price = Number(flight.Price ?? flight.price ?? 0);
  const currency = flight.Currency || flight.currency || "INR";
  const images = flight.Images || flight.images || (flight.Image ? [flight.Image] : []);
  const totalPrice = price * travelers;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      {/* Top Bar */}
      <DetailTopBar
        moduleKey="FLIGHT"
        itemTitle={`${fromCity} to ${toCity} Flights (${airline})`}
        chip={
          <span className="text-xs font-bold text-slate-500">
            {flightNum} • {airline}
          </span>
        }
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6">
        {/* Title Block */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="rounded-full bg-blue-50 text-blue-700 px-3 py-0.5 text-xs font-bold border border-blue-100">
                Scheduled Commercial Flight
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {fromCity} to {toCity}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Operated by {airline} • Flight {flightNum}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm text-right">
            <span className="text-xs text-slate-400 font-bold block uppercase">Fare from</span>
            <span className="text-2xl font-black text-slate-900">₹{price.toLocaleString()}</span>
            <span className="text-xs text-slate-500 block">/ passenger</span>
          </div>
        </div>

        {/* Gallery */}
        {images.length > 0 && (
          <div className="mb-8">
            <DetailGallery
              images={images}
              mainImage={images[0]}
              title={`${fromCity} to ${toCity}`}
              badge={airline}
            />
          </div>
        )}

        {/* 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4">Flight Summary</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Origin</span>
                  <strong className="text-slate-800 text-sm block mt-0.5">{fromCity}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Destination</span>
                  <strong className="text-slate-800 text-sm block mt-0.5">{toCity}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Carrier</span>
                  <strong className="text-slate-800 text-sm block mt-0.5">{airline}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Flight No</span>
                  <strong className="text-slate-800 text-sm block mt-0.5">{flightNum}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Booking Box */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 rounded-2xl bg-white p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Fare Summary</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Base Fare ({travelers} pax)</span>
                  <span className="font-bold text-slate-800">₹{totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Taxes & Fees</span>
                  <span className="font-bold text-emerald-600">Included</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-sm">
                  <span className="font-bold text-slate-900">Total Price</span>
                  <span className="font-black text-blue-600">₹{totalPrice.toLocaleString()}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBookingSuccess(true)}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all"
              >
                {bookingSuccess ? "Booking Confirmed ✓" : "Proceed to Booking"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
