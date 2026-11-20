"use client";

import React, { useRef } from "react";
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
    <div className="relative flex items-center border-b border-slate-100 pb-3">
      <button
        type="button"
        onClick={() =>
          tabsScrollRef.current?.scrollBy({ left: -220, behavior: "smooth" })
        }
        className="hidden sm:flex shrink-0 items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors mr-2 shadow-sm text-xs cursor-pointer select-none"
        aria-label="Scroll left"
      >
        ◀
      </button>

      <div
        ref={tabsScrollRef}
        className="module-scrollbar flex items-center gap-2 sm:gap-2.5 overflow-x-auto flex-nowrap whitespace-nowrap -mx-1 px-1 flex-1 scroll-smooth pb-2 pt-1"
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
              className={`flex shrink-0 min-h-10 sm:min-h-11 items-center gap-2 sm:gap-2.5 rounded-full px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 outline-none select-none cursor-pointer ${
                isActive
                  ? "text-white shadow-md ring-2 ring-black/5"
                  : "bg-white border border-slate-200/90 text-slate-800 hover:bg-slate-50 hover:border-slate-300"
              }`}
              style={isActive ? { backgroundColor: resolvedPrimary } : undefined}
            >
              {iconUrl ? (
                <img
                  src={iconUrl}
                  alt={serviceName}
                  className={`h-4 w-4 sm:h-5 sm:w-5 object-contain transition-transform ${
                    isActive ? "brightness-0 invert scale-105" : ""
                  }`}
                  onError={(e) => {
                    // Fall back to emoji if image asset fails
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span className="text-base">{defaultEmoji}</span>
              )}
              <span>{serviceName}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() =>
          tabsScrollRef.current?.scrollBy({ left: 220, behavior: "smooth" })
        }
        className="hidden sm:flex shrink-0 items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors ml-2 shadow-sm text-xs cursor-pointer select-none"
        aria-label="Scroll right"
      >
        ▶
      </button>
    </div>
  );
}

export default ModuleTabs;
