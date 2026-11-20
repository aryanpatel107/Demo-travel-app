"use client";

import React, { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import useModuleHome from "@/hooks/useModuleHome";
import SearchWidget from "@/components/home/SearchWidget";
import { ModuleHero } from "./ModuleHero";
import { ModuleTabs } from "./ModuleTabs";
import { normalizeModuleKey } from "@/lib/navigation";

export interface ModuleShellProps {
  module: string;
  onTabChange?: (tab: string) => void;
  resolvedPrimary?: string;
  initialValues?: Record<string, unknown>;
}

export function ModuleShell({
  module,
  onTabChange,
  resolvedPrimary: customPrimary,
  initialValues,
}: ModuleShellProps) {
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary =
    customPrimary || primaryColor || branding?.primaryColor || "#0284c7";
  const normalizedModule = normalizeModuleKey(module) || "HOTEL";

  const { data: layout, loading } = useModuleHome(normalizedModule);

  let searchParams: ReturnType<typeof useSearchParams> | null = null;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    searchParams = useSearchParams();
  } catch {
    // Graceful fallback if not inside a Suspense boundary
  }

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
    <div className="relative w-full">
      {/* 1. Unified Multi-Scene Module Hero */}
      <ModuleHero module={normalizedModule} />

      {/* 2. Overlapping Module Search Shell Card */}
      <section className="relative z-30 mx-auto -mt-6 sm:-mt-8 md:-mt-10 max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl md:rounded-3xl border border-slate-100/90 bg-white p-4 sm:p-7 shadow-2xl backdrop-blur-md">
          {/* Single Module Tab Bar */}
          <ModuleTabs
            activeTab={normalizedModule}
            onTabChange={onTabChange}
            resolvedPrimary={resolvedPrimary}
          />

          {/* Dynamic SearchWidget: Exactly one per page */}
          <div className="mt-5 sm:mt-6">
            {loading && !layout ? (
              <div className="h-28 bg-slate-100 rounded-2xl animate-pulse" />
            ) : layout?.search?.fields ? (
              <SearchWidget
                fields={layout.search.fields}
                actionUrl={layout.search.actionUrl}
                module={normalizedModule}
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
