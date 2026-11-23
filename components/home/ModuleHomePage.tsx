"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import useModuleHome from "@/hooks/useModuleHome";
import { ModuleShell } from "@/components/shell";
import { normalizeModuleKey, parseModule } from "@/lib/navigation";
import Section from "./Section";
import { FeatureCards, LinkChipGroup, BannerTiles } from "./sections";

export interface ModuleHomePageProps {
  module?: string;
  resolvedPrimary?: string;
}

export default function ModuleHomePage({
  module: propModule,
  resolvedPrimary: customPrimary,
}: ModuleHomePageProps) {
  const searchParams = useSearchParams();
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary =
    customPrimary || primaryColor || branding?.primaryColor || "#0284c7";

  const urlModule = parseModule(searchParams);
  const normalizedModule =
    (propModule ? normalizeModuleKey(propModule) : null) || urlModule;

  const { data: layout, loading, error, retry, isEmpty } =
    useModuleHome(normalizedModule);

  const isWrongModule =
    Boolean(layout && layout.module?.toUpperCase() !== normalizedModule);

  // Active sections sorted by order, skipping duplicate section titles (dev warning)
  const rawSections = [...(layout?.sections || [])]
    .filter((s) => s.isActive)
    .sort((a, b) => a.order - b.order);

  const seenTitles = new Set<string>();
  const activeSections = rawSections.filter((section) => {
    const norm = (section.title || "").trim().toLowerCase();
    if (!norm) return true;
    if (seenTitles.has(norm)) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `[ModuleHomePage] Skipping duplicate section title "${section.title}" (section id: ${section.id})`
        );
      }
      return false;
    }
    seenTitles.add(norm);
    return true;
  });

  return (
    <div
      className="min-h-screen bg-slate-50/50"
      style={{ paddingBottom: "clamp(48px, 8vw, 96px)" }}
    >
      {/* 1. Unified Shell (Hero + ModuleTabs + SearchWidget) */}
      <ModuleShell
        key={normalizedModule}
        module={normalizedModule}
        resolvedPrimary={resolvedPrimary}
      />

      {/* 2. Module Sections Content */}
      <main
        key={normalizedModule}
        data-sections-module={normalizedModule}
        className="max-w-[1100px] mx-auto px-4 sm:px-6 mt-8 sm:mt-12 space-y-12"
      >
        {loading || isWrongModule || !layout ? (
          <div className="space-y-8 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-4/3 bg-slate-200 rounded-2xl" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="min-h-[30vh] flex flex-col items-center justify-center px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-xl mb-3">
              ⚠️
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Failed to load {normalizedModule} sections
            </h2>
            <p className="text-xs text-slate-500 max-w-md mb-4 leading-relaxed">
              {error?.message ||
                "An unexpected error occurred while communicating with the travel backend service."}
            </p>
            <button
              type="button"
              onClick={retry}
              className="px-5 py-2 rounded-xl font-bold text-xs text-white shadow-md hover:opacity-90 transition-opacity cursor-pointer"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Retry Connection
            </button>
          </div>
        ) : isEmpty ? (
          <div className="min-h-[30vh] flex flex-col items-center justify-center px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xl mb-3">
              📭
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              No active sections found for {normalizedModule}
            </h2>
            <p className="text-xs text-slate-500 max-w-md mb-4 leading-relaxed">
              The layout configuration currently has no published sections for this category.
            </p>
            <Link
              href="/"
              className="px-5 py-2 rounded-xl font-bold text-xs text-white shadow-md hover:opacity-90 transition-opacity"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Return to Home
            </Link>
          </div>
        ) : (
          <>
            {/* Promotional Banners */}
            {layout.banners && layout.banners.length > 0 && (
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

            {/* Dynamic Sections In Order */}
            <div className="space-y-12">
              {activeSections.map((section) => (
                <Section
                  key={section.id}
                  section={section}
                  resolvedPrimary={resolvedPrimary}
                />
              ))}
            </div>

            {/* Feature Cards */}
            {layout.featureCards && layout.featureCards.length > 0 && (
              <div className="pt-4">
                <FeatureCards
                  items={layout.featureCards}
                  resolvedPrimary={resolvedPrimary}
                />
              </div>
            )}

            {/* Link Groups */}
            {layout.linkGroups && layout.linkGroups.length > 0 && (
              <LinkChipGroup
                items={layout.linkGroups}
                resolvedPrimary={resolvedPrimary}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
