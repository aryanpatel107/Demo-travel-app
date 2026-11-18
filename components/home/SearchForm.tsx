"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { MODULE_HOME_CONFIGS, type SearchFieldConfig } from "./moduleHome.config";

interface SearchFormProps {
  module: string;
  resolvedPrimary?: string;
  initialValues?: Record<string, string>;
  onSearch?: (values: Record<string, string>) => void;
}

export default function SearchForm({
  module,
  resolvedPrimary = "#0284c7",
  initialValues = {},
  onSearch,
}: SearchFormProps) {
  const router = useRouter();
  const config = MODULE_HOME_CONFIGS[module.toUpperCase()];

  const todayIso = useMemo(() => new Date().toISOString().split("T")[0], []);
  const defaultFutureDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split("T")[0];
  }, []);

  const [formValues, setFormValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    if (config?.searchFields) {
      config.searchFields.forEach((field) => {
        if (initialValues[field.name]) {
          init[field.name] = initialValues[field.name];
        } else if (field.type === "date") {
          init[field.name] = String(field.defaultValue || defaultFutureDate);
        } else {
          init[field.name] = String(field.defaultValue ?? "");
        }
      });
    }
    return init;
  });

  if (!config) return null;

  const handleFieldChange = (name: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(formValues);
      return;
    }

    const params = new URLSearchParams();
    Object.entries(formValues).forEach(([key, val]) => {
      if (val && val !== "All") {
        params.set(key, val);
      }
    });

    const queryString = params.toString();
    const targetUrl = queryString ? `${config.searchActionUrl}?${queryString}` : config.searchActionUrl;
    router.push(targetUrl);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-lg space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <span>🔍</span> {config.title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{config.subtitle}</p>
        </div>
      </div>

      <div
        className={`grid grid-cols-1 ${
          config.searchFields.length > 2
            ? "sm:grid-cols-2 lg:grid-cols-4"
            : config.searchFields.length === 2
            ? "sm:grid-cols-2"
            : ""
        } gap-3.5`}
      >
        {config.searchFields.map((field: SearchFieldConfig) => {
          const val = formValues[field.name] ?? "";

          if (field.type === "select") {
            return (
              <div key={field.name}>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {field.label}
                </label>
                <select
                  value={val}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer"
                >
                  {field.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          if (field.type === "date") {
            return (
              <div key={field.name}>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {field.label}
                </label>
                <input
                  type="date"
                  min={todayIso}
                  value={val}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>
            );
          }

          if (field.type === "time") {
            return (
              <div key={field.name}>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {field.label}
                </label>
                <input
                  type="time"
                  value={val}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>
            );
          }

          // Autocomplete / Text input default
          return (
            <div key={field.name}>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {field.label}
              </label>
              <input
                type="text"
                placeholder={field.placeholder || ""}
                value={val}
                onChange={(e) => handleFieldChange(field.name, e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
              />
              {field.quickPills && field.quickPills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                  <span className="text-[11px] font-bold text-slate-400 mr-1">Popular:</span>
                  {field.quickPills.map((pill) => {
                    const isSelected =
                      (pill === "All" && !val) || val.toLowerCase() === pill.toLowerCase();
                    return (
                      <button
                        key={pill}
                        type="button"
                        onClick={() => {
                          const nextVal = pill === "All" ? "" : pill;
                          handleFieldChange(field.name, nextVal);
                          if (onSearch) {
                            onSearch({ ...formValues, [field.name]: nextVal });
                          } else {
                            const params = new URLSearchParams();
                            if (nextVal) {
                              params.set(field.name, nextVal);
                            }
                            const qs = params.toString();
                            router.push(qs ? `${config.searchActionUrl}?${qs}` : config.searchActionUrl);
                          }
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                          isSelected
                            ? "bg-slate-900 text-white shadow-xs"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                        }`}
                      >
                        {pill}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-md transition-transform hover:scale-105"
          style={{ backgroundColor: resolvedPrimary }}
        >
          Search {config.module.charAt(0) + config.module.slice(1).toLowerCase()}s
        </button>
      </div>
    </form>
  );
}
