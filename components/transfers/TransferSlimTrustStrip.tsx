"use client";

import React from "react";

interface TransferSlimTrustStripProps {
  resolvedPrimary?: string;
}

export default function TransferSlimTrustStrip({
  resolvedPrimary = "#0284c7",
}: TransferSlimTrustStripProps) {
  const items = [
    {
      icon: "✈️",
      title: "60 Mins Free Flight Waiting",
      desc: "Chauffeurs track flight delays in real-time with gate meet & greet",
    },
    {
      icon: "🏷️",
      title: "100% Fixed & Transparent Fares",
      desc: "All highway toll taxes, state permits, and airport parking included",
    },
    {
      icon: "🛡️",
      title: "Sanitized AC Fleet & 24/7 Support",
      desc: "Verified background-checked drivers with instant WhatsApp coordination",
    },
  ];

  return (
    <section className="my-10 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="mb-3 text-center sm:text-left flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: resolvedPrimary }} />
        <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
          Why book with us
        </h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        {items.map((it, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-3 ${idx > 0 ? "pt-3 md:pt-0 md:pl-4" : ""}`}
          >
            <span className="text-2xl shrink-0">{it.icon}</span>
            <div className="min-w-0">
              <span className="text-xs font-bold text-slate-900 block truncate">
                {it.title}
              </span>
              <span className="text-[11px] text-slate-500 block truncate">
                {it.desc}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
