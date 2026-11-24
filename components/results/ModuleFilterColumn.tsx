"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocalization } from "@/components/localization/LocalizationContext";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { FilterGroupConfig } from "@/app/api/module-home/[module]/results-config/route";

interface ModuleFilterColumnProps {
  filterGroups: FilterGroupConfig[];
  facets: Record<string, any>;
  totalItems?: number;
  onCloseMobile?: () => void;
}

export default function ModuleFilterColumn({
  filterGroups,
  facets,
  totalItems,
  onCloseMobile,
}: ModuleFilterColumnProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const { branding, primaryColor } = useAppConfig();
  const resolvedPrimary = primaryColor || branding?.primaryColor || "#0284c7";
  const { currency, formatPrice, convertPrice } = useLocalization();

  // Expanded toggles for long filter lists
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  // Local inputs for search filters (debounced)
  const [searchInputs, setSearchInputs] = useState<Record<string, string>>({});

  // Sync search inputs with URL params
  useEffect(() => {
    const initial: Record<string, string> = {};
    filterGroups.forEach((group) => {
      if (group.type === "search") {
        initial[group.paramName] = searchParams?.get(group.paramName) || "";
      }
    });
    setSearchInputs(initial);
  }, [searchParams, filterGroups]);

  // Update URL helper
  const updateQueryParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (value && value.trim().length > 0) {
      params.set(key, value.trim());
    } else {
      params.delete(key);
    }
    // Always reset page to 1 on filter modification
    params.delete("page");

    startTransition(() => {
      router.replace(`?${params.toString()}`, { scroll: false });
    });
  };

  // Debounced search handler
  const handleSearchChange = (paramName: string, val: string) => {
    setSearchInputs((prev) => ({ ...prev, [paramName]: val }));
    const timer = setTimeout(() => {
      updateQueryParam(paramName, val.trim() || null);
    }, 350);
    return () => clearTimeout(timer);
  };

  // Multi-select toggle helper (comma-separated: e.g. "5,4,3" or "Adventure,Safari")
  const toggleMultiParam = (paramName: string, val: string) => {
    const currentStr = searchParams?.get(paramName) || "";
    const items = currentStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const exists = items.includes(val);
    let nextItems: string[];
    if (exists) {
      nextItems = items.filter((item) => item !== val);
    } else {
      nextItems = [...items, val];
    }

    updateQueryParam(paramName, nextItems.length > 0 ? nextItems.join(",") : null);
  };

  // Clear all filters
  const handleClearAll = () => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    const preserveKeys = [
      "destination",
      "destinationId",
      "destType",
      "city",
      "checkIn",
      "checkOut",
      "date",
      "startDate",
      "adults",
      "children",
      "rooms",
      "occupancy",
      "nationality",
      "module",
    ];
    for (const key of Array.from(params.keys())) {
      if (!preserveKeys.includes(key)) {
        params.delete(key);
      }
    }
    startTransition(() => {
      router.replace(`?${params.toString()}`, { scroll: false });
    });
    if (onCloseMobile) onCloseMobile();
  };

  // Count active filters
  let activeFilterCount = 0;
  filterGroups.forEach((group) => {
    const val = searchParams?.get(group.paramName);
    if (val) {
      if (group.type === "multiselect") {
        activeFilterCount += val.split(",").filter(Boolean).length;
      } else {
        activeFilterCount += 1;
      }
    }
  });

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs divide-y divide-neutral-100 overflow-hidden">
      {/* 1. Header: Filters Title & Clear All */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Filters</h2>
          {activeFilterCount > 0 && (
            <span
              className="px-2 py-0.5 rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: resolvedPrimary }}
            >
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* 2. Dynamic Filter Groups */}
      {filterGroups.map((group) => {
        // A. Search Input
        if (group.type === "search") {
          const val = searchInputs[group.paramName] ?? (searchParams?.get(group.paramName) || "");
          return (
            <div key={group.key} className="p-4 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                {group.label}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={val}
                  onChange={(e) => handleSearchChange(group.paramName, e.target.value)}
                  placeholder={group.placeholder || `Search by ${group.label.toLowerCase()}...`}
                  className="w-full h-9 pl-8 pr-3 text-xs rounded-xl border border-neutral-200 bg-neutral-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
                <svg
                  className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                {val && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInputs((prev) => ({ ...prev, [group.paramName]: "" }));
                      updateQueryParam(group.paramName, null);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          );
        }

        // B. Price Range Slider / Inputs
        if (group.type === "range") {
          const facetRange = group.facetKey ? facets[group.facetKey] : undefined;
          const minLimit = facetRange?.min ?? 0;
          const maxLimit = facetRange?.max ?? 50000;
          const rawParam = searchParams?.get("maxPrice") || searchParams?.get(group.paramName);
          const currentVal = rawParam ? Number(rawParam) : maxLimit;

          return (
            <div key={group.key} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {group.label}
                </span>
                <span className="text-xs font-bold text-slate-900">
                  Up to {formatPrice(convertPrice(currentVal, currency), currency)}
                </span>
              </div>
              <input
                type="range"
                min={minLimit}
                max={maxLimit}
                step={Math.max(1, Math.round((maxLimit - minLimit) / 50))}
                value={currentVal}
                onChange={(e) => updateQueryParam(group.paramName, e.target.value)}
                className="w-full accent-blue-600 cursor-pointer h-1.5 bg-neutral-200 rounded-lg appearance-none"
              />
              <div className="flex items-center justify-between text-[11px] text-neutral-500 font-medium">
                <span>{formatPrice(convertPrice(minLimit, currency), currency)}</span>
                <span>{formatPrice(convertPrice(maxLimit, currency), currency)}</span>
              </div>
            </div>
          );
        }

        // C. Boolean Switch / Checkbox
        if (group.type === "boolean") {
          const isChecked = Boolean(searchParams?.get(group.paramName));
          return (
            <div key={group.key} className="p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  {group.label}
                </span>
                <span className="text-[11px] text-neutral-500 font-normal">
                  {group.placeholder || `Show options with ${group.label.toLowerCase()}`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => updateQueryParam(group.paramName, isChecked ? null : "true")}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isChecked ? "bg-blue-600" : "bg-neutral-200"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    isChecked ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          );
        }

        // D. Multi-select (Checkboxes)
        if (group.type === "multiselect") {
          const rawOptionsList: Array<{ value: string | number; label: string; count?: number }> =
            (group.facetKey ? facets[group.facetKey] : undefined) || [];

          // Hide counts of 0
          const optionsList = rawOptionsList.filter((o) => o.count === undefined || o.count > 0);
          if (!optionsList || optionsList.length === 0) return null;

          const selectedValues = (searchParams?.get(group.paramName) || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);

          const isExpanded = expandedGroups[group.key] || false;
          const displayOptions = isExpanded ? optionsList : optionsList.slice(0, 6);

          return (
            <div key={group.key} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {group.label}
                </span>
                {selectedValues.length > 0 && (
                  <button
                    type="button"
                    onClick={() => updateQueryParam(group.paramName, null)}
                    className="text-[10px] font-bold text-neutral-400 hover:text-neutral-600"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                {displayOptions.map((opt) => {
                  const strVal = String(opt.value);
                  const isChecked = selectedValues.includes(strVal);

                  return (
                    <label
                      key={strVal}
                      className="flex items-center justify-between py-1 px-1 rounded-lg hover:bg-neutral-50 cursor-pointer transition-colors group select-none"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleMultiParam(group.paramName, strVal)}
                          className="w-4 h-4 rounded border-neutral-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <span
                          className={`text-xs truncate ${
                            isChecked
                              ? "font-bold text-slate-900"
                              : "text-slate-700 group-hover:text-slate-900"
                          }`}
                        >
                          {opt.label}
                        </span>
                      </div>
                      {typeof opt.count === "number" && (
                        <span className="text-[11px] font-medium text-neutral-400 shrink-0 ml-2">
                          {opt.count}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>

              {optionsList.length > 6 && (
                <button
                  type="button"
                  onClick={() =>
                    setExpandedGroups((prev) => ({
                      ...prev,
                      [group.key]: !isExpanded,
                    }))
                  }
                  className="text-xs font-bold text-blue-600 hover:underline pt-1 inline-block cursor-pointer"
                >
                  {isExpanded ? "Show Less" : `Show ${optionsList.length - 6} More`}
                </button>
              )}
            </div>
          );
        }

        // E. Single-select (Radio / Pills for Ratings)
        if (group.type === "singleselect") {
          const rawOptionsList: Array<{ value: string | number; label: string; count?: number }> =
            (group.facetKey ? facets[group.facetKey] : undefined) || [];

          // Hide counts of 0
          const optionsList = rawOptionsList.filter((o) => o.count === undefined || o.count > 0);
          if (!optionsList || optionsList.length === 0) return null;

          const currentVal = searchParams?.get(group.paramName) || "";

          return (
            <div key={group.key} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {group.label}
                </span>
                {currentVal && (
                  <button
                    type="button"
                    onClick={() => updateQueryParam(group.paramName, null)}
                    className="text-[10px] font-bold text-neutral-400 hover:text-neutral-600"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                {optionsList.map((opt) => {
                  const strVal = String(opt.value);
                  const isChecked = currentVal === strVal;

                  return (
                    <label
                      key={strVal}
                      className="flex items-center justify-between py-1 px-1 rounded-lg hover:bg-neutral-50 cursor-pointer transition-colors group select-none"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="radio"
                          name={group.paramName}
                          checked={isChecked}
                          onChange={() =>
                            updateQueryParam(
                              group.paramName,
                              isChecked ? null : strVal
                            )
                          }
                          className="w-4 h-4 border-neutral-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <span
                          className={`text-xs truncate ${
                            isChecked
                              ? "font-bold text-slate-900"
                              : "text-slate-700 group-hover:text-slate-900"
                          }`}
                        >
                          {opt.label}
                        </span>
                      </div>
                      {typeof opt.count === "number" && (
                        <span className="text-[11px] font-medium text-neutral-400 shrink-0 ml-2">
                          {opt.count}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        }

        return null;
      })}

      {/* 3. Mobile Close Bar */}
      {onCloseMobile && (
        <div className="p-4 lg:hidden bg-neutral-50 border-t border-neutral-200 flex items-center gap-2">
          <button
            type="button"
            onClick={onCloseMobile}
            className="w-full py-2.5 rounded-xl font-bold text-xs text-white shadow-xs"
            style={{ backgroundColor: resolvedPrimary }}
          >
            Apply Filters {typeof totalItems === "number" ? `(${totalItems})` : ""}
          </button>
        </div>
      )}
    </div>
  );
}
