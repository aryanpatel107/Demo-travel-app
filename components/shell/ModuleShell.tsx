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

  if (process.env.NODE_ENV !== "production" && propModule) {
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
      const urlMod = parseModule(searchParams);
      const layoutMod = layout?.module
        ? normalizeModuleKey(layout.module)
        : null;
      if (layoutMod && (shellMod !== urlMod || layoutMod !== urlMod)) {
        console.error(
          `[ModuleShell Guard] Module mismatch detected! urlModule="${urlMod}", shellModule="${shellMod}", layoutModule="${layoutMod}"`
        );
      }
    }
  }, [normalizedModule, searchParams, layout?.module]);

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

      {/* 2. Overlapping Module Search Shell Card */}
      <section className="relative z-30 mx-auto -mt-6 sm:-mt-8 md:-mt-10 max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl md:rounded-3xl border border-slate-100/90 bg-white p-4 sm:p-7 shadow-2xl backdrop-blur-md">
          {/* Single Module Tab Bar */}
          <ModuleTabs
            activeModule={normalizedModule}
            onTabClick={(key) => {
              onTabChange?.(key);
              router.replace(moduleHref(key), { scroll: false });
            }}
            resolvedPrimary={resolvedPrimary}
          />

          {/* Dynamic SearchWidget: Exactly one per page */}
          <div className="mt-5 sm:mt-6">
            {loading && !layout ? (
              <div className="h-28 bg-slate-100 rounded-2xl animate-pulse" />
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
