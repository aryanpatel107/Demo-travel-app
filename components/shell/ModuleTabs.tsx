"use client";

import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as Popover from "@radix-ui/react-popover";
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
    <div className="relative flex items-center justify-center w-[15px] h-[15px] shrink-0">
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
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [containerWidth, setContainerWidth] = useState<number>(() => {
    if (typeof window !== "undefined") {
      return Math.min(1100, Math.max(200, window.innerWidth - 32));
    }
    return 1100;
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
    const el = containerRef.current;
    if (!el) return;

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentBoxSize) {
          const width =
            entry.contentBoxSize[0]?.inlineSize ?? entry.contentRect.width;
          setContainerWidth(width);
        } else {
          setContainerWidth(entry.contentRect.width);
        }
      }
      checkMobile();
    });

    ro.observe(el);
    window.addEventListener("resize", checkMobile);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", checkMobile);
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

  // Measured width per tab: padding(24px) + icon(15px) + gap(6px) + text(charCount * 7.2px)
  // Example: "Hotels" (6 chars) -> 24 + 15 + 6 + 43 = 88px.
  // Gap between pills is 4px.
  const { visibleTabs, overflowTabs } = useMemo(() => {
    if (isMobile) {
      return { visibleTabs: modules, overflowTabs: [] };
    }

    const MORE_BTN_WIDTH = 74; // "More ▾" button width + gap
    const GAP = 4;
    const paddingOffset = 16; // container horizontal padding
    const available = Math.max(200, containerWidth - paddingOffset);

    // Calculate individual estimated widths
    const tabWidths = modules.map((m) => {
      const name = m.serviceName || m.name || "Service";
      // 24px padding + 15px icon + 6px icon gap + approx text width
      return Math.round(24 + 15 + 6 + name.length * 7.2);
    });

    const totalWidthAll =
      tabWidths.reduce((acc, w) => acc + w, 0) + (modules.length - 1) * GAP;

    // If all fit cleanly without "More" button
    if (totalWidthAll <= available) {
      return { visibleTabs: modules, overflowTabs: [] };
    }

    // Need "More" popover: find how many fit leaving room for More button
    const targetWidth = available - MORE_BTN_WIDTH - GAP;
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
      // Swap out the last visible tab
      const displaced = visible.pop()!;
      visible.push(activeItem);
      overflow.splice(activeInOverflowIndex, 1, displaced);
    }

    return { visibleTabs: visible, overflowTabs: overflow };
  }, [isMobile, containerWidth, modules, normalizedActive]);

  // Mobile layout (< 640px): horizontal scroll with snap and fade edges
  if (isMobile) {
    return (
      <div
        ref={containerRef}
        className="relative flex w-full max-w-[1100px] rounded-full bg-white/85 backdrop-blur-md border border-white/70 p-1 shadow-xs select-none"
      >
        {canScrollLeft && (
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-white/95 to-transparent z-10 rounded-l-full" />
        )}

        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className="flex items-center w-full gap-1 overflow-x-auto scrollbar-none snap-x snap-mandatory py-0.5 px-0.5"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {modules.map((m, index) => {
            const code = (m.serviceCode || m.code || "").toUpperCase();
            const serviceName = m.serviceName || m.name || "Service";
            const isActive = normalizedActive === code;

            return (
              <button
                key={`mob-tab-${index}-${code}`}
                type="button"
                onClick={() => handleTabClick(code)}
                className={`flex shrink-0 h-[34px] items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium whitespace-nowrap transition-all duration-150 outline-none select-none cursor-pointer snap-start ${
                  isActive
                    ? "border font-semibold shadow-2xs"
                    : "bg-white border border-neutral-200/90 text-slate-800 hover:bg-neutral-50 shadow-2xs"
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
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-white/95 to-transparent z-10 rounded-r-full" />
        )}
      </div>
    );
  }

  // Desktop / Tablet layout (>= 640px): Fit-aware with Radix Popover for overflow
  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-between w-full max-w-[1100px] h-[44px] rounded-full sm:rounded-[20px] bg-white/85 backdrop-blur-md border border-white/70 px-2 py-1 shadow-xs select-none"
    >
      <div className="flex items-center gap-1 w-full overflow-hidden">
        {visibleTabs.map((m, index) => {
          const code = (m.serviceCode || m.code || "").toUpperCase();
          const serviceName = m.serviceName || m.name || "Service";
          const isActive = normalizedActive === code;

          return (
            <button
              key={`module-tab-${index}-${code}`}
              type="button"
              onClick={() => handleTabClick(code)}
              className={`flex shrink-0 h-[34px] items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium whitespace-nowrap transition-all duration-150 outline-none select-none cursor-pointer ${
                isActive
                  ? "border font-semibold shadow-2xs"
                  : "bg-white border border-neutral-200/90 text-slate-800 hover:bg-neutral-50 hover:border-neutral-300 shadow-2xs"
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
                className="flex shrink-0 h-[34px] items-center gap-1 rounded-full px-3 text-[12.5px] font-medium bg-white border border-neutral-200/90 text-slate-700 hover:bg-neutral-50 hover:text-slate-900 shadow-2xs cursor-pointer select-none ml-auto"
                aria-label="More modules"
              >
                <span>More</span>
                <span className="text-[10px] text-slate-400">▾</span>
              </button>
            </Popover.Trigger>

            <Popover.Portal>
              <Popover.Content
                align="end"
                sideOffset={6}
                className="z-50 min-w-[160px] rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl outline-none"
              >
                <div className="flex flex-col gap-0.5">
                  {overflowTabs.map((m) => {
                    const code = (m.serviceCode || m.code || "").toUpperCase();
                    const serviceName = m.serviceName || m.name || "Service";
                    const isActive = normalizedActive === code;

                    return (
                      <button
                        key={`more-tab-${code}`}
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          handleTabClick(code);
                        }}
                        className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-[12.5px] font-medium transition-colors cursor-pointer ${
                          isActive
                            ? "bg-sky-50 font-semibold text-[#2882c5]"
                            : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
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
