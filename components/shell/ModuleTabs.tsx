"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import {
  normalizeModuleKey,
  saveModuleScroll,
  resolveBrandModules,
  DEFAULT_ICONS,
  moduleHref,
  parseModule,
  ServiceModuleItem,
} from "@/lib/navigation";

function isRealImageUrl(url?: string): boolean {
  if (!url || typeof url !== "string") return false;
  const clean = url.trim();
  return (
    (clean.startsWith("/") ||
      clean.startsWith("http://") ||
      clean.startsWith("https://") ||
      clean.startsWith("data:")) &&
    /\.(svg|png|jpg|jpeg|webp|gif)($|\?)/i.test(clean)
  );
}

function ModuleTabSvgIcon({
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
          {/* Symmetrical Hotel Building with Windows, Doorway and Parapet */}
          <rect x="4" y="3" width="16" height="18" rx="2" fill={color} fillOpacity={0.12} />
          <path d="M9 21v-4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4" />
          <path d="M7.5 7h2.5v2H7.5zM14 7h2.5v2H14zM7.5 11h2.5v2H7.5zM14 11h2.5v2H14z" fill={color} stroke="none" />
          <path d="M2 21h20M8 3v-1h8v1" />
        </svg>
      );
    case "TOUR":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 22 24"
          fill="none"
        >
          {/* Authentic GujjuTours Hot Air Balloon with Basket and Clouds */}
          <path
            d="M7.93 24c-.11-.04-.23-.07-.34-.11-.8-.32-1.32-.91-1.37-1.79-.06-1-.01-2-.01-3.02h1.34v-1.5h-1.65c-.04-.28-.1-.54-.12-.8-.03-.64-.15-1.25-.41-1.83-.05-.13-.13-.18-.28-.18-1 0-2.03.01-3.04 0-1.06 0-1.92-.8-2.04-1.89-.1-1.02.56-2 1.55-2.25.28-.07.57-.07.88-.1C1.75 8.48 1.84 6.43 2.8 4.45 3.5 2.97 4.58 1.85 5.97 1.01 8.56-.56 12.95-.3 15.46 2.79c.78-.6 1.64-.8 2.58-.48.93.31 1.53.99 1.81 1.94.26.02.51.02.75.06.85.16 1.45.97 1.38 1.85-.07.88-.78 1.6-1.65 1.61-.93.02-1.86.01-2.79.01h-.25c-.03.39-.06.76-.1 1.13-.22 1.73-.93 3.22-2.14 4.45-.7.71-1.25 1.5-1.45 2.51-.09.43-.1.88-.16 1.32-.02.14-.06.27-.09.42h-1.64v1.5h1.32v.06c0 .98.02 1.95-.01 2.93-.03.91-.7 1.67-1.58 1.88-.05.01-.1.03-.15.05h-3.41zM10.1 16.16c.01-.12.01-.24.03-.34.08-.63.13-1.28.27-1.9.14-.65.39-1.27.56-1.92.7-2.7.66-5.41.05-8.12-.16-.71-.38-1.39-.79-2-.41-.59-.78-.61-1.16 0-.27.45-.5 1-.66 1.45-.55 1.82-.67 3.69-.58 5.58.06 1.25.24 2.49.67 3.68.27.76.46 1.54.55 2.36.04.4.08.8.12 1.21h1zM11.78 1.84c.11.3.22.57.31.85.43 1.33.64 2.7.71 4.08.1 1.89-.02 3.75-.51 5.58-.22.81-.47 1.63-.66 2.45-.1.44-.11.9-.16 1.38h.67c.03-.19.05-.34.08-.5.26-1.29.88-2.36 1.79-3.27 1.19-1.18 1.8-2.65 1.88-4.33.11-2.67-1.48-5.17-3.89-6.16-.07-.04-.13-.05-.22-.08zM7.49 1.83h-.14C4.5 2.95 2.83 6.2 3.53 9.24c.3 1.28.93 2.36 1.86 3.26.6.59 1.06 1.28 1.34 2.07.18.5.3 1.03.45 1.54h.59c0-.06 0-.11 0-.17-.05-1.08-.31-2.11-.63-3.14-.85-2.68-.87-5.43-.45-8.18.15-.96.4-1.89.8-2.82zM11.68 20.49H7.57v1.44c.02.36.29.64.64.65.95.01 1.89.01 2.84 0 .35-.01.62-.29.63-.65v-1.44z"
            fill={color}
          />
          <path
            d="M18.53 16.16h-1.33c-.08-.82.57-1.74 1.41-2 .84-.25 1.59-.05 2.16.62.56.66.69 1.42.34 2.23-.35.82-.99 1.25-1.87 1.26-1.36.02-2.72.01-4.1 0v-1.4c.08 0 .16 0 .24 0 1.27 0 2.55 0 3.82 0 .52 0 .86-.49.67-.96-.1-.26-.35-.44-.62-.44-.27-.01-.54.16-.65.43-.03.07-.05.15-.07.25z"
            fill={color}
          />
          <path
            d="M.71 19.66v-1.37h3.4v1.37H.71z"
            fill={color}
          />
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
          {/* Beach Umbrella and Sun Lounger */}
          <path
            d="M3 11c0-4.4 3.6-8 8-8s8 3.6 8 8H3z"
            fill={color}
            fillOpacity={0.15}
          />
          <path d="M11 3v13c0 .6-.4 1-1 1" />
          <path d="M7 11c1-2 2.5-3 4-3s3 1 4 3" />
          <path d="M5 19l4-3h11l1.5 3" />
          <path d="M9 16v3M17 16v3" />
        </svg>
      );
    case "FLIGHT":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Commercial Passenger Airliner Jet (Angled ~45 deg) */}
          <path
            d="M21 3.5a1.8 1.8 0 0 0-2.5 0l-5 5L3.8 6.2a1 1 0 0 0-1.2 1.4l5.5 5.5-2.5 2.5-2.2-.6a.8.8 0 0 0-.9.9l.7 2.2 2.2.7a.8.8 0 0 0 .9-.9l-.6-2.2 2.5-2.5 5.5 5.5a1 1 0 0 0 1.4-1.2l-2.3-9.7 5-5a1.8 1.8 0 0 0 0-2.5z"
            fill={color}
            fillOpacity={0.18}
          />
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
          {/* Airport Transfer Van / Shuttle Bus */}
          <path
            d="M2 15V8a2 2 0 0 1 2-2h10l4 4h3a1 1 0 0 1 1 1v4a2 2 0 0 1-2 2h-1"
            fill={color}
            fillOpacity={0.15}
          />
          <path d="M2 15h3m6 0h6" />
          <path d="M14 6v4h6" />
          <path d="M6 10h4" />
          <circle cx="7" cy="16" r="2" fill="#fff" stroke={color} strokeWidth={1.7} />
          <circle cx="17" cy="16" r="2" fill="#fff" stroke={color} strokeWidth={1.7} />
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
          {/* Passport Booklet with Photo Box and Seal */}
          <rect x="4" y="3" width="16" height="18" rx="2" fill={color} fillOpacity={0.15} />
          <rect x="7" y="6" width="4.5" height="5.5" rx="1" />
          <path d="M14 7h3M14 10h3M7 15h10M7 18h7" />
          <circle cx="16.5" cy="14.5" r="2" fill={color} stroke="none" />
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
          {/* Food Cloche Dome on Serving Platter */}
          <circle cx="12" cy="5" r="1.5" fill={color} stroke="none" />
          <path
            d="M4 16c0-4.4 3.6-8 8-8s8 3.6 8 8H4z"
            fill={color}
            fillOpacity={0.15}
          />
          <path d="M2 19h20M5 19v1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1" />
        </svg>
      );
    case "BUILDPACKAGE":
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
          {/* Suitcase with Travel Accent */}
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          <rect x="4" y="6" width="16" height="15" rx="2" fill={color} fillOpacity={0.15} />
          <path d="M9 6v15M15 6v15" strokeDasharray="2 2" />
          <path d="M11 11l3 2.5-3 2.5v-1.5l1.5-1-1.5-1z" fill={color} stroke="none" />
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
          {/* Cruise Ship Liner on Ocean Waves */}
          <path
            d="M3 15l2 3h14l2-3H3z"
            fill={color}
            fillOpacity={0.2}
          />
          <path d="M6 15v-3h12v3" />
          <path d="M8 12V9h8v3" />
          <path d="M11 9V6h2v3" fill={color} stroke="none" />
          <path d="M2 20c1.5.8 3 .8 4.5 0s3-.8 4.5 0 3 .8 4.5 0 3-.8 4.5 0" />
        </svg>
      );
    default:
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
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
    customPrimary || primaryColor || branding?.primaryColor || "#0284c7";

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
    <div className="relative w-full rounded-[12px] bg-white/70 backdrop-blur-md border border-white/60 p-[6px_8px] shadow-xs select-none">
      {/* Left Fade Edge (below 1024px) */}
      {canScrollLeft && (
        <div className="pointer-events-none absolute left-2 top-[6px] bottom-[6px] w-6 bg-gradient-to-r from-white/90 to-transparent z-10 lg:hidden rounded-l-[10px]" />
      )}

      {/* Left Arrow (only when overflowing below 1024px) */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() =>
            tabsScrollRef.current?.scrollBy({ left: -160, behavior: "smooth" })
          }
          className="absolute left-1 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-md text-slate-700 hover:bg-white text-[10px] cursor-pointer lg:hidden border border-neutral-200"
          aria-label="Scroll tabs left"
        >
          ◀
        </button>
      )}

      {/* Tabs Row: Desktop (>=1024px) all on ONE row, no scrollbar track; below 1024px horizontal scroll with snap */}
      <div
        ref={tabsScrollRef}
        onScroll={checkScroll}
        className="flex items-center gap-[6px] overflow-x-auto lg:overflow-x-visible lg:flex-nowrap scrollbar-none snap-x snap-mandatory py-0.5"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {modules.map((m, index) => {
          const code = (m.serviceCode || m.code || "").toUpperCase();
          const serviceName = m.serviceName || m.name || "Service";
          const iconUrl =
            m.serviceIcon || (typeof m.icon === "string" ? m.icon : "");
          const isActive = normalizedActive === code;
          const defaultEmoji = DEFAULT_ICONS[code] || "✨";

          return (
            <button
              key={`module-tab-${index}-${code}`}
              type="button"
              onClick={() => handleTabClick(code)}
              className={`flex shrink-0 h-[36px] items-center gap-[6px] rounded-full px-[14px] text-[13px] font-medium whitespace-nowrap transition-all duration-150 outline-none select-none cursor-pointer snap-start ${
                isActive
                  ? "border font-semibold shadow-2xs"
                  : "bg-white border border-neutral-200 text-slate-700 hover:bg-neutral-50 hover:border-neutral-300"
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
              {brandKey === "wanderly" || !isRealImageUrl(iconUrl) ? (
                <ModuleTabSvgIcon module={code} color={resolvedPrimary || "#2882c5"} />
              ) : (
                <img
                  src={iconUrl}
                  alt={serviceName}
                  className="h-4 w-4 object-contain"
                />
              )}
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
            tabsScrollRef.current?.scrollBy({ left: 160, behavior: "smooth" })
          }
          className="absolute right-1 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-md text-slate-700 hover:bg-white text-[10px] cursor-pointer lg:hidden border border-neutral-200"
          aria-label="Scroll tabs right"
        >
          ▶
        </button>
      )}
    </div>
  );
}

export default ModuleTabs;
