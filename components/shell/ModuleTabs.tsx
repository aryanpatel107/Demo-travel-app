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

export function ModuleTabSvgIcon({
  module,
  color = "#2882c5",
}: {
  module: string;
  color?: string;
}) {
  const norm = module.toUpperCase();
  switch (norm) {
    case "HOTEL":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Stepped Hotel building with central higher tower, 2 side wings, door, and windows */}
          <path d="M3 21h18M5 21V10a1 1 0 0 1 1-1h2V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v5h2a1 1 0 0 1 1 1v11" />
          <path d="M10 21v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3" />
          <path d="M11 6h2M11 9h2M11 12h2" />
        </svg>
      );
    case "TOUR":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Hot Air Balloon with vertical ribs, basket, and side clouds */}
          <path d="M12 2a6 6 0 0 0-6 6c0 3 1.8 5.2 4.2 6.8v1.2h3.6v-1.2c2.4-1.6 4.2-3.8 4.2-6.8a6 6 0 0 0-6-6z" />
          <path d="M12 2c-2 2-3 4-3 6s1 4 3 5.8M12 2c2 2 3 4 3 6s-1 4-3 5.8" />
          <path d="M10.2 19h3.6v2a.6.6 0 0 1-.6.6h-2.4a.6.6 0 0 1-.6-.6v-2z" />
          <path d="M3.5 11c.6-.4 1.3-.4 1.9 0M2.8 13.5c.6-.4 1.3-.4 1.9 0M18.6 11c.6-.4 1.3-.4 1.9 0M19.3 13.5c.6-.4 1.3-.4 1.9 0" />
        </svg>
      );
    case "PACKAGE":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Beach umbrella and sun lounger */}
          <path d="M6 3.5a5 5 0 0 1 5 5H1a5 5 0 0 1 5-5z" />
          <path d="M6 8.5V18" />
          <path d="M6 3.5V2" />
          <path d="M1 15l4-3h15l2 3" />
          <path d="M5 15v3M18 15v3" />
        </svg>
      );
    case "FLIGHT":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Passenger jet flying diagonally ~45 deg */}
          <path d="M21 3.5a1.8 1.8 0 0 0-2.5 0l-5 5L3.8 6.2a1 1 0 0 0-1.2 1.4l5.5 5.5-2.5 2.5-2.2-.6a.8.8 0 0 0-.9.9l.7 2.2 2.2.7a.8.8 0 0 0 .9-.9l-.6-2.2 2.5-2.5 5.5 5.5a1 1 0 0 0 1.4-1.2l-2.3-9.7 5-5a1.8 1.8 0 0 0 0-2.5z" />
        </svg>
      );
    case "TRANSFER":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Shuttle minivan facing right with front hood, windshield, wheels */}
          <path d="M3 15V9a2 2 0 0 1 2-2h9l4 4h3a1 1 0 0 1 1 1v3a2 2 0 0 1-2 2h-1" />
          <path d="M3 15h3m6 0h6" />
          <path d="M14 7v4h6" />
          <path d="M6 10h4" />
          <circle cx="7" cy="16" r="2" />
          <circle cx="17" cy="16" r="2" />
        </svg>
      );
    case "VISA":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Stacked travel passport / ticket card with airplane stamp */}
          <path d="M3 8v9a2 2 0 0 0 2 2h11" />
          <rect x="6" y="5" width="15" height="12" rx="2" />
          <circle cx="13.5" cy="11" r="3" />
          <path d="M12.5 11h2m-1-1v2" />
        </svg>
      );
    case "RESTAURANT":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Hanging signboard on post with food cloche dome inside */}
          <path d="M4 21V4h14" />
          <path d="M7 4v3m9-3v3" />
          <rect x="5.5" y="7" width="13" height="11" rx="2" />
          <path d="M8.5 14.5h7" />
          <path d="M9 14.5a3 3 0 0 1 6 0" />
          <path d="M12 10.5v1" />
        </svg>
      );
    case "BUILDPACKAGE":
      return (
        <svg
          className="w-4.5 h-4.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Travel suitcase with handle, wheels, and airplane taking off */}
          <rect x="5" y="10" width="12" height="11" rx="2" />
          <path d="M8 10V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
          <path d="M8 21v1m6-1v1" />
          {/* Airplane swoosh */}
          <path d="M13 6l4-3 1 1-1.5 3.5 2 1-.8.8-1.7-.8-1.8 1.8z" />
        </svg>
      );
    case "CRUISE":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Front / bow view of cruise ship on ocean wave ripples */}
          <path d="M4 17c2 1 5 1.5 8 1.5s6-.5 8-1.5l-1-4H5l-1 4z" />
          <path d="M6 13h12v-3.5H6V13z" />
          <path d="M8 9.5V7h8v2.5" />
          <path d="M11 7V4.5h2V7" />
          <path d="M2 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0" />
        </svg>
      );
    default:
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
          />
        </svg>
      );
  }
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
    setCanScrollRight(hasOverflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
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
    <div className="relative w-full rounded-[14px] bg-white/70 backdrop-blur-md border border-white/60 p-[6px_8px] shadow-xs select-none">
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
          className="absolute left-1 top-1/2 -translate-y-1/2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 shadow-md text-slate-700 hover:bg-white text-[9px] cursor-pointer lg:hidden border border-neutral-200"
          aria-label="Scroll tabs left"
        >
          ◀
        </button>
      )}

      {/* Tabs Row: Compact pills that fit all 9 tabs comfortably without overflowing */}
      <div
        ref={tabsScrollRef}
        onScroll={checkScroll}
        className="flex items-center gap-1.5 overflow-x-auto scrollbar-none snap-x snap-mandatory py-0.5"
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
              className={`flex shrink-0 h-[36px] items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-all duration-150 outline-none select-none cursor-pointer snap-start ${isActive
                  ? "border font-medium shadow-2xs"
                  : "bg-white border border-neutral-200 text-slate-800 hover:bg-neutral-50 hover:border-neutral-300"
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
          className="absolute right-1 top-1/2 -translate-y-1/2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 shadow-md text-slate-700 hover:bg-white text-[9px] cursor-pointer lg:hidden border border-neutral-200"
          aria-label="Scroll tabs right"
        >
          ▶
        </button>
      )}
    </div>
  );
}

export default ModuleTabs;
