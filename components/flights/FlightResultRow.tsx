/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { buildDetailHref } from "@/lib/navigation";
import { FlightOfferItem } from "@/components/flights/FlightCard";

interface FlightResultRowProps {
  item: FlightOfferItem;
  resolvedPrimary?: string;
}

export default function FlightResultRow({
  item,
  resolvedPrimary: customPrimary,
}: FlightResultRowProps) {
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = customPrimary || primaryColor || branding?.primaryColor || "#0284c7";
  const { currency, formatPrice, convertPrice } = useLocalization();

  if (!item) return null;

  const id = String(item.Id || item.id || "");
  const airline = (item.Airline || item.airline || "Commercial Airline").trim();
  const flightNumber = (item.FlightNumber || item.flightNumber || "").trim();
  const originCity = (item.OriginCity || item.originCity || "Origin").trim();
  const destCity = (item.DestinationCity || item.destinationCity || "Destination").trim();
  const originAirport = (item.OriginAirport || item.originAirport || originCity.slice(0, 3).toUpperCase()).trim();
  const destAirport = (item.DestinationAirport || item.destinationAirport || destCity.slice(0, 3).toUpperCase()).trim();
  const depTime = item.DepartureTime || item.departureTime || "08:00";
  const arrTime = item.ArrivalTime || item.arrivalTime || "12:15";
  const duration = item.Duration || item.duration || "4h 15m";
  const stops = item.Stops || item.stops || "Non-Stop";
  const cabin = item.CabinClass || item.cabinClass || "Economy";

  const rawPrice = item.Price ?? item.price;
  const priceNum = rawPrice !== undefined && rawPrice !== null && rawPrice !== "" ? Number(rawPrice) : 0;
  const itemCurrency = (item.Currency || item.currency || "INR").trim();

  const formattedPrice =
    priceNum > 0
      ? formatPrice(convertPrice(priceNum, itemCurrency as any), currency)
      : "Price on request";

  const isNonStop = stops.toLowerCase().includes("non") || stops.toLowerCase().includes("direct");
  const detailHref = buildDetailHref("FLIGHT", id);

  return (
    <div className="bg-white rounded-2xl border border-neutral-200/90 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* 1. Airline Info */}
      <div className="flex items-center gap-3.5 min-w-[160px]">
        <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0 p-1.5 overflow-hidden">
          {item.airlineLogo || item.AirlineLogo ? (
            <img
              src={item.airlineLogo || item.AirlineLogo}
              alt={airline}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <span className="text-xl">✈️</span>
          )}
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-900 leading-tight">{airline}</h4>
          <p className="text-[11px] font-medium text-neutral-400 mt-0.5">
            {flightNumber ? `${flightNumber} · ` : ""}{cabin}
          </p>
        </div>
      </div>

      {/* 2. Flight Timings & Duration Row */}
      <div className="flex-1 flex items-center justify-center gap-6 sm:gap-10 py-2 md:py-0 border-y md:border-y-0 border-neutral-100">
        {/* Departure */}
        <div className="text-left">
          <span className="text-base sm:text-lg font-black text-slate-900 block leading-none">
            {depTime}
          </span>
          <span className="text-xs font-bold text-neutral-500 mt-1 block">
            {originAirport}
          </span>
          <span className="text-[11px] text-neutral-400 hidden sm:block truncate max-w-[100px]">
            {originCity}
          </span>
        </div>

        {/* Duration & Route Visual */}
        <div className="flex flex-col items-center min-w-[100px] sm:min-w-[130px]">
          <span className="text-[11px] font-semibold text-neutral-400 mb-1">{duration}</span>
          <div className="w-full flex items-center gap-1.5 relative">
            <div className="w-2 h-2 rounded-full border-2 border-neutral-400 bg-white shrink-0" />
            <div className="flex-1 h-0.5 bg-neutral-300 relative">
              <span
                className={`absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider ${
                  isNonStop
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {stops}
              </span>
            </div>
            <div className="w-2 h-2 rounded-full border-2 border-neutral-400 bg-neutral-400 shrink-0" />
          </div>
        </div>

        {/* Arrival */}
        <div className="text-right">
          <span className="text-base sm:text-lg font-black text-slate-900 block leading-none">
            {arrTime}
          </span>
          <span className="text-xs font-bold text-neutral-500 mt-1 block">
            {destAirport}
          </span>
          <span className="text-[11px] text-neutral-400 hidden sm:block truncate max-w-[100px]">
            {destCity}
          </span>
        </div>
      </div>

      {/* 3. Pricing & Booking CTA */}
      <div className="flex items-center justify-between md:justify-end gap-4 md:border-l md:border-neutral-100 md:pl-5 min-w-[170px]">
        <div className="text-left md:text-right">
          <span className="text-[11px] text-neutral-400 block font-medium">per passenger</span>
          <span className="text-base sm:text-lg font-black text-slate-900 block leading-tight">
            {formattedPrice}
          </span>
        </div>

        <Link
          href={detailHref}
          className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity shrink-0"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Select Flight
        </Link>
      </div>
    </div>
  );
}
