"use client";

import React, { useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import useModuleHome from "@/hooks/useModuleHome";
import SearchWidget from "@/components/home/SearchWidget";
import { ModuleHero } from "./ModuleHero";
import { ModuleTabs } from "./ModuleTabs";
import { normalizeModuleKey, parseModule, moduleHref } from "@/lib/navigation";

export interface ModuleShellProps {
  module?: string;
  onTabChange?: (tab: string) => void;
  resolvedPrimary?: string;
  initialValues?: Record<string, unknown>;
  compact?: boolean;
}

export function ModuleShell({
  module: propModule,
  onTabChange,
  resolvedPrimary: customPrimary,
  initialValues,
  compact = false,
}: ModuleShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary =
    customPrimary || primaryColor || branding?.primaryColor || "#0284c7";

  const urlModule = parseModule(searchParams);
  const normalizedModule =
    (propModule ? normalizeModuleKey(propModule) : null) || urlModule;

  const hasExplicitUrlModule = searchParams ? searchParams.has("module") : false;

  if (process.env.NODE_ENV !== "production" && propModule && hasExplicitUrlModule) {
    const normProp = normalizeModuleKey(propModule);
    if (normProp && normProp !== urlModule) {
      console.error(
        `[ModuleShell] Module mismatch: prop="${normProp}" vs url="${urlModule}"`
      );
    }
  }

  const { data: layout, loading } = useModuleHome(normalizedModule);

  // Dev-only guard: if shell module, URL module, or layout module differ, console.error with the three values
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const shellMod = normalizedModule;
      const urlMod = hasExplicitUrlModule ? parseModule(searchParams) : shellMod;
      const layoutMod = layout?.module
        ? normalizeModuleKey(layout.module)
        : null;
      if (layoutMod && (shellMod !== urlMod || layoutMod !== shellMod)) {
        console.error(
          `[ModuleShell Guard] Module mismatch detected! urlModule="${urlMod}", shellModule="${shellMod}", layoutModule="${layoutMod}"`
        );
      }
    }
  }, [normalizedModule, searchParams, layout?.module, hasExplicitUrlModule]);

  const effectiveInitialValues = useMemo(() => {
    if (initialValues) return initialValues;
    if (!searchParams) return undefined;
    const parsed: Record<string, unknown> = {};
    searchParams.forEach((val, key) => {
      parsed[key] = val;
    });
    return Object.keys(parsed).length > 0 ? parsed : undefined;
  }, [initialValues, searchParams]);

  return (
    <div className="relative w-full" data-shell-module={normalizedModule}>
      {/* 1. Unified Multi-Scene Module Hero */}
      <ModuleHero key={normalizedModule} module={normalizedModule} compact={compact} />

      {/* 2. Overlapping Module Search Shell */}
      <section className="relative z-30 mx-auto -mt-8 sm:-mt-10 md:-mt-12 w-full max-w-[1100px] px-4">
        {/* Connected Unit: Single wrapper, single shadow & border */}
        <div
          data-search-unit="true"
          className="w-full rounded-[16px] shadow-lg border border-neutral-200/80 bg-white overflow-hidden"
          style={{ "--shell-pad": "16px" } as React.CSSProperties}
        >
          {/* Module Tab Strip: Flush on top, same width and horizontal padding */}
          <ModuleTabs
            activeModule={normalizedModule}
            onTabClick={(key) => {
              onTabChange?.(key);
              router.replace(moduleHref(key), { scroll: false });
            }}
            resolvedPrimary={resolvedPrimary}
          />

          {/* Dynamic SearchWidget Card: Flush below strip divider */}
          <div data-search-card="true" className="w-full bg-white">
            {loading && !layout ? (
              <div className="h-28 bg-white/90 p-3 animate-pulse" />
            ) : layout?.search?.fields ? (
              <SearchWidget
                key={normalizedModule}
                module={normalizedModule}
                submitLabel={layout.search?.submitLabel}
                fields={layout.search.fields}
                actionUrl={layout.search.actionUrl}
                resolvedPrimary={resolvedPrimary}
                initialValues={effectiveInitialValues}
              />
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ModuleShell;
