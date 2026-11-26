"use client";

import React, { useState, useEffect, useCallback } from "react";

export interface ChipOption {
  value: string | number;
  label: string;
  count?: number;
}

export interface ChipsMultiProps {
  id?: string;
  label: string;
  value?: (string | number)[];
  onChange: (val: (string | number)[]) => void;
  dataSource?: string | null;
  rules?: {
    facetKey?: string;
    options?: ChipOption[];
  };
  showCount?: boolean;
  required?: boolean;
  error?: string | null;
}

export default function ChipsMulti({
  label,
  value = [],
  onChange,
  dataSource,
  rules,
  showCount = false,
  required = false,
  error,
}: ChipsMultiProps) {
  const [options, setOptions] = useState<ChipOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const facetKey = rules?.facetKey;

  const loadOptions = useCallback(async () => {
    // If field rules provide explicit dynamic options
    if (rules?.options && rules.options.length > 0) {
      setOptions(rules.options);
      return;
    }

    if (!dataSource) return;

    setIsLoading(true);
    setFetchError(null);

    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
        "http://localhost:5019";
      const url = dataSource.startsWith("http")
        ? dataSource
        : `${apiBase}${dataSource.startsWith("/") ? dataSource : `/${dataSource}`}`;

      const res = await fetch(url, { headers: { "X-Brand": "wanderly" } });
      if (!res.ok) throw new Error("Failed to load options");

      const data = await res.json();
      if (facetKey && data[facetKey]) {
        setOptions(data[facetKey]);
      } else if (Array.isArray(data)) {
        setOptions(data);
      } else {
        setOptions([]);
      }
    } catch {
      setFetchError("Couldn't load. Retry");
    } finally {
      setIsLoading(false);
    }
  }, [dataSource, facetKey, rules?.options]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  const toggleOption = (val: string | number) => {
    const strVal = String(val);
    const current = (value || []).map(String);
    const next = current.includes(strVal)
      ? current.filter((x) => x !== strVal)
      : [...current, strVal];
    onChange(next);
  };

  const isStarFacet =
    label.toLowerCase().includes("star") || facetKey?.toLowerCase().includes("star");

  return (
    <div className="flex items-center gap-2 max-w-full">
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">
          {label}
        </span>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[10px] font-bold text-neutral-400 hover:text-neutral-600 cursor-pointer ml-0.5"
            title="Clear filter"
          >
            ✕
          </button>
        )}
      </div>

      {isLoading && (
        <div className="flex h-7 items-center text-xs text-neutral-400">
          Loading...
        </div>
      )}

      {fetchError && !isLoading && (
        <div className="flex h-7 items-center gap-1.5 text-xs font-semibold text-rose-600">
          <span>{fetchError}</span>
          <button
            type="button"
            onClick={loadOptions}
            className="font-bold text-blue-600 hover:underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {!isLoading && !fetchError && (() => {
        // Never show a chip with count 0
        const visibleOptions = options.filter(
          (opt) => opt.count === undefined || opt.count > 0
        );
        return (
          <div
            className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {visibleOptions.map((opt) => {
              const isSelected = (value || []).map(String).includes(String(opt.value));
              const rawLabel = opt.label;
              const displayLabel = isStarFacet
                ? rawLabel.includes("★")
                  ? rawLabel
                  : `${opt.value} ★`
                : rawLabel;

              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => toggleOption(opt.value)}
                  className={`h-7 shrink-0 text-xs font-semibold px-2.5 rounded-[8px] border transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                    isSelected
                      ? "border-sky-600 text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/20 shadow-2xs font-bold"
                      : "bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:border-neutral-300"
                  }`}
                >
                  <span>{displayLabel}</span>
                  {showCount && opt.count !== undefined && (
                    <span
                      className={`text-[10px] px-1 py-0.2 rounded-full font-medium ${
                        isSelected
                          ? "bg-sky-200/80 text-sky-800"
                          : "bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {opt.count}
                    </span>
                  )}
                </button>
              );
            })}
            {visibleOptions.length === 0 && (
              <span className="text-[11px] text-neutral-400 whitespace-nowrap">No options</span>
            )}
          </div>
        );
      })()}

      {error && (
        <span className="text-[11px] font-semibold text-rose-500 shrink-0">
          {error}
        </span>
      )}
    </div>
  );
}
