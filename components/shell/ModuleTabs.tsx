"use client";

import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as Popover from "@radix-ui/react-popover";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useLocalization } from "@/components/localization/LocalizationContext";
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
  const norm = (module || "").toUpperCase();
  switch (norm) {
    case "HOTEL":
    case "HOTELS":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Exact Lucide Building2 Hotel matching live site */}
          <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
          <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
          <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
          <path d="M10 6h4" />
          <path d="M10 10h4" />
          <path d="M10 14h4" />
          <path d="M10 18h4" />
        </svg>
      );
    case "TOUR":
    case "TOURS":
    case "ACTIVITY":
    case "ACTIVITIES":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 22 24"
          fill="none"
        >
          {/* Authentic GujjuTours Hot Air Balloon with Basket and Clouds matching live site */}
          <path
            d="M7.93 24c-.11-.04-.23-.07-.34-.11-.8-.32-1.32-.91-1.37-1.79-.06-1-.01-2-.01-3.02h1.34v-1.5h-1.65c-.04-.28-.1-.54-.12-.8-.03-.64-.15-1.25-.41-1.83-.05-.13-.13-.18-.28-.18-1 0-2.03.01-3.04 0-1.06 0-1.92-.8-2.04-1.89-.1-1.02.56-2 1.55-2.25.28-.07.57-.07.88-.1C1.75 8.48 1.84 6.43 2.8 4.45 3.5 2.97 4.58 1.85 5.97 1.01 8.56-.56 12.95-.3 15.46 2.79c.78-.6 1.64-.8 2.58-.48.93.31 1.53.99 1.81 1.94.26.02.51.02.75.06.85.16 1.45.97 1.38 1.85-.07.88-.78 1.6-1.65 1.61-.93.02-1.86.01-2.79.01h-.25c-.03.39-.06.76-.1 1.13-.22 1.73-.93 3.22-2.14 4.45-.7.71-1.25 1.5-1.45 2.51-.09.43-.1.88-.16 1.32-.02.14-.06.27-.09.42h-1.64v1.5h1.32v.06c0 .98.02 1.95-.01 2.93-.03.91-.7 1.67-1.58 1.88-.05.01-.1.03-.15.05h-3.41zM10.1 16.16c.01-.12.01-.24.03-.34.08-.63.13-1.28.27-1.9.14-.65.39-1.27.56-1.92.7-2.7.66-5.41.05-8.12-.16-.71-.38-1.39-.79-2-.41-.59-.78-.61-1.16 0-.27.45-.5 1-.66 1.45-.55 1.82-.67 3.69-.58 5.58.06 1.25.24 2.49.67 3.68.27.76.46 1.54.55 2.36.04.4.08.8.12 1.21h1zM11.78 1.84c.11.3.22.57.31.85.43 1.33.64 2.7.71 4.08.1 1.89-.02 3.75-.51 5.58-.22.81-.47 1.63-.66 2.45-.1.44-.11.9-.16 1.38h.67c.03-.19.05-.34.08-.5.26-1.29.88-2.36 1.79-3.27 1.19-1.18 1.8-2.65 1.88-4.33.11-2.67-1.48-5.17-3.89-6.16-.07-.04-.13-.05-.22-.08zM7.49 1.83h-.14C4.5 2.95 2.83 6.2 3.53 9.24c.3 1.28.93 2.36 1.86 3.26.6.59 1.06 1.28 1.34 2.07.18.5.3 1.03.45 1.54h.59c0-.06 0-.11 0-.17-.05-1.08-.31-2.11-.63-3.14-.85-2.68-.87-5.43-.45-8.18.15-.96.4-1.89.8-2.82zM11.68 20.49H7.57v1.44c.02.36.29.64.64.65.95.01 1.89.01 2.84 0 .35-.01.62-.29.63-.65v-1.44z"
            fill={color}
          />
          <path
            d="M18.53 16.16h-1.33c-.08-.82.57-1.74 1.41-2 .84-.25 1.59-.05 2.16.62.56.66.69 1.42.34 2.23-.35.82-.99 1.25-1.87 1.26-1.36.02-2.72.01-4.1 0v-1.4c.08 0 .16 0 .24 0 1.27 0 2.55 0 3.82 0 .52 0 .86-.49.67-.96-.1-.26-.35-.44-.62-.44-.27-.01-.54.16-.65.43-.03.07-.05.15-.07.25z"
            fill={color}
          />
          <path d="M.71 19.66v-1.37h3.4v1.37H.71z" fill={color} />
        </svg>
      );
    case "PACKAGE":
    case "PACKAGES":
    case "HOLIDAY":
    case "HOLIDAYS":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Beach Umbrella and Sun Lounger matching live site */}
          <path d="M14 3a6 6 0 0 1 6 6H8a6 6 0 0 1 6-6z" />
          <path d="M14 9v11" />
          <path d="M14 3v6" />
          <path d="M3 16l4-3h6l2 3" />
          <path d="M5 16v3M13 16v3" />
          <path d="M2 20h19" />
        </svg>
      );
    case "FLIGHT":
    case "FLIGHTS":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Exact Lucide Plane Airliner matching live site */}
          <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
        </svg>
      );
    case "TRANSFER":
    case "TRANSFERS":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Airport Transfer Van / Shuttle Bus matching live site */}
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-1.1 0-2 .9-2 2v7h2" />
          <circle cx="7" cy="17" r="2" />
          <path d="M9 17h6" />
          <circle cx="17" cy="17" r="2" />
        </svg>
      );
    case "VISA":
    case "VISAS":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Passport Document Booklet with Star Seal Award matching live site */}
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="12" cy="11" r="3.5" />
          <path
            d="m12 9 .7 1.5 1.7.2-1.2 1.2.3 1.7-1.5-.8-1.5.8.3-1.7-1.2-1.2 1.7-.2z"
            fill={color}
            stroke="none"
          />
          <path d="M8 17h8" />
        </svg>
      );
    case "RESTAURANT":
    case "RESTAURANTS":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Hanging Restaurant Signboard with Food Cloche matching live site */}
          <path d="M2 3h20" />
          <path d="M6 3v3M18 3v3" />
          <rect x="3" y="6" width="18" height="15" rx="3" />
          <path d="M7 16h10" />
          <path d="M8 16a4 4 0 0 1 8 0" />
          <circle cx="12" cy="11" r="1" fill={color} stroke="none" />
        </svg>
      );
    case "BUILDPACKAGE":
    case "BUILD_PACKAGE":
    case "BUILD-PACKAGE":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Suitcase with Flight Route Curve and Plane matching live site */}
          <rect x="4" y="8" width="14" height="13" rx="2" />
          <path d="M8 8V6a2 2 0 0 1 4 0v2" />
          <path d="M11 8v13" />
          <path d="M15 14a6 6 0 0 0 5-6" strokeDasharray="2 2" />
          <path d="m19 6 3 1-1.5 1.5L20 10l-1-2-2-1z" fill={color} stroke="none" />
        </svg>
      );
    case "CRUISE":
    case "CRUISES":
      return (
        <svg
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Cruise Ship Liner Bow View with Waves matching live site */}
          <path d="M12 2v4" />
          <path d="M7 6h10" />
          <path d="M5 10h14" />
          <path d="M4 14h16" />
          <path d="M4 14l2 6h12l2-6" />
          <path d="M12 10v10" />
          <path d="M2 21c2.5 1 4.5 1 7 0s4.5-1 7 0 4.5 1 6 0" />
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
  const { t, translateText } = useLocalization();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [availableWidth, setAvailableWidth] = useState<number>(() => {
    if (typeof window !== "undefined") {
      return Math.min(1036, Math.max(200, window.innerWidth - 64));
    }
    return 1036;
  });
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 640;
    }
    return false;
  });
  const [moreOpen, setMoreOpen] = useState<boolean>(false);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);

  const { remoteConfig, branding, brandKey, primaryColor } = useAppConfig();
  const resolvedPrimary =
    customPrimary || primaryColor || branding?.primaryColor || "#2882c5";

  const modules = useMemo(() => {
    return resolveBrandModules(
      brandKey || "wanderly",
      remoteConfig?.websiteModules as ServiceModuleItem[] | undefined,
      branding?.modules as ServiceModuleItem[] | undefined
    );
  }, [brandKey, remoteConfig?.websiteModules, branding?.modules]);

  const urlModule = parseModule(searchParams);
  const normalizedActive =
    normalizeModuleKey(activeModule || activeTab) || urlModule;

  // Handle ResizeObserver & mobile check (<640px)
  useEffect(() => {
    const checkViewport = () => {
      const w = window.innerWidth;
      setIsMobile(w < 640);
      const measured = containerRef.current?.clientWidth;
      if (measured && measured > 0) {
        setAvailableWidth(Math.max(200, measured - 32));
      } else {
        setAvailableWidth(Math.min(1036, Math.max(200, w - 64)));
      }
    };

    checkViewport();
    window.addEventListener("resize", checkViewport);

    const el = containerRef.current;
    let ro: ResizeObserver | null = null;
    if (el) {
      ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width;
          if (w > 0) {
            setAvailableWidth(w);
          }
        }
      });
      ro.observe(el);
    }

    return () => {
      window.removeEventListener("resize", checkViewport);
      ro?.disconnect();
    };
  }, []);

  // Check scroll state for mobile horizontal view
  const checkScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    if (isMobile) {
      checkScroll();
    }
  }, [isMobile, checkScroll]);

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

  const { visibleTabs, overflowTabs } = useMemo(() => {
    if (isMobile) {
      return { visibleTabs: modules, overflowTabs: [] };
    }

    const MORE_BTN_WIDTH = 74; // "More ▾" button width
    const GAP = 8;

    // Compact pill widths: padding 24px (px-3) + icon 16px + gap 6px + border 2px = 48px base + ~7.5px per char
    const tabWidths = modules.map((m) => {
      const name = m.serviceName || m.name || "Service";
      return Math.round(48 + name.length * 7.5);
    });

    const totalWidthAll =
      tabWidths.reduce((acc, w) => acc + w, 0) + (modules.length - 1) * GAP;

    // If all fit cleanly without "More" button
    if (totalWidthAll <= availableWidth) {
      return { visibleTabs: modules, overflowTabs: [] };
    }

    // Need "More" popover: find how many fit leaving room for More button
    const targetWidth = availableWidth - MORE_BTN_WIDTH - GAP;
    let currentWidth = 0;
    const visible: ServiceModuleItem[] = [];
    const overflow: ServiceModuleItem[] = [];

    for (let i = 0; i < modules.length; i++) {
      const w = tabWidths[i];
      const nextWidth = visible.length === 0 ? w : currentWidth + GAP + w;
      if (nextWidth <= targetWidth) {
        visible.push(modules[i]);
        currentWidth = nextWidth;
      } else {
        overflow.push(modules[i]);
      }
    }

    // RULE: "The active tab is never hidden: if it is in the overflow, swap it into the visible row."
    const activeInOverflowIndex = overflow.findIndex((m) => {
      const c = (m.serviceCode || m.code || "").toUpperCase();
      return c === normalizedActive;
    });

    if (activeInOverflowIndex !== -1 && visible.length > 0) {
      const activeItem = overflow[activeInOverflowIndex];
      const displaced = visible.pop()!;
      visible.push(activeItem);
      overflow.splice(activeInOverflowIndex, 1, displaced);
    }

    return { visibleTabs: visible, overflowTabs: overflow };
  }, [isMobile, availableWidth, modules, normalizedActive]);

  // Mobile layout (< 640px): horizontal scroll with snap and fade edges
  if (isMobile) {
    return (
      <div
        ref={containerRef}
        data-tab-strip="true"
        data-module-tabs="true"
        className="relative flex items-center w-full bg-white/95 backdrop-blur-md border-b border-neutral-200/80 px-[var(--shell-pad,16px)] pt-2 pb-[5px] select-none"
      >
        {canScrollLeft && (
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-white/95 to-transparent z-10" />
        )}

        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className="flex items-center w-full gap-1.5 overflow-x-auto scrollbar-none snap-x snap-mandatory py-0.5"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {modules.map((m, index) => {
            const code = (m.serviceCode || m.code || "").toUpperCase();
            const serviceName = translateText(m.serviceName || m.name || "Service");
            const isActive = normalizedActive === code;

            return (
              <button
                key={`mob-tab-${index}-${code}`}
                type="button"
                data-module-tab="true"
                data-active-tab={isActive ? "true" : "false"}
                onClick={() => handleTabClick(code)}
                className={`flex shrink-0 h-[36px] items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition-all duration-150 outline-none select-none cursor-pointer snap-start ${
                  isActive
                    ? "border font-semibold shadow-2xs"
                    : "bg-white dark:bg-transparent border border-neutral-200/90 dark:border-transparent text-slate-800 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-white/10 shadow-2xs"
                }`}
                style={
                  isActive
                    ? {
                        borderColor: resolvedPrimary,
                        color: resolvedPrimary,
                        backgroundColor: `${resolvedPrimary}14`,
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

        {canScrollRight && (
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-white/95 to-transparent z-10" />
        )}
      </div>
    );
  }

  // Desktop / Tablet layout (>= 640px): Fit-aware with Radix Popover for overflow
  // Strip wrapper has same border-radius on top corners as card, flush on top, 1px bottom divider
  return (
    <div
      ref={containerRef}
      data-tab-strip="true"
      data-module-tabs="true"
      className="w-full bg-white/95 backdrop-blur-md border-b border-neutral-200/80 px-[var(--shell-pad,16px)] pt-2 pb-[5px] select-none"
    >
      <div className="w-full flex items-center justify-between gap-2">
        {visibleTabs.map((m, index) => {
          const code = (m.serviceCode || m.code || "").toUpperCase();
          const serviceName = translateText(m.serviceName || m.name || "Service");
          const isActive = normalizedActive === code;

          return (
            <button
              key={`module-tab-${index}-${code}`}
              type="button"
              data-module-tab="true"
              data-active-tab={isActive ? "true" : "false"}
              onClick={() => handleTabClick(code)}
              className={`flex shrink-0 h-[36px] items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition-all duration-150 outline-none select-none cursor-pointer ${
                isActive
                  ? "border font-semibold shadow-2xs"
                  : "bg-white dark:bg-transparent border border-neutral-200/90 dark:border-transparent text-slate-800 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-white/10 hover:border-neutral-300 shadow-2xs"
              }`}
              style={
                isActive
                  ? {
                      borderColor: resolvedPrimary,
                      color: resolvedPrimary,
                      backgroundColor: `${resolvedPrimary}14`,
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

        {/* Radix Popover for Overflow Tabs */}
        {overflowTabs.length > 0 && (
          <Popover.Root open={moreOpen} onOpenChange={setMoreOpen}>
            <Popover.Trigger asChild>
              <button
                type="button"
                className="flex shrink-0 h-[36px] items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold bg-white dark:bg-slate-800 border border-neutral-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:bg-neutral-50 dark:hover:bg-slate-700 hover:text-slate-900 shadow-2xs cursor-pointer select-none"
                aria-label="More modules"
              >
                <span>{t("label.more", "More")}</span>
                <span className="text-[11px] text-slate-400">▾</span>
              </button>
            </Popover.Trigger>

            <Popover.Portal>
              <Popover.Content
                align="end"
                sideOffset={6}
                className="z-50 min-w-[170px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-xl outline-none"
              >
                <div className="flex flex-col gap-0.5">
                  {overflowTabs.map((m) => {
                    const code = (m.serviceCode || m.code || "").toUpperCase();
                    const serviceName = translateText(m.serviceName || m.name || "Service");
                    const isActive = normalizedActive === code;

                    return (
                      <button
                        key={`more-tab-${code}`}
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          handleTabClick(code);
                        }}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors cursor-pointer ${
                          isActive
                            ? "bg-sky-50 font-semibold text-[#2882c5]"
                            : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900"
                        }`}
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
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        )}
      </div>
    </div>
  );
}

export default ModuleTabs;
