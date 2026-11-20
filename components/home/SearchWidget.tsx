"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import { useRouter } from "next/navigation";
import type { SearchField, SearchFieldOption } from "@/types/module-home.types";
import {
  AutocompleteField,
  DateRangePicker,
  SingleDatePicker,
  NationalitySelect,
  OccupancyPopover,
  ChipsMulti,
  useSearchForm,
} from "@/components/search";
import { today, addDays } from "@/lib/dates";

export interface SearchWidgetProps {
  fields: SearchField[];
  actionUrl?: string;
  module?: string;
  submitLabel?: string | null;
  resolvedPrimary?: string;
  initialValues?: Record<string, unknown>;
}

function resolveSubmitLabel(
  explicitLabel?: string | null,
  module?: string,
  defaultFallback?: string
): string {
  if (explicitLabel && explicitLabel.trim()) return explicitLabel.trim();
  const norm = (module || "HOTEL").toUpperCase();
  const moduleLabels: Record<string, string> = {
    HOTEL: "Search Hotels",
    TOUR: "Search Tours",
    PACKAGE: "Search Packages",
    FLIGHT: "Search Flights",
    TRANSFER: "Search Transfers",
    VISA: "Check Visa Requirements",
    RESTAURANT: "Find Restaurants",
    CRUISE: "Search Cruises",
    BUILDPACKAGE: "Build Custom Package",
  };
  return moduleLabels[norm] || defaultFallback || `Search ${norm.charAt(0) + norm.slice(1).toLowerCase()}s`;
}

function parseDateRule(rule?: string | null): string {
  if (!rule) return "";
  const t = today();
  if (rule === "today") {
    return t;
  }
  const match = rule.match(/now\+(\d+)d/i);
  if (match) {
    const days = parseInt(match[1], 10);
    return addDays(t, days);
  }
  return rule;
}

/**
 * Dedicated Hotel Search Widget
 * Connects shared search components directly to API & rules.
 */
function HotelSearchWidget({
  fields,
  actionUrl = "/hotels",
  submitLabel,
  resolvedPrimary = "#0284c7",
  initialValues,
}: {
  fields: SearchField[];
  actionUrl?: string;
  submitLabel?: string | null;
  resolvedPrimary?: string;
  initialValues?: Record<string, unknown>;
}) {
  const { formState, setFieldValue, errors, clearFieldError, submit } =
    useSearchForm({
      fields,
      actionUrl,
      module: "HOTEL",
      initialValues,
    });

  const destField = fields.find((f) => f.key === "destination");
  const datesField = fields.find(
    (f) => f.key === "dates" || f.type === "dateRange"
  );
  const occField = fields.find(
    (f) => f.key === "occupancy" || f.type === "occupancy"
  );
  const natField = fields.find(
    (f) => f.key === "nationality" || f.type === "nationality"
  );
  const starsField = fields.find((f) => f.key === "stars");
  const typesField = fields.find((f) => f.key === "types");

  const resolvedCtaLabel = resolveSubmitLabel(submitLabel, "HOTEL", "Search Hotels");

  return (
    <div
      data-search-widget="true"
      data-search-module="HOTEL"
      className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xl p-5 sm:p-7 text-slate-900"
    >
      <form onSubmit={submit} className="space-y-4">
        {/* Main Search Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          {/* 1. Destination Autocomplete: lg:col-span-4 */}
          <div className="col-span-1 md:col-span-2 lg:col-span-4">
            <AutocompleteField
              id="hotel-search-destination"
              label={destField?.label || "City or Destination"}
              placeholder={destField?.placeholder || "Where are you going?"}
              value={formState.destination?.name || ""}
              selectedId={formState.destination?.id}
              dataSource={
                destField?.dataSource || "/api/locations/suggest?module=HOTEL"
              }
              module="HOTEL"
              required={destField?.required ?? true}
              rules={destField?.rules ?? undefined}
              error={errors.destination}
              onSelect={(item) => setFieldValue("destination", item)}
              onClearError={() => clearFieldError("destination")}
            />
          </div>

          {/* 2. Dates DateRangePicker: lg:col-span-3 */}
          <div className="col-span-1 md:col-span-1 lg:col-span-3">
            <label
              htmlFor="hotel-search-dates"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              {datesField?.label || "Check-in – Check-out"}
              {(datesField?.required ?? true) && (
                <span className="text-rose-500 ml-0.5">*</span>
              )}
            </label>
            <DateRangePicker
              id="hotel-search-dates"
              label={datesField?.label || "Check-in – Check-out"}
              hideInnerLabel={true}
              startIso={formState.checkIn}
              endIso={formState.checkOut}
              required={datesField?.required ?? true}
              rules={datesField?.rules ?? undefined}
              error={errors.dates}
              onChange={(start, end) => {
                setFieldValue("checkIn", start);
                setFieldValue("checkOut", end);
              }}
              onClearError={() => clearFieldError("dates")}
            />
          </div>

          {/* 3. Occupancy Popover: lg:col-span-3 */}
          <div className="col-span-1 md:col-span-1 lg:col-span-3">
            <label
              htmlFor="hotel-search-occupancy"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              {occField?.label || "Guests & Rooms"}
              {(occField?.required ?? true) && (
                <span className="text-rose-500 ml-0.5">*</span>
              )}
            </label>
            <OccupancyPopover
              id="hotel-search-occupancy"
              label={occField?.label || "Guests & Rooms"}
              hideInnerLabel={true}
              value={formState.occupancy}
              rules={occField?.rules ?? undefined}
              required={occField?.required ?? true}
              error={errors.occupancy}
              onChange={(val) => setFieldValue("occupancy", val)}
            />
          </div>

          {/* 4. Guest Nationality: lg:col-span-2 */}
          <div className="col-span-1 md:col-span-2 lg:col-span-2">
            <label
              htmlFor="hotel-search-nationality"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              {natField?.label || "Guest Nationality"}
              {(natField?.required ?? false) && (
                <span className="text-rose-500 ml-0.5">*</span>
              )}
            </label>
            <NationalitySelect
              id="hotel-search-nationality"
              label={natField?.label || "Guest Nationality"}
              hideInnerLabel={true}
              value={formState.nationality}
              dataSource={natField?.dataSource || "/api/countries"}
              rules={natField?.rules ?? undefined}
              required={natField?.required ?? false}
              error={errors.nationality}
              onChange={(iso) => setFieldValue("nationality", iso)}
            />
          </div>
        </div>

        {/* Facet Filters & Actions Row */}
        <div className="pt-2 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {(() => {
              const facetDest = formState.destination?.name || formState.destination?.id || "";
              const facetParam = facetDest ? `?destination=${encodeURIComponent(facetDest)}` : "";
              const baseStars = starsField?.dataSource || "/api/hotels/facets";
              const starsUrl = `${baseStars}${baseStars.includes("?") ? (facetParam ? `&${facetParam.slice(1)}` : "") : facetParam}`;
              const baseTypes = typesField?.dataSource || "/api/hotels/facets";
              const typesUrl = `${baseTypes}${baseTypes.includes("?") ? (facetParam ? `&${facetParam.slice(1)}` : "") : facetParam}`;

              return (
                <>
                  {starsField && (
                    <ChipsMulti
                      key={`stars-${facetDest}`}
                      id="hotel-search-stars"
                      label={starsField.label || "Star Rating"}
                      value={formState.stars}
                      dataSource={starsUrl}
                      rules={starsField.rules ?? undefined}
                      onChange={(val) => setFieldValue("stars", val)}
                    />
                  )}
                  {typesField && (
                    <ChipsMulti
                      key={`types-${facetDest}`}
                      id="hotel-search-types"
                      label={typesField.label || "Property Type"}
                      value={formState.types}
                      dataSource={typesUrl}
                      rules={typesField.rules ?? undefined}
                      onChange={(val) => setFieldValue("types", val)}
                    />
                  )}
                </>
              );
            })()}
          </div>

          {/* Submit CTA */}
          <div className="flex justify-end pt-2 lg:pt-0">
            <button
              type="submit"
              data-submit-label={resolvedCtaLabel}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-extrabold text-sm text-white shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: resolvedPrimary }}
            >
              <span>🏨</span>
              <span>{resolvedCtaLabel}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

/**
 * Generic SearchWidget (non-hotel modules)
 */
function GenericSearchWidget({
  fields,
  actionUrl = "/search",
  module,
  submitLabel,
  resolvedPrimary = "#0284c7",
  initialValues,
}: SearchWidgetProps) {
  const router = useRouter();
  const formUid = useId();
  const autocompleteAbortRef = useRef<AbortController | null>(null);

  // Cancel any inflight autocomplete request when module changes or on unmount
  useEffect(() => {
    return () => {
      if (autocompleteAbortRef.current) {
        autocompleteAbortRef.current.abort();
      }
    };
  }, [module]);

  const resolvedCtaLabel = resolveSubmitLabel(submitLabel, module, "Search Experiences");

  // Initialize form state from defaultRule or initialValues for other modules
  const [formValues, setFormValues] = useState<Record<string, unknown>>(() => {
    const initial: Record<string, unknown> = {};
    for (const f of fields) {
      if (initialValues?.[f.key] !== undefined && initialValues?.[f.key] !== "") {
        initial[f.key] = initialValues[f.key];
      } else if (f.type === "date") {
        initial[f.key] = parseDateRule(f.defaultRule);
      } else if (f.type === "dateRange") {
        initial[`${f.key}_start`] =
          (initialValues?.[`${f.key}_start`] as string) ||
          parseDateRule(f.defaultRule) ||
          parseDateRule("now+7d");
        initial[`${f.key}_end`] =
          (initialValues?.[`${f.key}_end`] as string) ||
          parseDateRule("now+8d");
      } else if (f.type === "chips") {
        if (initialValues?.[f.key]) {
          initial[f.key] = Array.isArray(initialValues[f.key])
            ? initialValues[f.key]
            : String(initialValues[f.key])
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
        } else {
          initial[f.key] = f.defaultRule ? [f.defaultRule] : [];
        }
      } else if (f.type === "checkbox") {
        initial[f.key] =
          initialValues?.[f.key] !== undefined
            ? String(initialValues[f.key]) === "true"
            : f.defaultRule === "true";
      } else {
        initial[f.key] = f.defaultRule || "";
      }
    }
    if (initialValues) {
      for (const [k, v] of Object.entries(initialValues)) {
        if (v !== undefined && v !== null && v !== "" && initial[k] === undefined) {
          initial[k] = v;
        }
      }
    }
    return initial;
  });

  // Autocomplete state for other modules
  const [autocompleteQuery, setAutocompleteQuery] = useState<
    Record<string, string>
  >(() => {
    const initial: Record<string, string> = {};
    if (initialValues) {
      for (const [k, v] of Object.entries(initialValues)) {
        if (typeof v === "string" && v.trim()) {
          initial[k] = v;
        }
      }
    }
    return initial;
  });

  // Sync initialValues changes
  useEffect(() => {
    if (!initialValues || Object.keys(initialValues).length === 0) return;
    setFormValues((prev) => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(initialValues)) {
        if (v !== undefined && v !== null && v !== "") {
          next[k] = v;
        }
      }
      return next;
    });
    setAutocompleteQuery((prev) => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(initialValues)) {
        if (typeof v === "string" && v.trim()) {
          next[k] = v;
        }
      }
      return next;
    });
  }, [initialValues]);

  const [suggestions, setSuggestions] = useState<
    Record<string, Array<{ name: string; city?: string; country?: string }>>
  >({});
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close autocomplete on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFieldChange = (key: string, value: unknown) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSwap = (key1: string, key2: string) => {
    setFormValues((prev) => {
      const v1 = prev[key1];
      const v2 = prev[key2];
      return { ...prev, [key1]: v2, [key2]: v1 };
    });
  };

  const handleAutocompleteInput = async (
    field: SearchField,
    query: string
  ) => {
    setAutocompleteQuery((prev) => ({ ...prev, [field.key]: query }));
    handleFieldChange(field.key, query);

    if (!field.dataSource || query.trim().length < 2) {
      setSuggestions((prev) => ({ ...prev, [field.key]: [] }));
      return;
    }

    if (autocompleteAbortRef.current) {
      autocompleteAbortRef.current.abort();
    }
    autocompleteAbortRef.current = new AbortController();

    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
        "http://localhost:5019";
      const sep = field.dataSource.includes("?") ? "&" : "?";
      const endpoint = `${field.dataSource}${sep}q=${encodeURIComponent(
        query
      )}&module=${encodeURIComponent(module || "")}`;
      const url = endpoint.startsWith("http")
        ? endpoint
        : `${apiBase}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

      const res = await fetch(url, {
        signal: autocompleteAbortRef.current.signal,
        headers: { "X-Brand": "wanderly" },
      });
      if (res.ok) {
        const text = await res.text();
        if (text && text.trim()) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const json: any[] = JSON.parse(text);
          setSuggestions((prev) => ({ ...prev, [field.key]: json }));
          setActiveDropdown(field.key);
        }
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      // Ignore network errors on suggest typing
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(formValues)) {
      if (value === undefined || value === null || value === "") continue;
      if (Array.isArray(value)) {
        if (value.length > 0) params.set(key, value.join(","));
      } else {
        params.set(key, String(value));
      }
    }

    const cleanAction = actionUrl.startsWith("/") ? actionUrl : `/${actionUrl}`;
    const qs = params.toString();
    const destination = qs ? `${cleanAction}?${qs}` : cleanAction;
    router.push(destination);
  };

  return (
    <div
      ref={dropdownRef}
      data-search-widget="true"
      data-search-module={module || "SEARCH"}
      className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xl p-5 sm:p-7 text-slate-900"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          {fields.map((field) => {
            const fieldId = `${formUid}-${field.key}`;

            let options: SearchFieldOption[] = field.options || [];
            if (
              (!options || options.length === 0) &&
              field.optionsJson &&
              field.optionsJson.trim()
            ) {
              try {
                options = JSON.parse(field.optionsJson);
              } catch {
                options = [];
              }
            }

            return (
              <div
                key={field.key}
                className="relative flex-1 flex flex-col justify-end"
              >
                <label
                  htmlFor={fieldId}
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  {field.label}
                  {field.required && (
                    <span className="text-rose-500 ml-0.5">*</span>
                  )}
                </label>

                {/* 1. AUTOCOMPLETE */}
                {field.type === "autocomplete" && (
                  <div className="relative">
                    <input
                      id={fieldId}
                      type="text"
                      required={field.required}
                      placeholder={field.placeholder || "Start typing..."}
                      value={String(
                        formValues[field.key] ||
                          autocompleteQuery[field.key] ||
                          ""
                      )}
                      onChange={(e) =>
                        handleAutocompleteInput(field, e.target.value)
                      }
                      onFocus={() => {
                        if (suggestions[field.key]?.length) {
                          setActiveDropdown(field.key);
                        }
                      }}
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs font-medium"
                    />

                    {field.swapWith && (
                      <button
                        type="button"
                        onClick={() => handleSwap(field.key, field.swapWith!)}
                        title={`Swap with ${field.swapWith}`}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold transition-colors cursor-pointer"
                      >
                        ⇄
                      </button>
                    )}

                    {activeDropdown === field.key &&
                      suggestions[field.key]?.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1.5 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl z-30 divide-y divide-slate-100">
                          {suggestions[field.key].map((item, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                const selectedVal = item.city || item.name;
                                handleFieldChange(field.key, selectedVal);
                                setAutocompleteQuery((prev) => ({
                                  ...prev,
                                  [field.key]: selectedVal,
                                }));
                                setActiveDropdown(null);
                              }}
                              className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-blue-50/70 transition-colors flex items-center justify-between"
                            >
                              <span className="font-semibold text-slate-900">
                                {item.name}
                              </span>
                              {item.city && (
                                <span className="text-[11px] text-slate-400">
                                  {item.city}, {item.country}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                )}

                {/* 2. SELECT */}
                {field.type === "select" && (
                  options.length === 0 ? (
                    <div className="h-11 bg-slate-100 rounded-xl animate-pulse" />
                  ) : (
                    <select
                      id={fieldId}
                      required={field.required}
                      value={String(formValues[field.key] || "")}
                      onChange={(e) =>
                        handleFieldChange(field.key, e.target.value)
                      }
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs font-medium cursor-pointer"
                    >
                      {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )
                )}

                {/* 3. DATE */}
                {field.type === "date" && (
                  <SingleDatePicker
                    id={fieldId}
                    label={field.label}
                    hideInnerLabel={true}
                    value={String(formValues[field.key] || "")}
                    required={field.required}
                    onChange={(iso) => handleFieldChange(field.key, iso)}
                  />
                )}

                {/* 4. DATE RANGE */}
                {field.type === "dateRange" && (
                  <DateRangePicker
                    id={fieldId}
                    label={field.label}
                    hideInnerLabel={true}
                    startIso={String(formValues[`${field.key}_start`] || "")}
                    endIso={String(formValues[`${field.key}_end`] || "")}
                    required={field.required}
                    rules={field.rules ?? undefined}
                    onChange={(start, end) => {
                      handleFieldChange(`${field.key}_start`, start);
                      handleFieldChange(`${field.key}_end`, end);
                    }}
                  />
                )}

                {/* 5. TIME */}
                {field.type === "time" && (
                  <input
                    id={fieldId}
                    type="time"
                    required={field.required}
                    value={String(formValues[field.key] || "12:00")}
                    onChange={(e) =>
                      handleFieldChange(field.key, e.target.value)
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs font-medium cursor-pointer"
                  />
                )}

                {/* 6. OCCUPANCY */}
                {field.type === "occupancy" && (
                  <OccupancyPopover
                    id={fieldId}
                    label={field.label}
                    hideInnerLabel={true}
                    rules={field.rules ?? undefined}
                    required={field.required}
                    onChange={(val) => handleFieldChange(field.key, val)}
                  />
                )}

                {/* 7. RADIO */}
                {field.type === "radio" && (
                  <div className="flex items-center gap-3 h-11">
                    {options.map((opt) => (
                      <label
                        key={opt.value}
                        className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name={field.key}
                          value={opt.value}
                          checked={formValues[field.key] === opt.value}
                          onChange={(e) =>
                            handleFieldChange(field.key, e.target.value)
                          }
                          className="accent-blue-600"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* 8. CHECKBOX */}
                {field.type === "checkbox" && (
                  <div className="flex items-center gap-2 h-11">
                    <input
                      id={fieldId}
                      type="checkbox"
                      checked={Boolean(formValues[field.key])}
                      onChange={(e) =>
                        handleFieldChange(field.key, e.target.checked)
                      }
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <label
                      htmlFor={fieldId}
                      className="text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      {field.placeholder || field.label}
                    </label>
                  </div>
                )}

                {/* 9. CHIPS (MULTI-SELECT) */}
                {field.type === "chips" && (
                  <div className="flex items-center gap-1.5 flex-wrap min-h-11">
                    {options.map((opt) => {
                      const currentChips =
                        (formValues[field.key] as string[]) || [];
                      const isSelected = currentChips.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            const next = isSelected
                              ? currentChips.filter((c) => c !== opt.value)
                              : [...currentChips, opt.value];
                            handleFieldChange(field.key, next);
                          }}
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                              : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            data-submit-label={resolvedCtaLabel}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-extrabold text-sm text-white shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: resolvedPrimary }}
          >
            <span>🔍</span>
            <span>{resolvedCtaLabel}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * Root SearchWidget Component
 * Dispatches cleanly to dedicated HotelSearchWidget or GenericSearchWidget
 * without breaking React Rules of Hooks.
 */
export default function SearchWidget(props: SearchWidgetProps) {
  const isHotel =
    props.module === "HOTEL" ||
    props.actionUrl === "/hotels" ||
    props.fields.some((f) => f.key === "dates" && f.type === "dateRange");

  if (isHotel) {
    return <HotelSearchWidget {...props} />;
  }

  return <GenericSearchWidget {...props} />;
}
