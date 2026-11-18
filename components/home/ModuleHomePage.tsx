"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { MODULE_HOME_CONFIGS } from "./moduleHome.config";
import SearchForm from "./SearchForm";
import ModuleSection from "./ModuleSection";
import CrossSellBlock from "./CrossSellBlock";

interface ModuleHomePageProps {
  module: string;
  resolvedPrimary?: string;
}

const MODULE_TABS = [
  { key: "HOTEL", label: "Hotels", icon: "🏨", href: "/hotels" },
  { key: "TOUR", label: "Tours", icon: "🧭", href: "/tours" },
  { key: "PACKAGE", label: "Packages", icon: "📦", href: "/packages" },
  { key: "FLIGHT", label: "Flights", icon: "✈️", href: "/flights" },
  { key: "TRANSFER", label: "Transfers", icon: "🚗", href: "/transfers" },
  { key: "VISA", label: "Visas", icon: "🛂", href: "/visas" },
  { key: "RESTAURANT", label: "Dining", icon: "🍽️", href: "/restaurants" },
  { key: "BUILDPACKAGE", label: "Custom Itinerary", icon: "🧳", href: "/build-package" },
  { key: "CRUISE", label: "Cruises", icon: "🚢", href: "/cruises" },
];

export default function ModuleHomePage({
  module,
  resolvedPrimary: customPrimary,
}: ModuleHomePageProps) {
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = customPrimary || primaryColor || branding?.primaryColor || "#0284c7";
  const normalizedModule = module.toUpperCase();
  const config = MODULE_HOME_CONFIGS[normalizedModule];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!config) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-8">
        <p className="text-slate-500 text-sm">Module configuration not found for {module}.</p>
      </div>
    );
  }

  // Split tabs for mobile responsive dropdown
  const visibleTabs = MODULE_TABS.slice(0, 5);
  const moreTabs = MODULE_TABS.slice(5);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-[clamp(48px,8vw,96px)] space-y-10">
      {/* 1. Hero Banner */}
      <section
        className="relative overflow-hidden text-white py-12 sm:py-16 px-4 sm:px-6 shadow-inner"
        style={{
          background: `linear-gradient(135deg, ${resolvedPrimary}, #0f172a)`,
        }}
      >
        <div className="max-w-6xl mx-auto space-y-3 text-center sm:text-left">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-black tracking-widest uppercase bg-white/20 backdrop-blur-sm">
            {branding.name || "GujjuTours"} • {config.module}
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
            {config.title}
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
            {config.subtitle}
          </p>
        </div>
      </section>

      {/* 2. Sticky Module Navigation Tabs */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-y border-slate-200/80 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between gap-1 overflow-x-auto py-2.5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {visibleTabs.map((tab) => {
              const isActive = tab.key === normalizedModule;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                    isActive
                      ? "text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
                  }`}
                  style={isActive ? { backgroundColor: resolvedPrimary } : undefined}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </Link>
              );
            })}

            {/* Desktop More Tabs */}
            <div className="hidden md:flex items-center gap-1.5">
              {moreTabs.map((tab) => {
                const isActive = tab.key === normalizedModule;
                return (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                      isActive
                        ? "text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
                    }`}
                    style={isActive ? { backgroundColor: resolvedPrimary } : undefined}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Mobile "More" Dropdown Menu */}
          <div className="relative md:hidden shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 text-slate-700"
            >
              <span>More</span>
              <span>▾</span>
            </button>

            {mobileMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 space-y-1">
                {moreTabs.map((tab) => (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* 3. Search Form */}
        <SearchForm module={module} resolvedPrimary={resolvedPrimary} />

        {/* 4. Trust Pillars Strip */}
        {config.trustPillars && config.trustPillars.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {config.trustPillars.map((pillar, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs"
              >
                <span className="text-2xl mb-2 block">{pillar.icon}</span>
                <h4 className="text-sm font-extrabold text-slate-900">{pillar.title}</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* 5. Dynamic Content Sections */}
        {config.sections.map((section) => (
          <ModuleSection
            key={section.id}
            config={section}
            resolvedPrimary={resolvedPrimary}
            activeModule={module}
          />
        ))}

        {/* 6. Universal Cross-Sell Package Block */}
        <CrossSellBlock resolvedPrimary={resolvedPrimary} />
      </main>
    </div>
  );
}
