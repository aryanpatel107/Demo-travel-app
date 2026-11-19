"use client";

import React from "react";
import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import useModuleHome from "@/hooks/useModuleHome";
import SearchWidget from "./SearchWidget";
import Section from "./Section";
import { FeatureCards, LinkChipGroup, BannerTiles } from "./sections";

export interface ModuleHomePageProps {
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

const MODULE_BANNERS: Record<string, string> = {
  HOTEL: "/banners/hotel-search.webp",
  TOUR: "/banners/activities-search.webp",
  PACKAGE: "/banners/packages-search.webp",
  FLIGHT: "/banners/flight-search.webp",
  TRANSFER: "/banners/transfer-search.webp",
  VISA: "/banners/visa-search.webp",
  RESTAURANT: "/banners/restaurant-search.webp",
  BUILDPACKAGE: "/banners/mice-packages.webp",
  CRUISE: "/banners/mice-packages.webp",
};

export default function ModuleHomePage({
  module,
  resolvedPrimary: customPrimary,
}: ModuleHomePageProps) {
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = customPrimary || primaryColor || branding?.primaryColor || "#0284c7";
  const normalizedModule = (module || "HOTEL").toUpperCase();

  const { data: layout, loading, error, retry, isEmpty } = useModuleHome(normalizedModule);

  // Loading Skeleton State
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col justify-start">
        {/* Hero skeleton */}
        <div className="h-72 sm:h-80 bg-slate-200 animate-pulse w-full flex items-center justify-center">
          <div className="space-y-3 max-w-xl text-center px-4 w-full">
            <div className="h-8 bg-slate-300 rounded-lg mx-auto w-3/4" />
            <div className="h-4 bg-slate-300 rounded mx-auto w-1/2" />
          </div>
        </div>
        <div className="max-w-[1200px] mx-auto px-4 -mt-10 w-full space-y-8">
          <div className="h-28 bg-white rounded-3xl border border-slate-200 shadow-sm animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-4/3 bg-slate-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error State with Retry
  if (error || !layout) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-2xl mb-4">
          ⚠️
        </div>
        <h2 className="text-xl font-black text-slate-900 mb-2">
          Failed to load {module} layout
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
          {error?.message || "An unexpected error occurred while communicating with the travel backend service."}
        </p>
        <button
          type="button"
          onClick={retry}
          className="px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white shadow-md hover:opacity-90 transition-opacity cursor-pointer"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Retry Connection
        </button>
      </div>
    );
  }

  // Empty Handling State
  if (isEmpty) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-2xl mb-4">
          📭
        </div>
        <h2 className="text-xl font-black text-slate-900 mb-2">
          No active sections found for {module}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
          The layout configuration currently has no published sections for this category.
        </p>
        <Link
          href="/"
          className="px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white shadow-md hover:opacity-90 transition-opacity"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Return to Home
        </Link>
      </div>
    );
  }

  // Active sections sorted by order
  const activeSections = [...(layout.sections || [])]
    .filter((s) => s.isActive)
    .sort((a, b) => a.order - b.order);

  const currentTab = MODULE_TABS.find(
    (t) =>
      t.key === normalizedModule ||
      (t.key === "HOTEL" && normalizedModule.startsWith("HOTEL")) ||
      (t.key === "TOUR" && normalizedModule.startsWith("TOUR")) ||
      (t.key === "PACKAGE" && (normalizedModule.startsWith("PACKAGE") || normalizedModule === "HOLIDAYS"))
  );
  const heroBanner = MODULE_BANNERS[normalizedModule] || MODULE_BANNERS.HOTEL;

  return (
    <div
      className="min-h-screen bg-slate-50/50"
      style={{ paddingBottom: "clamp(48px, 8vw, 96px)" }}
    >
      {/* 1. HERO SECTION WITH OFFICIAL MODULE BANNER */}
      <section className="relative w-full text-white pt-10 pb-16 sm:pt-14 sm:pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-slate-900 shadow-md">
        {/* Background Banner Image with Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroBanner}
            alt={`${currentTab?.label || normalizedModule} banner`}
            className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-900/80 to-slate-950/90" />
          <div className="absolute inset-0 bg-radial-at-c from-transparent via-black/40 to-black/70 pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto text-center space-y-3.5">
          {/* Breadcrumb Navigation */}
          <nav className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 mb-1 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 shadow-xs">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span className="text-white/40">/</span>
            <span className="text-white font-bold">{currentTab?.label || normalizedModule}</span>
          </nav>

          {layout.hero?.badge && (
            <div>
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white shadow-xs backdrop-blur-md"
                style={{ backgroundColor: resolvedPrimary }}
              >
                <span>✨</span>
                <span>{layout.hero.badge}</span>
              </div>
            </div>
          )}

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight drop-shadow-md text-white max-w-3xl mx-auto leading-tight">
            {layout.hero?.title}
          </h1>

          <p className="text-xs sm:text-sm sm:leading-relaxed text-slate-200 max-w-2xl mx-auto font-normal drop-shadow-sm">
            {layout.hero?.subtitle}
          </p>
        </div>
      </section>

      {/* 2. TAB BAR (All modules in one row; horizontal scroll only on mobile) */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-[1200px] mx-auto px-4">
          <nav
            aria-label="Module Tabs"
            className="flex items-center gap-1.5 sm:gap-2 py-2.5 overflow-x-auto sm:overflow-visible sm:flex-wrap justify-start sm:justify-center scroll-smooth"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {MODULE_TABS.map((tab) => {
              const isActive =
                tab.key === normalizedModule ||
                (tab.key === "HOTEL" && normalizedModule.startsWith("HOTEL")) ||
                (tab.key === "TOUR" && normalizedModule.startsWith("TOUR")) ||
                (tab.key === "PACKAGE" && (normalizedModule.startsWith("PACKAGE") || normalizedModule === "HOLIDAYS"));

              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? "text-white shadow-md ring-2 ring-black/5"
                      : "text-slate-700 hover:text-slate-950 hover:bg-slate-100/80 border border-transparent"
                  }`}
                  style={isActive ? { backgroundColor: resolvedPrimary } : undefined}
                >
                  <span className="text-sm sm:text-base leading-none">{tab.icon}</span>
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* 3. MAIN CONTENT CONTAINER */}
      <main className="max-w-[1200px] mx-auto px-4 mt-8 space-y-12">
        {/* SEARCH WIDGET (Single hero search form, no second panel) */}
        {layout.search?.fields?.length > 0 && (
          <SearchWidget
            fields={layout.search.fields}
            actionUrl={layout.search.actionUrl}
            module={normalizedModule}
            resolvedPrimary={resolvedPrimary}
          />
        )}

        {/* PROMOTIONAL BANNERS (if provided in layout) */}
        {layout.banners?.length > 0 && (
          <BannerTiles
            section={{
              id: "sec-banners",
              module: normalizedModule,
              type: "banner-tiles",
              title: "Promotions",
              order: 0,
              cardType: "banner",
              dataSource: "",
              isActive: true,
            }}
            items={layout.banners}
            resolvedPrimary={resolvedPrimary}
          />
        )}

        {/* DYNAMIC SECTIONS IN ORDER */}
        <div className="space-y-12">
          {activeSections.map((section) => (
            <Section
              key={section.id}
              section={section}
              resolvedPrimary={resolvedPrimary}
            />
          ))}
        </div>

        {/* FEATURE CARDS (Why book with us / Guarantees) */}
        {layout.featureCards?.length > 0 && (
          <div className="pt-4">
            <FeatureCards items={layout.featureCards} resolvedPrimary={resolvedPrimary} />
          </div>
        )}

        {/* LINK GROUPS (SEO links) */}
        {layout.linkGroups?.length > 0 && (
          <LinkChipGroup items={layout.linkGroups} resolvedPrimary={resolvedPrimary} />
        )}
      </main>
    </div>
  );
}
