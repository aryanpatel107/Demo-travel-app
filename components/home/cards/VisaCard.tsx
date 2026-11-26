"use client";

import React from "react";
import Link from "next/link";
import type { VisaItem } from "@/types/module-home.types";
import { isPriceOnRequest } from "./cardUtils";
import { WishlistHeartButton } from "@/components/wishlist/WishlistHeartButton";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface VisaCardProps {
  item: VisaItem;
  resolvedPrimary?: string;
}

export default function VisaCard({
  item,
  resolvedPrimary = "#0284c7",
}: VisaCardProps) {
  const { formatPrice, t } = useLocalization();
  const countryName = item.countryName || item.country || "Destination Visa";
  const flag = item.flagEmoji || "🛂";
  const title = item.title || `${countryName} Tourist Visa`;
  const onReq = isPriceOnRequest(item.price);
  const priceDisplay = onReq
    ? t("label.priceOnRequest", "Price on request")
    : formatPrice(item.price!, item.currency || "INR");
  const unit = t("label.person", item.priceUnit || "person");

  return (
    <div className="group flex flex-col justify-between h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300">
      {/* 1. Header Banner with Flag & Country */}
      <div className="p-5 pb-3 bg-gradient-to-br from-slate-50 to-sky-50/40 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl leading-none">{flag}</span>
          <div>
            <h4 className="font-extrabold text-sm text-slate-900 truncate">
              {countryName}
            </h4>
            <span className="text-[11px] text-slate-500 font-medium">
              Official eVisa / Sticker
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {item.badge && (
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white shadow-xs"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {item.badge}
            </span>
          )}
          <WishlistHeartButton
            item={{
              id: String(item.id),
              type: "visa",
              title,
              subtitle: `${countryName} • ${item.processingTime || "Standard processing"}`,
              image: "",
              price: priceDisplay,
              link: `/visas?country=${encodeURIComponent(countryName)}`,
              badge: item.badge || countryName,
              location: countryName,
            }}
            className="relative! top-auto! right-auto! z-auto"
            size="sm"
          />
        </div>
      </div>

      {/* 2 & 3 & 4. Info Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Element 2: Title (2-line clamp with tooltip) */}
        <h3
          title={title}
          className="font-bold text-sm text-slate-900 line-clamp-2 min-h-10 leading-snug group-hover:text-blue-600 transition-colors"
        >
          {title}
        </h3>

        {/* Element 3: Processing Time */}
        {item.processingTime && (
          <p className="mt-2 text-xs text-slate-600 font-medium flex items-center gap-1.5 truncate">
            ⏱ <span>Processing: <strong>{item.processingTime}</strong></span>
          </p>
        )}

        {/* Element 4: Entry type / validity chips on 1 line with tooltip */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
          {item.entryType && (
            <span
              title={`Entry: ${item.entryType}`}
              className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium truncate max-w-[120px] cursor-help"
            >
              📄 {item.entryType}
            </span>
          )}
          {item.validity && (
            <span
              title={`Validity: ${item.validity}`}
              className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-medium border border-emerald-200/40 truncate max-w-[120px] cursor-help"
            >
              📅 {item.validity}
            </span>
          )}
        </div>

        {/* N Visa Types Link */}
        {item.visaTypesCount && item.visaTypesCount > 1 ? (
          <div className="mt-3 pt-2 border-t border-slate-100">
            <Link
              href={`/visas?country=${encodeURIComponent(countryName)}`}
              className="inline-flex items-center gap-1 text-[12px] font-bold hover:underline transition-colors"
              style={{ color: resolvedPrimary }}
            >
              <span>{item.visaTypesCount} visa types</span>
              <span>→</span>
            </Link>
          </div>
        ) : null}
      </div>

      {/* Element 5: Bottom pinned pricing and CTA */}
      <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto bg-slate-50/50">
        <div>
          <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            {onReq ? t("label.inquire", "Inquire") : t("label.govtServiceFee", "Govt & Service Fee")}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="font-extrabold text-sm sm:text-base text-slate-900">
              {priceDisplay}
            </span>
            {!onReq && (
              <span className="text-[11px] text-slate-500 font-medium">
                /{unit}
              </span>
            )}
          </div>
        </div>

        <Link
          href={onReq ? `/contact?visa=${encodeURIComponent(item.id)}` : `/visas/${item.id}`}
          className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl text-white shadow-xs hover:opacity-90 transition-opacity whitespace-nowrap"
          style={{ backgroundColor: resolvedPrimary }}
        >
          {onReq ? t("action.enquire", "Enquire") : t("action.applyNow", "Apply Now")}
        </Link>
      </div>
    </div>
  );
}
