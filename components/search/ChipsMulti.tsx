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
  required?: boolean;
  error?: string | null;
}

export default function ChipsMulti({
  label,
  value = [],
  onChange,
  dataSource,
  rules,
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

  return (
    <div className="flex-1 flex flex-col justify-end">
      <div className="flex items-center justify-between mb-1.5">
        <span className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          {label} {required && <span className="text-rose-500">*</span>}
        </span>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[10px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {isLoading && (
        <div className="flex h-12 items-center text-xs text-slate-400">
          Loading options...
        </div>
      )}

      {fetchError && !isLoading && (
        <div className="flex h-12 items-center gap-2 text-xs font-semibold text-rose-600">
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
        const visibleOptions = options.filter(
          (opt) => opt.count === undefined || opt.count > 0
        );
        return (
          <div className="flex flex-wrap items-center gap-1.5 min-h-12 py-1">
            {visibleOptions.map((opt) => {
              const isSelected = (value || []).map(String).includes(String(opt.value));
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => toggleOption(opt.value)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-blue-600 text-white border-blue-600 shadow-xs ring-1 ring-blue-600"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                  }`}
                >
                  <span>{opt.label}</span>
                  {opt.count !== undefined && (
                    <span
                      className={`text-[10px] px-1 rounded-full ${
                        isSelected
                          ? "bg-blue-500 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {opt.count}
                    </span>
                  )}
                </button>
              );
            })}
            {visibleOptions.length === 0 && (
              <span className="text-xs text-slate-400">No filters available</span>
            )}
          </div>
        );
      })()}

      {error && (
        <span className="mt-1 text-[11px] font-semibold text-rose-500">
          {error}
        </span>
      )}
    </div>
  );
}
