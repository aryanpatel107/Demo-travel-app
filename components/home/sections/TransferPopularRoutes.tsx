"use client";

import React, { useState, useEffect, useCallback, useTransition } from "react";
import Link from "next/link";
import type { ModuleHomeSection } from "@/types/module-home.types";
import RouteCard from "../cards/RouteCard";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface TransferRouteTab {
  id: string;
  label: string;
  type?: string;
  value?: string;
  count?: number;
}

export interface TransferPopularRoutesProps {
  section: ModuleHomeSection;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: any;
  resolvedPrimary?: string;
}

export default function TransferPopularRoutes({
  section,
  items: initialData,
  resolvedPrimary = "#0284c7",
}: TransferPopularRoutesProps) {
  const { t, translateText } = useLocalization();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawItems = Array.isArray(initialData)
    ? initialData
    : initialData?.items || initialData?.routes || [];

  const rawTabs: TransferRouteTab[] = Array.isArray(initialData?.tabs)
    ? initialData.tabs
    : [{ id: "all", label: "All Routes", type: "all", value: "all", count: rawItems.length }];

  const [tabs, setTabs] = useState<TransferRouteTab[]>(rawTabs);
  const [activeTabId, setActiveTabId] = useState<string>("all");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [routes, setRoutes] = useState<any[]>(rawItems.slice(0, 8));
  const [totalCount, setTotalCount] = useState<number>(initialData?.total || rawItems.length);
  const [loading, setLoading] = useState<boolean>(false);
  const [, startTransition] = useTransition();

  // If initialData changes, sync
  useEffect(() => {
    if (initialData?.tabs && Array.isArray(initialData.tabs) && initialData.tabs.length > 0) {
      setTabs(initialData.tabs);
    } else {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5019";
      fetch(`${apiBase}/api/transfers/routes?limit=8&sort=popular`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.tabs && Array.isArray(d.tabs)) setTabs(d.tabs);
          if (d?.total != null) setTotalCount(d.total);
          if (d?.items && Array.isArray(d.items)) setRoutes(d.items.slice(0, 8));
        })
        .catch(() => {});
    }

    if (initialData?.items && Array.isArray(initialData.items)) {
      setRoutes(initialData.items.slice(0, 8));
      setTotalCount(initialData.total ?? initialData.items.length);
    } else if (Array.isArray(initialData)) {
      setRoutes(initialData.slice(0, 8));
      setTotalCount(initialData.length);
    }
  }, [initialData]);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0] || {
    id: "all",
    label: "All Routes",
    type: "all",
    value: "all",
  };

  const handleTabClick = useCallback(
    (tab: TransferRouteTab) => {
      if (tab.id === activeTabId) return;
      setActiveTabId(tab.id);
      setLoading(true);

      startTransition(async () => {
        try {
          const apiBase =
            process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5019";
          const params = new URLSearchParams();
          params.set("limit", "8");
          params.set("sort", "popular");

          if (tab.type === "country" && tab.value && tab.value.toLowerCase() !== "all") {
            params.set("country", tab.value);
          } else if (tab.type === "city" && tab.value && tab.value.toLowerCase() !== "all") {
            params.set("city", tab.value);
          }

          let res = await fetch(`${apiBase}/api/transfers/routes?${params.toString()}`, {
            cache: "no-store",
          });
          if (!res.ok) {
            // fallback to proxy
            res = await fetch(`/api/transfers/routes?${params.toString()}`, { cache: "no-store" });
          }

          if (res.ok) {
            const data = await res.json();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const fetched = Array.isArray(data) ? data : data.items || data.routes || [];
            setRoutes(fetched.slice(0, 8));
            setTotalCount(data.total ?? fetched.length);
            if (data.tabs && Array.isArray(data.tabs) && data.tabs.length > 0) {
              setTabs(data.tabs);
            }
          }
        } catch (err) {
          console.error("Failed to filter transfer routes by tab:", err);
        } finally {
          setLoading(false);
        }
      });
    },
    [activeTabId]
  );

  const viewAllHref =
    activeTab.type === "country" && activeTab.value && activeTab.value.toLowerCase() !== "all"
      ? `/transfers?country=${encodeURIComponent(activeTab.value)}`
      : activeTab.type === "city" && activeTab.value && activeTab.value.toLowerCase() !== "all"
        ? `/transfers?city=${encodeURIComponent(activeTab.value)}`
        : "/transfers";

  return (
    <section className="space-y-6">
      {/* Header with Title and "View all {n} routes" link */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {translateText(section.title || "Popular Routes")}
          </h2>
          {section.subtitle && (
            <p className="mt-1 text-xs sm:text-sm text-slate-500 font-medium">
              {translateText(section.subtitle)}
            </p>
          )}
        </div>

        {/* View all link */}
        <Link
          href={viewAllHref}
          className="text-xs sm:text-sm font-extrabold hover:underline flex items-center gap-1 shrink-0"
          style={{ color: resolvedPrimary }}
        >
          <span>{t("action.viewAll", "View All")} ({totalCount})</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* Tabs Row (built from data: country/city groups with >= 3 routes, All first) */}
      {tabs.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                type="button"
                data-route-tab={tab.id}
                onClick={() => handleTabClick(tab)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
                }`}
                style={isActive ? { backgroundColor: resolvedPrimary } : undefined}
              >
                <span>{tab.label}</span>
                {tab.count != null && (
                  <span
                    className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? "bg-white/25 text-white" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Cards Grid: Never renders more than 8 cards at once */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].slice(0, 4).map((i) => (
            <div
              key={i}
              className="aspect-4/3 rounded-2xl bg-slate-100 border border-slate-200/60 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {routes.slice(0, 8).map((route, idx) => (
            <div key={route.id || `route-${idx}`} className="h-full flex flex-col">
              <RouteCard item={route} resolvedPrimary={resolvedPrimary} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
