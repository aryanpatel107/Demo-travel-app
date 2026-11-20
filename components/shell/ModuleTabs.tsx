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
              {iconUrl ? (
                <img
                  src={iconUrl}
                  alt={serviceName}
                  className="h-4 w-4 object-contain"
                />
              ) : (
                <span className="text-[16px] leading-none">{defaultEmoji}</span>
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
