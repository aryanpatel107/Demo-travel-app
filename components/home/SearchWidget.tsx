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
  OccupancyValue,
} from "@/components/search";
import { today, addDays } from "@/lib/dates";
import TransferSearchWidget from "./TransferSearchWidget";
import { useLocalization } from "@/components/localization/LocalizationContext";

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
    HOTEL: "Search",
    TOUR: "Search",
    PACKAGE: "Search",
    FLIGHT: "Search Flights",
    TRANSFER: "Search Transfers",
    VISA: "Check Visa",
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
  const { translateText, t } = useLocalization();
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

  const resolvedCtaLabel = translateText(resolveSubmitLabel(submitLabel, "HOTEL", "Search"));

  return (
    <div
      data-search-widget="true"
      data-search-module="HOTEL"
      className="w-full bg-white dark:bg-slate-900 px-[var(--shell-pad,16px)] pt-[6px] pb-3 text-slate-900 dark:text-slate-100"
    >
      <form onSubmit={submit} className="space-y-2">
        {/* Main Search Row: Grid (Destination 1.4fr, Others 1fr, Search CTA auto) */}
        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto] gap-2.5 items-center">
          {/* 1. Destination Autocomplete: 1.4fr */}
          <div className="min-w-0">
            <AutocompleteField
              id="hotel-search-destination"
              label={translateText(destField?.label || "Destinations")}
              placeholder={t("field.destination", "Destinations")}
              caption={translateText(destField?.placeholder || "Where are you going?")}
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

          {/* 2. Guest Nationality: 1fr */}
          <div className="min-w-0">
            <NationalitySelect
              id="hotel-search-nationality"
              label={translateText(natField?.label || "Nationality")}
              hideInnerLabel={true}
              value={formState.nationality}
              dataSource={natField?.dataSource || "/api/countries"}
              rules={natField?.rules ?? undefined}
              required={natField?.required ?? false}
              error={errors.nationality}
              onChange={(iso) => setFieldValue("nationality", iso)}
            />
          </div>

          {/* 3. Dates DateRangePicker: 1fr */}
          <div className="min-w-0">
            <DateRangePicker
              id="hotel-search-dates"
              label={translateText(datesField?.label || "Dates")}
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

          {/* 4. Occupancy Popover: 1fr */}
          <div className="min-w-0">
            <OccupancyPopover
              id="hotel-search-occupancy"
              label={translateText(occField?.label || "Guests & Rooms")}
              hideInnerLabel={true}
              value={formState.occupancy}
              rules={occField?.rules ?? undefined}
              required={occField?.required ?? true}
              error={errors.occupancy}
              onChange={(val) => setFieldValue("occupancy", val)}
            />
          </div>

          {/* 5. Search Button: Same height 52px, primary, text only */}
          <div className="sticky bottom-0 z-10 bg-white dark:bg-slate-900 md:static pt-1 md:pt-0">
            <button
              type="submit"
              data-submit-label={resolvedCtaLabel}
              className="w-full md:w-auto h-[52px] px-7 rounded-[10px] font-bold text-[15px] text-white shadow-sm hover:opacity-95 transition-all flex items-center justify-center cursor-pointer select-none"
              style={{ backgroundColor: resolvedPrimary }}
            >
              <span>{resolvedCtaLabel}</span>
            </button>
          </div>
        </div>

        {/* Second Row: Facet Chips (Star Rating & Property Category) */}
        {(starsField || typesField) && (
          <div className="mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800 dark:mt-2.5 dark:pt-2.5 dark:rounded-xl dark:border dark:bg-neutral-950/70 dark:px-3 dark:py-2 flex items-center gap-3 overflow-x-auto scrollbar-none">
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
                      label="STAR RATING"
                      value={formState.stars}
                      dataSource={starsUrl}
                      rules={starsField.rules ?? undefined}
                      onChange={(val) => setFieldValue("stars", val)}
                    />
                  )}

                  {starsField && typesField && (
                    <div className="h-5 w-px bg-neutral-200 dark:bg-neutral-800 shrink-0 mx-1" />
                  )}

                  {typesField && (
                    <ChipsMulti
                      key={`types-${facetDest}`}
                      id="hotel-search-types"
                      label="PROPERTY CATEGORY"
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
        )}
      </form>
    </div>
  );
}

/**
 * Dedicated Package Search Widget (Two Rows)
 * Row 1: Destination Autocomplete, Departure Date, Duration (Nights)
 * Row 2: Guest Nationality, Rooms & Guests, Submit Button
 */
function PackageSearchWidget({
  fields,
  actionUrl = "/packages",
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
  const router = useRouter();
  const formUid = useId();
  const { translateText } = useLocalization();

  const destField = fields.find((f) => f.key === "destination");
  const dateField = fields.find(
    (f) => f.key === "startDate" || f.key === "date" || f.type === "date"
  );
  const nightsField = fields.find((f) => f.key === "nights");
  const natField = fields.find(
    (f) => f.key === "nationality" || f.type === "nationality"
  );
  const occField = fields.find(
    (f) => f.key === "occupancy" || f.type === "occupancy"
  );

  const [destination, setDestination] = useState<{ id?: string; name: string }>(
    () => ({
      id: (initialValues?.destinationId as string) || "",
      name: (initialValues?.destination as string) || "",
    })
  );
  const [startDate, setStartDate] = useState<string>(() => {
    return (
      (initialValues?.startDate as string) ||
      parseDateRule(dateField?.defaultRule) ||
      parseDateRule("now+7d")
    );
  });
  const [nights, setNights] = useState<string>(() => {
    return (initialValues?.nights as string) || nightsField?.defaultRule || "5";
  });
  const [nationality, setNationality] = useState<string>(() => {
    return (
      (initialValues?.nationality as string) || natField?.defaultRule || "IN"
    );
  });
  const [occupancy, setOccupancy] = useState<OccupancyValue | undefined>(() => {
    return (
      (initialValues?.occupancy as OccupancyValue) || {
        rooms: 1,
        adults: 2,
        children: 0,
      }
    );
  });

  const [options, setOptions] = useState<SearchFieldOption[]>([]);
  useEffect(() => {
    if (nightsField?.dataSource) {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
        "http://localhost:5019";
      const cleanPath = nightsField.dataSource.startsWith("/")
        ? nightsField.dataSource
        : `/${nightsField.dataSource}`;
      fetch(`${apiBase}${cleanPath}`, {
        headers: { "X-Brand": "wanderly" },
      })
        .then((r) => r.json())
        .then((json) => {
          if (json?.nightsOptions && Array.isArray(json.nightsOptions)) {
            setOptions(
              json.nightsOptions.map(
                (n: { value: number | string; label: string }) => ({
                  value: String(n.value),
                  label: n.label,
                })
              )
            );
          }
        })
        .catch(() => {
          setOptions([
            { value: "3", label: "3 Nights" },
            { value: "4", label: "4 Nights" },
            { value: "5", label: "5 Nights" },
            { value: "7", label: "7 Nights" },
            { value: "10", label: "10 Nights" },
            { value: "14", label: "14 Nights" },
          ]);
        });
    } else {
      setOptions([
        { value: "3", label: "3 Nights" },
        { value: "4", label: "4 Nights" },
        { value: "5", label: "5 Nights" },
        { value: "7", label: "7 Nights" },
        { value: "10", label: "10 Nights" },
        { value: "14", label: "14 Nights" },
      ]);
    }
  }, [nightsField?.dataSource]);

  const resolvedCtaLabel = translateText(resolveSubmitLabel(submitLabel, "PACKAGE", "Search"));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.name) params.set("destination", destination.name);
    if (destination.id) params.set("destinationId", destination.id);
    if (startDate) params.set("startDate", startDate);
    if (nights) params.set("nights", nights);
    if (nationality) params.set("nationality", nationality);
    if (occupancy) {
      if (typeof occupancy === "object") {
        if ("rooms" in occupancy && occupancy.rooms) params.set("rooms", String(occupancy.rooms));
        if ("adults" in occupancy && occupancy.adults) params.set("adults", String(occupancy.adults));
        if ("children" in occupancy && occupancy.children) params.set("children", String(occupancy.children));
      } else {
        params.set("occupancy", String(occupancy));
      }
    }
    const cleanAction = actionUrl.startsWith("/") ? actionUrl : `/${actionUrl}`;
    const qs = params.toString();
    router.push(qs ? `${cleanAction}?${qs}` : cleanAction);
  };

  return (
    <div
      data-search-widget="true"
      data-search-module="PACKAGE"
      className="w-full bg-white px-[var(--shell-pad,16px)] pt-[6px] pb-3 text-slate-900"
    >
      <form onSubmit={handleSubmit} className="space-y-2.5">
        {/* Row 1: Destination (1.5fr), Departure Date (1fr), Nights (1fr) */}
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-2.5 items-center">
          <div className="min-w-0">
            <AutocompleteField
              id={`${formUid}-pkg-dest`}
              label={destField?.label || "Where to?"}
              placeholder={destField?.placeholder || "Search destinations..."}
              value={destination.name}
              selectedId={destination.id}
              dataSource={
                destField?.dataSource ||
                "/api/locations/suggest?module=PACKAGE"
              }
              module="PACKAGE"
              required={destField?.required ?? true}
              rules={destField?.rules ?? undefined}
              onSelect={(item) =>
                setDestination({ id: item?.id || "", name: item?.name || "" })
              }
            />
          </div>

          <div className="min-w-0">
            <SingleDatePicker
              id={`${formUid}-pkg-date`}
              label={dateField?.label || "Departure Date"}
              hideInnerLabel={true}
              value={startDate}
              required={dateField?.required ?? true}
              onChange={(iso) => setStartDate(iso)}
            />
          </div>

          <div className="min-w-0">
            <div className="relative flex items-center h-[52px] w-full rounded-[10px] bg-neutral-50 border border-neutral-200 px-3 py-1.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 focus-within:bg-white transition-all">
              <span className="w-[18px] h-[18px] shrink-0 text-slate-400 mr-2 flex items-center justify-center text-sm">
                🌙
              </span>
              <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
                <select
                  id={`${formUid}-pkg-nights`}
                  value={nights}
                  onChange={(e) => setNights(e.target.value)}
                  className="w-full bg-transparent p-0 text-[14px] font-semibold text-neutral-900 focus:outline-none cursor-pointer"
                >
                  {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-neutral-500 leading-tight truncate">
                  {nightsField?.label || "Duration (Nights)"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Guest Nationality (1.5fr), Rooms & Guests (2fr), Submit Button (auto) */}
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_2fr_auto] gap-2.5 items-center">
          <div className="min-w-0">
            <NationalitySelect
              id={`${formUid}-pkg-nat`}
              label={natField?.label || "Guest Nationality"}
              hideInnerLabel={true}
              value={nationality}
              dataSource={natField?.dataSource || "/api/countries"}
              rules={natField?.rules ?? undefined}
              required={natField?.required ?? false}
              onChange={(iso) => setNationality(iso)}
            />
          </div>

          <div className="min-w-0">
            <OccupancyPopover
              id={`${formUid}-pkg-occ`}
              label={occField?.label || "Rooms & Guests"}
              hideInnerLabel={true}
              value={occupancy}
              rules={occField?.rules ?? undefined}
              required={occField?.required ?? true}
              onChange={(val) => setOccupancy(val)}
            />
          </div>

          <div className="sticky bottom-0 z-10 bg-white md:static pt-1 md:pt-0">
            <button
              type="submit"
              data-submit-label={resolvedCtaLabel}
              className="w-full md:w-auto min-w-[140px] h-[52px] px-8 rounded-[10px] font-bold text-[15px] text-white shadow-sm hover:opacity-95 transition-all flex items-center justify-center cursor-pointer select-none"
              style={{ backgroundColor: resolvedPrimary }}
            >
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
  const { translateText } = useLocalization();
  const autocompleteAbortRef = useRef<AbortController | null>(null);

  // Cancel any inflight autocomplete request when module changes or on unmount
  useEffect(() => {
    return () => {
      if (autocompleteAbortRef.current) {
        autocompleteAbortRef.current.abort();
      }
    };
  }, [module]);

  const resolvedCtaLabel = translateText(resolveSubmitLabel(submitLabel, module, "Search Experiences"));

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

  const nonChipsFields = fields.filter((f) => f.type !== "chips");
  const chipsFields = fields.filter((f) => f.type === "chips");

  return (
    <div
      ref={dropdownRef}
      data-search-widget="true"
      data-search-module={module || "SEARCH"}
      className="w-full bg-white px-[var(--shell-pad,16px)] pt-[6px] pb-3 text-slate-900"
    >
      <form onSubmit={handleSubmit} className="space-y-2">
        <div
          className={`grid grid-cols-1 ${nonChipsFields.length === 1
            ? "md:grid-cols-[1fr_auto]"
            : module === "CRUISE"
              ? "md:grid-cols-[1.4fr_1fr_1fr_auto]"
              : module === "FLIGHT"
                ? "md:grid-cols-[1.2fr_1.2fr_1.2fr_1fr_auto]"
                : "md:grid-cols-[repeat(auto-fit,minmax(180px,1fr))_auto]"
            } gap-2.5 items-center`}
        >
          {nonChipsFields.map((field) => {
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
                className="min-w-0"
              >
                {/* 1. AUTOCOMPLETE */}
                {field.type === "autocomplete" && (
                  <div className="relative">
                    <div
                      className="flex items-center h-[52px] w-full rounded-[10px] bg-neutral-50 border border-neutral-200 px-3 py-1.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 focus-within:bg-white transition-all cursor-text"
                    >
                      <span className="w-[18px] h-[18px] shrink-0 text-slate-400 mr-2 flex items-center justify-center text-sm">
                        📍
                      </span>
                      <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
                        <input
                          id={fieldId}
                          type="text"
                          required={field.required}
                          placeholder={translateText(field.placeholder || "Start typing...")}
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
                          className="w-full bg-transparent p-0 text-[14px] font-semibold text-neutral-900 dark:text-slate-100 placeholder:text-neutral-500 dark:placeholder:text-slate-400 placeholder:font-normal focus:outline-none truncate"
                        />
                        <span className="text-[11px] text-neutral-500 dark:text-slate-400 leading-tight truncate">
                          {translateText(field.label)}
                        </span>
                      </div>
                      {field.swapWith && (
                        <button
                          type="button"
                          onClick={() => handleSwap(field.key, field.swapWith!)}
                          title={`Swap with ${field.swapWith}`}
                          className="ml-1 w-6 h-6 rounded-md bg-slate-200/70 hover:bg-slate-300 text-slate-600 flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          ⇄
                        </button>
                      )}
                    </div>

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
                    <div className="h-[52px] bg-neutral-100 rounded-[10px] animate-pulse" />
                  ) : (
                    <div className="relative flex items-center h-[52px] w-full rounded-[10px] bg-neutral-50 border border-neutral-200 px-3 py-1.5">
                      <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
                        <select
                          id={fieldId}
                          required={field.required}
                          value={String(formValues[field.key] || "")}
                          onChange={(e) =>
                            handleFieldChange(field.key, e.target.value)
                          }
                          className="w-full bg-transparent p-0 text-[14px] font-semibold text-neutral-900 focus:outline-none cursor-pointer"
                        >
                          {options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <span className="text-[11px] text-neutral-500 leading-tight truncate">
                          {field.label}
                        </span>
                      </div>
                    </div>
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
                  <div className="flex items-center h-[52px] w-full rounded-[10px] bg-neutral-50 border border-neutral-200 px-3 py-1.5">
                    <span className="w-[18px] h-[18px] shrink-0 text-slate-400 mr-2 flex items-center justify-center text-sm">
                      🕒
                    </span>
                    <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
                      <input
                        id={fieldId}
                        type="time"
                        required={field.required}
                        value={String(formValues[field.key] || "12:00")}
                        onChange={(e) =>
                          handleFieldChange(field.key, e.target.value)
                        }
                        className="w-full bg-transparent p-0 text-[14px] font-semibold text-neutral-900 focus:outline-none cursor-pointer"
                      />
                      <span className="text-[11px] text-neutral-500 leading-tight truncate">
                        {field.label}
                      </span>
                    </div>
                  </div>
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
                  <div className="flex items-center gap-3 h-[52px] px-3 bg-neutral-50 border border-neutral-200 rounded-[10px]">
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
                        <span className="text-xs font-semibold">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* 8. CHECKBOX */}
                {field.type === "checkbox" && (
                  <div className="flex items-center gap-2 h-[52px] px-3 bg-neutral-50 border border-neutral-200 rounded-[10px]">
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

              </div>
            );
          })}

          {/* Submit Button: same height 52px, primary, text only */}
          <div className="sticky bottom-0 z-10 bg-white dark:bg-slate-900 md:static pt-1 md:pt-0">
            <button
              type="submit"
              data-submit-label={resolvedCtaLabel}
              className="w-full md:w-auto h-[52px] px-7 rounded-[10px] font-bold text-[15px] text-white shadow-sm hover:opacity-95 transition-all flex items-center justify-center cursor-pointer select-none"
              style={{ backgroundColor: resolvedPrimary }}
            >
              <span>{resolvedCtaLabel}</span>
            </button>
          </div>
        </div>

        {/* Second Row: Chips (e.g. Preferred Airlines) */}
        {chipsFields.length > 0 && (
          <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center gap-3 overflow-x-auto scrollbar-none">
            {chipsFields.map((field) => {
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
              const currentChips =
                (formValues[field.key] as string[]) || [];

              return (
                <div key={field.key} className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    {field.label}:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {options.map((opt) => {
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
                          className={`h-7 text-xs font-semibold px-2.5 rounded-[8px] border transition-all cursor-pointer ${isSelected
                            ? "bg-sky-600 text-white border-sky-600 shadow-2xs font-bold"
                            : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                            }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
  const norm = (props.module || "").toUpperCase();
  const isHotel =
    norm === "HOTEL" ||
    props.actionUrl === "/hotels" ||
    props.fields.some((f) => f.key === "dates" && f.type === "dateRange");

  if (isHotel) {
    return <HotelSearchWidget {...props} />;
  }

  const isPackage = norm === "PACKAGE" || props.actionUrl === "/packages";
  if (isPackage) {
    return <PackageSearchWidget {...props} />;
  }

  const isTransfer =
    norm === "TRANSFER" ||
    props.actionUrl === "/transfers" ||
    props.fields.some((f) => f.key === "pickup" || f.key === "dropoff");
  if (isTransfer) {
    return <TransferSearchWidget {...props} />;
  }

  return <GenericSearchWidget {...props} />;
}
