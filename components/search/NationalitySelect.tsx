"use client";

import React, { useState, useEffect, useCallback } from "react";
import FieldPopover from "./FieldPopover";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface CountryItem {
  iso: string;
  name: string;
  flag: string;
  flagUrl?: string;
}

export interface NationalitySelectProps {
  id?: string;
  label?: string;
  value?: string; // ISO 2-letter code e.g. "IN"
  onChange: (iso: string) => void;
  dataSource?: string | null;
  rules?: {
    defaultNationality?: string;
  };
  required?: boolean;
  hideInnerLabel?: boolean;
  error?: string | null;
}

export default function NationalitySelect({
  id = "nationality-select",
  label = "Nationality",
  value,
  onChange,
  dataSource = "/api/countries",
  rules,
  required = false,
  hideInnerLabel = false,
  error,
}: NationalitySelectProps) {
  const [countries, setCountries] = useState<CountryItem[]>([]);
  const [filter, setFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLocalization();

  const defaultIso = rules?.defaultNationality || "IN";
  const currentIso = value || defaultIso;

  const loadCountries = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);

    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
        "http://localhost:5019";
      const endpoint = dataSource || "/api/countries";
      const url = endpoint.startsWith("http")
        ? endpoint
        : `${apiBase}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

      const res = await fetch(url, {
        headers: { "X-Brand": "wanderly" },
      });

      if (!res.ok) throw new Error("Failed to load countries");
      const data: CountryItem[] = await res.json();
      setCountries(data);

      // If no value set yet and default exists in data, trigger onChange
      if (!value && defaultIso) {
        onChange(defaultIso);
      }
    } catch {
      setFetchError("Couldn't load. Retry");
    } finally {
      setIsLoading(false);
    }
  }, [dataSource, defaultIso, onChange, value]);

  useEffect(() => {
    loadCountries();
  }, [loadCountries]);

  const selectedCountry = countries.find(
    (c) => c.iso.toUpperCase() === currentIso.toUpperCase()
  );

  const countryName = selectedCountry ? selectedCountry.name : (currentIso === "IN" ? "India" : currentIso);
  const flagSrc = selectedCountry?.flagUrl || `/flags/${currentIso.toLowerCase()}.svg`;

  const filteredCountries = countries.filter(
    (c) =>
      c.name.toLowerCase().includes(filter.toLowerCase()) ||
      c.iso.toLowerCase().includes(filter.toLowerCase())
  );

  const trigger = (
    <button
      id={id}
      type="button"
      title={`Nationality: ${countryName}`}
      aria-invalid={Boolean(error)}
      className={`group flex h-[52px] w-full items-center rounded-[10px] bg-neutral-50 border px-3 py-1.5 text-left transition-all cursor-pointer ${
        error
          ? "border-rose-400 ring-2 ring-rose-200 bg-white"
          : isOpen
          ? "border-blue-500 ring-2 ring-blue-100 bg-white"
          : "border-neutral-200 hover:border-neutral-300"
      }`}
    >
      <div className="w-[20px] h-[15px] shrink-0 mr-2.5 overflow-hidden rounded-[2px] border border-slate-200 shadow-2xs flex items-center justify-center bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={flagSrc}
          alt=""
          className="w-full h-full object-cover"
          loading="eager"
          onError={(e) => {
            (e.currentTarget as HTMLElement).style.display = "none";
          }}
        />
      </div>
      <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
        <span
          title={countryName}
          className="truncate text-[14px] font-semibold text-neutral-900"
        >
          {countryName}
        </span>
        <span className="text-[11px] text-neutral-500 dark:text-slate-400 leading-tight truncate">
          {t("label.selectNationality", "Select Nationality")}
        </span>
      </div>
    </button>
  );

  return (
    <div className="flex-1 flex flex-col justify-end">
      <FieldPopover
        open={isOpen}
        onOpenChange={setIsOpen}
        trigger={trigger}
        title="Select Nationality"
        subtitle="For tax and visa rate rules"
        contentClassName="w-[300px] p-3"
      >
        {/* Search input inside popover */}
        <div className="mb-2">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Type to filter countries..."
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="p-3 text-center text-xs text-slate-500">
            Loading countries...
          </div>
        )}

        {/* Error state with Retry */}
        {fetchError && !isLoading && (
          <div className="p-3 text-center">
            <p className="text-xs font-semibold text-rose-600">{fetchError}</p>
            <button
              type="button"
              onClick={loadCountries}
              className="mt-1.5 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* List of countries */}
        {!isLoading && !fetchError && (
          <div className="max-h-56 overflow-y-auto space-y-0.5 divide-y divide-slate-50">
            {filteredCountries.map((c) => {
              const isSelected =
                c.iso.toUpperCase() === currentIso.toUpperCase();
              return (
                <button
                  key={c.iso}
                  type="button"
                  onClick={() => {
                    onChange(c.iso);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-blue-50 font-bold text-blue-900"
                      : "hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <div className="w-[18px] h-[13px] shrink-0 overflow-hidden rounded-[2px] border border-slate-200 shadow-2xs flex items-center justify-center bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.flagUrl || `/flags/${c.iso.toLowerCase()}.svg`}
                        alt={c.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <span>{c.name}</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {c.iso}
                  </span>
                </button>
              );
            })}
            {filteredCountries.length === 0 && (
              <p className="p-3 text-center text-xs text-slate-400">
                No matching countries
              </p>
            )}
          </div>
        )}
      </FieldPopover>

      {error && (
        <span className="mt-1 text-[11px] font-semibold text-rose-500">
          {error}
        </span>
      )}
    </div>
  );
}
