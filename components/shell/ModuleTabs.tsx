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

function ModuleTabSvgIcon({ module }: { module: string }) {
  const norm = module.toUpperCase();
  switch (norm) {
    case "HOTEL":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      );
    case "TOUR":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 2a6.5 6.5 0 00-6.5 6.5c0 3.2 2 5.5 4.5 7.2v1.3h4v-1.3c2.5-1.7 4.5-4 4.5-7.2A6.5 6.5 0 0012 2z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 2c-2 2.2-3 4.5-3 6.5s1 4.5 3 6.2m0-12.7c2 2.2 3 4.5 3 6.5s-1 4.5-3 6.2M10.5 19h3m-2.5 2.5h2"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 10c.8-.5 1.5-.5 2.2 0M2.5 13c.8-.5 1.5-.5 2.2 0"
          />
        </svg>
      );
    case "PACKAGE":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 4.5c-2.8 0-5 2.2-5 4.5h10c0-2.3-2.2-4.5-5-4.5zM7 9v10M7 4.5V3"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12.5 14l3-3.5 6.5 1.5M15.5 10.5v6.5M20.5 12v5"
          />
        </svg>
      );
    case "FLIGHT":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.5 13.5l5.5-2 9-7.5-3 10.5 5.5-2 1.5 2-4 3-1.5 5-2-1.5 1-3.5-4-3-4 1.5-2-2z"
          />
        </svg>
      );
    case "TRANSFER":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 16h14a2 2 0 002-2v-4a2 2 0 00-2-2h-3l-2-3H8L6 8H5a2 2 0 00-2 2v4a2 2 0 002 2zm2 0v2m10-2v2M6.5 13a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm11 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"
          />
        </svg>
      );
    case "VISA":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 10h18M7 15h1m4 0h1m-7 4h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      );
    case "RESTAURANT":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4v2m-8 9a8 8 0 0116 0H4zm-1 3h18"
          />
        </svg>
      );
    case "BUILDPACKAGE":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2m-12 3h16a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2v-8a2 2 0 012-2zm4 5l3 3 5-5"
          />
        </svg>
      );
    case "CRUISE":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 18c1.5 1 3.5 1 5 0s3.5-1 5 0 3.5 1 5 0m-14-3l2-7h12l2 7H4zm4-7V5h8v3"
          />
        </svg>
      );
    default:
      return (
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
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
                <ModuleTabSvgIcon module={code} />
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
