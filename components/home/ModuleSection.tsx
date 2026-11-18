"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { SectionConfig as HomeSectionConfig } from "./moduleHome.config";
import type { SectionConfig as LegacySectionConfig } from "./moduleSections.config";
import UniversalCard, { type UniversalItem } from "./UniversalCard";

type AnySectionConfig = (HomeSectionConfig | LegacySectionConfig) & {
  endpoint?: string;
  apiEndpoint?: string;
  params?: Record<string, string | number | boolean>;
  queryParams?: Record<string, string | number | boolean>;
};

interface ModuleSectionProps {
  config: AnySectionConfig;
  resolvedPrimary?: string;
  activeModule?: string;
}

export default function ModuleSection({
  config,
  resolvedPrimary = "#0284c7",
  activeModule,
}: ModuleSectionProps) {
  const [items, setItems] = useState<UniversalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const endpoint = config.endpoint || config.apiEndpoint || "";
  const params = config.params || config.queryParams || {};
  const paramsKey = JSON.stringify(params);
  const maxItems = config.maxItems || 8;

  useEffect(() => {
    let isCancelled = false;

    if (!endpoint) {
      Promise.resolve().then(() => {
        if (!isCancelled) {
          setItems([]);
          setLoading(false);
        }
      });
      return;
    }

    Promise.resolve().then(() => {
      if (!isCancelled) {
        setLoading(true);
        setError(null);
      }
    });

    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5019";
    const fullUrl = endpoint.startsWith("http")
      ? endpoint
      : `${apiBase.replace(/\/+$/, "")}${endpoint}`;

    const url = new URL(fullUrl);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") {
          url.searchParams.set(k, String(v));
        }
      });
    }

    fetch(url.toString(), {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "X-Brand": String(params.brand || "gujjutours"),
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Endpoint ${endpoint} returned status ${res.status}`);
        }
        return res.json();
      })
      .then((data: unknown) => {
        if (!isCancelled) {
          if (Array.isArray(data)) {
            setItems(data.slice(0, maxItems));
          } else {
            setItems([]);
          }
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!isCancelled) {
          const msg = err instanceof Error ? err.message : "Failed to load section";
          setError(msg);
          setItems([]);
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, paramsKey, maxItems, refreshCount]);

  // Loading Skeleton State
  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-6 w-48 rounded-lg bg-slate-200" />
            <div className="h-3.5 w-72 rounded bg-slate-100" />
          </div>
        </div>
        <div
          className={
            config.layout === "tiles"
              ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
              : config.cardVariant === "transfer" || config.cardVariant === "route"
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          }
        >
          {Array.from({ length: config.maxItems || 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200/60 bg-white p-3 space-y-3"
            >
              <div className="aspect-[16/10] w-full rounded-xl bg-slate-100" />
              <div className="h-4 w-3/4 rounded bg-slate-100" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
              <div className="pt-2 border-t border-slate-100 flex justify-between">
                <div className="h-4 w-1/3 rounded bg-slate-100" />
                <div className="h-6 w-1/4 rounded-lg bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error State with Retry
  if (error) {
    if (config.hideWhenEmpty !== false) {
      // If hideWhenEmpty is true, clean hide on error/empty
      return null;
    }
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 text-center">
        <p className="text-sm font-semibold text-rose-800">
          Failed to load {config.title}
        </p>
        <p className="text-xs text-rose-600 mt-1">{error}</p>
        <button
          type="button"
          onClick={() => setRefreshCount((prev) => prev + 1)}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-rose-700 transition-colors"
        >
          ↻ Retry
        </button>
      </div>
    );
  }

  // Empty State: Rule 2: Returns null when the list is empty
  if (items.length === 0) {
    return null;
  }

  return (
    <section id={config.id} className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {config.title}
          </h3>
          {config.subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
              {config.subtitle}
            </p>
          )}
        </div>

        {config.viewAllHref && (
          <Link
            href={config.viewAllHref}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline transition-colors shrink-0 self-start sm:self-auto"
          >
            {config.viewAllLabel || "View All →"}
          </Link>
        )}
      </div>

      {/* Cards Layout Container */}
      <div
        className={
          config.layout === "tiles"
            ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            : config.layout === "row"
            ? "flex gap-5 overflow-x-auto pb-4 scrollbar-thin"
            : config.cardVariant === "transfer" || config.cardVariant === "route"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        }
      >
        {items.map((item, idx) => {
          const itemId = String(item?.Id || item?.id || item?.Slug || idx);
          return (
            <UniversalCard
              key={itemId}
              item={item}
              variant={config.cardVariant}
              resolvedPrimary={resolvedPrimary}
              activeModule={activeModule}
            />
          );
        })}
      </div>
    </section>
  );
}
