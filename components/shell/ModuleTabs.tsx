"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import {
  normalizeModuleKey,
  saveModuleScroll,
  resolveBrandModules,
  moduleHref,
  parseModule,
  ServiceModuleItem,
} from "@/lib/navigation";

export function getModuleIconPath(module: string): string {
  const norm = (module || "").toUpperCase();
  switch (norm) {
    case "HOTEL":
    case "HOTELS":
      return "/icons/modules/hotel.svg";
    case "TOUR":
    case "TOURS":
    case "ACTIVITY":
    case "ACTIVITIES":
      return "/icons/modules/tour.svg";
    case "PACKAGE":
    case "PACKAGES":
    case "HOLIDAY":
    case "HOLIDAYS":
      return "/icons/modules/package.svg";
    case "FLIGHT":
    case "FLIGHTS":
      return "/icons/modules/flight.svg";
    case "TRANSFER":
    case "TRANSFERS":
      return "/icons/modules/transfer.svg";
    case "VISA":
    case "VISAS":
      return "/icons/modules/visa.svg";
    case "RESTAURANT":
    case "RESTAURANTS":
      return "/icons/modules/restaurant.svg";
    case "BUILDPACKAGE":
    case "BUILD_PACKAGE":
    case "BUILD-PACKAGE":
      return "/icons/modules/buildpackage.svg";
    case "CRUISE":
    case "CRUISES":
      return "/icons/modules/cruise.svg";
    default:
      return "/icons/modules/tour.svg";
  }
}

export function ModuleTabSvgIcon({
  module,
  color = "#2882c5",
}: {
  module: string;
  color?: string;
}) {
  const src = getModuleIconPath(module);
  return (
    <div className="relative flex items-center justify-center w-[23px] h-[23px] md:w-[24px] md:h-[24px] shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={module}
        className="w-full h-full object-contain pointer-events-none select-none"
        loading="eager"
      />
    </div>
  );
}

export interface ModuleTabsProps {
  activeTab?: string;
  activeModule?: string;
  onTabChange?: (tab: string) => void;
  onTabClick?: (tab: string) => void;
  resolvedPrimary?: string;
}

export function ModuleTabs({
  activeTab,
  activeModule,
  onTabChange,
  onTabClick,
  resolvedPrimary: customPrimary,
}: ModuleTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabsScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const { remoteConfig, branding, brandKey, primaryColor } = useAppConfig();
  const resolvedPrimary =
    customPrimary || primaryColor || branding?.primaryColor || "#2882c5";

  const modules = resolveBrandModules(
    brandKey || "wanderly",
    remoteConfig?.websiteModules as ServiceModuleItem[] | undefined,
    branding?.modules as ServiceModuleItem[] | undefined
  );

  const urlModule = parseModule(searchParams);
  const normalizedActive =
    normalizeModuleKey(activeModule || activeTab) || urlModule;

  const checkScroll = useCallback(() => {
    const el = tabsScrollRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 2;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(
      hasOverflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 4
    );
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [checkScroll, modules.length]);

  const handleTabClick = (code: string) => {
    saveModuleScroll(normalizedActive);
    if (onTabClick) {
      onTabClick(code);
    } else if (onTabChange) {
      onTabChange(code);
      router.replace(moduleHref(code), { scroll: false });
    } else {
      router.replace(moduleHref(code), { scroll: false });
    }
  };

  return (
    <div className="relative flex w-full max-w-full rounded-2xl md:rounded-[26px] bg-white/85 backdrop-blur-md border border-white/70 p-1.5 sm:p-2 shadow-xs select-none">
      {/* Left Fade Edge (below 1024px) */}
      {canScrollLeft && (
        <div className="pointer-events-none absolute left-2 top-[6px] bottom-[6px] w-6 bg-gradient-to-r from-white/90 to-transparent z-10 lg:hidden rounded-l-[10px]" />
      )}

      {/* Left Arrow (only when overflowing below 1024px) */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() =>
            tabsScrollRef.current?.scrollBy({ left: -140, behavior: "smooth" })
          }
          className="absolute left-1 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 shadow-md text-slate-700 hover:bg-white text-[10px] cursor-pointer lg:hidden border border-neutral-200"
          aria-label="Scroll tabs left"
        >
          ◀
        </button>
      )}

      {/* Tabs Row: Evenly distributed on desktop so all 9 modules (including Cruises) fit cleanly inside without overflow */}
      <div
        ref={tabsScrollRef}
        onScroll={checkScroll}
        className="flex items-center justify-start lg:justify-between w-full gap-1.5 sm:gap-2 xl:gap-2.5 overflow-x-auto scrollbar-none snap-x snap-mandatory py-0.5"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {modules.map((m, index) => {
          const code = (m.serviceCode || m.code || "").toUpperCase();
          const serviceName = m.serviceName || m.name || "Service";
          const isActive = normalizedActive === code;

          return (
            <button
              key={`module-tab-${index}-${code}`}
              type="button"
              onClick={() => handleTabClick(code)}
              className={`flex flex-1 shrink-0 lg:shrink items-center justify-center h-[46px] gap-2 xl:gap-2.5 rounded-full px-3 sm:px-3.5 xl:px-4 text-[14px] xl:text-[14.5px] font-medium whitespace-nowrap transition-all duration-150 outline-none select-none cursor-pointer snap-start ${
                isActive
                  ? "border-2 font-semibold shadow-2xs"
                  : "bg-white border border-neutral-200/90 text-slate-800 hover:bg-neutral-50 hover:border-neutral-300 shadow-2xs"
              }`}
              style={
                isActive
                  ? {
                      borderColor: resolvedPrimary,
                      color: resolvedPrimary,
                      backgroundColor: `${resolvedPrimary}14`, // Light tint ~8%
                    }
                  : undefined
              }
            >
              <ModuleTabSvgIcon
                module={code}
                color={isActive ? resolvedPrimary : "#2882c5"}
              />
              <span>{serviceName}</span>
            </button>
          );
        })}
      </div>

      {/* Right Fade Edge (below 1024px) */}
      {canScrollRight && (
        <div className="pointer-events-none absolute right-2 top-[6px] bottom-[6px] w-6 bg-gradient-to-l from-white/90 to-transparent z-10 lg:hidden rounded-r-[10px]" />
      )}

      {/* Right Arrow (only when overflowing below 1024px) */}
      {canScrollRight && (
        <button
          type="button"
          onClick={() =>
            tabsScrollRef.current?.scrollBy({ left: 140, behavior: "smooth" })
          }
          className="absolute right-1 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 shadow-md text-slate-700 hover:bg-white text-[10px] cursor-pointer lg:hidden border border-neutral-200"
          aria-label="Scroll tabs right"
        >
          ▶
        </button>
      )}
    </div>
  );
}

export default ModuleTabs;
