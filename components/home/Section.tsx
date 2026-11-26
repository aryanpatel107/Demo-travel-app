"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import type { ModuleHomeSection } from "@/types/module-home.types";
import { getSectionComponent } from "./sections";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface SectionProps {
  section: ModuleHomeSection;
  resolvedPrimary?: string;
}

export default function Section({
  section,
  resolvedPrimary = "#0284c7",
}: SectionProps) {
  const { t, translateText } = useLocalization();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = useState<any[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState<number>(0);

  const abortControllerRef = useRef<AbortController | null>(null);

  const retry = useCallback(() => {
    setTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!section.dataSource && !section.dataSourceEndpoint) {
      setItems([]);
      setLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);

    const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5019";
    const rawPath = section.dataSource || section.dataSourceEndpoint || "";
    const cleanPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
    const directUrl = `${apiBase}${cleanPath}`;

    async function fetchData() {
      try {
        let res: Response;
        try {
          res = await fetch(directUrl, {
            signal: controller.signal,
            headers: { "X-Brand": "wanderly" },
            cache: "no-store",
          });
          if (!res.ok) throw new Error(`Status ${res.status}`);
        } catch {
          // Fall back to same-origin proxy if direct fetch is blocked
          res = await fetch(cleanPath, {
            signal: controller.signal,
            cache: "no-store",
          });
          if (!res.ok) throw new Error(`Proxy status ${res.status}`);
        }

        const text = await res.text();
        if (!text || !text.trim()) throw new Error("Empty response body from section endpoint");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let json: any;
        try {
          json = JSON.parse(text);
        } catch {
          throw new Error("Invalid JSON received from section endpoint");
        }
        const rawList = Array.isArray(json) ? json : json.items || json.data || (json ? [json] : []);

        // Deduplicate items by ID
        const seen = new Set<string>();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const deduped: any[] = [];
        for (const item of rawList) {
          const id = item.id || item.code || (item.origin && item.destination ? `${item.origin}-${item.destination}` : null);
          if (id) {
            if (!seen.has(id)) {
              seen.add(id);
              deduped.push(item);
            }
          } else {
            deduped.push(item);
          }
        }

        if (json && !Array.isArray(json)) {
          (deduped as any).tabs = json.tabs;
          (deduped as any).total = json.total;
        }

        setItems(deduped);
        setError(null);
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        const msg = err instanceof Error ? err.message : "Failed to load section data";
        setError(msg);
        setItems(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      controller.abort();
    };
  }, [section.dataSource, section.dataSourceEndpoint, tick]);

  const isTransferPopularRoutes =
    section.id === "sec-transfer-routes" ||
    section.type === "transfer-popular-routes" ||
    ((section.module || "").toUpperCase() === "TRANSFER" &&
      (section.cardType === "route" || section.type === "routes"));

  const Component = isTransferPopularRoutes
    ? (getSectionComponent("transfer-popular-routes") || getSectionComponent(section.type))
    : getSectionComponent(section.type);

  // Unknown section type logs warning and renders nothing
  if (!Component) {
    return null;
  }

  // Loading skeleton
  if (loading) {
    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-6 w-48 sm:w-64 bg-slate-200 rounded-md animate-pulse" />
            <div className="h-4 w-36 sm:w-48 bg-slate-100 rounded-md animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="aspect-4/3 rounded-2xl bg-slate-100 border border-slate-200/60 animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  // Error state with retry
  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/50 p-4 flex items-center justify-between text-xs text-red-700">
        <span>Failed to load section: {section.title}</span>
        <button
          type="button"
          onClick={retry}
          className="font-bold underline hover:text-red-900 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  // Hide section when items < minItems
  const minRequired = section.minItems ?? 1;
  if (!items || items.length < minRequired) {
    return null;
  }

  const isTinted = section.theme === "tinted";

  return (
    <section
      className={`space-y-5 ${
        isTinted
          ? "bg-slate-50/80 dark:bg-slate-900/40 rounded-3xl p-6 sm:p-8 border border-slate-200/50"
          : ""
      }`}
    >
      {/* Section Header */}
      {!isTransferPopularRoutes && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200/60 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {translateText(section.title)}
            </h2>
            {section.subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {translateText(section.subtitle)}
              </p>
            )}
          </div>

          {section.viewAllHref && (
            <Link
              href={section.viewAllHref}
              prefetch={false}
              className="text-xs sm:text-sm font-bold inline-flex items-center gap-1 hover:underline shrink-0"
              style={{ color: resolvedPrimary }}
            >
              <span>{t("action.viewAll", "View All")}</span>
              <span>→</span>
            </Link>
          )}
        </div>
      )}

      {/* Section Body */}
      <Component section={section} items={items} resolvedPrimary={resolvedPrimary} />
    </section>
  );
}
