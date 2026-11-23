"use client";

import React, { useState } from "react";
import FieldPopover from "./FieldPopover";

export interface PassengerValue {
  adults: number;
  children: number;
  infants: number;
  cabinClass: string;
}

export interface PassengerPopoverProps {
  id?: string;
  label?: string;
  value?: PassengerValue;
  onChange: (val: PassengerValue) => void;
  rules?: {
    maxPassengers?: number;
    cabinClasses?: string[];
  };
  required?: boolean;
  hideInnerLabel?: boolean;
  error?: string | null;
}

const DEFAULT_CABIN_CLASSES = [
  "Economy",
  "Premium Economy",
  "Business",
  "First",
];

export default function PassengerPopover({
  id = "passenger-popover",
  label = "Travelers & Cabin",
  value = { adults: 1, children: 0, infants: 0, cabinClass: "Economy" },
  onChange,
  rules,
  required = false,
  hideInnerLabel = false,
  error: controlledError,
}: PassengerPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const maxTotal = rules?.maxPassengers ?? 9;
  const cabinClasses = rules?.cabinClasses ?? DEFAULT_CABIN_CLASSES;

  const totalPassengers = value.adults + value.children + value.infants;

  const updateCount = (
    type: "adults" | "children" | "infants",
    delta: number
  ) => {
    setLocalError(null);
    const nextVal = { ...value };

    if (type === "adults") {
      const next = Math.max(1, Math.min(9, value.adults + delta));
      // Total check
      if (next + value.children + value.infants > maxTotal) {
        setLocalError(`Maximum ${maxTotal} passengers total`);
        return;
      }
      // If infants now exceed adults, reduce infants
      const adjustedInfants = Math.min(next, value.infants);
      nextVal.adults = next;
      nextVal.infants = adjustedInfants;
    } else if (type === "children") {
      const next = Math.max(0, Math.min(8, value.children + delta));
      if (value.adults + next + value.infants > maxTotal) {
        setLocalError(`Maximum ${maxTotal} passengers total`);
        return;
      }
      nextVal.children = next;
    } else if (type === "infants") {
      const next = Math.max(0, value.infants + delta);
      // Infants cannot exceed adults rule
      if (next > value.adults) {
        setLocalError("Infants cannot exceed number of adults");
        return;
      }
      if (value.adults + value.children + next > maxTotal) {
        setLocalError(`Maximum ${maxTotal} passengers total`);
        return;
      }
      nextVal.infants = next;
    }

    onChange(nextVal);
  };

  const handleCabinChange = (cabin: string) => {
    onChange({ ...value, cabinClass: cabin });
  };

  // Format summary: "2 Adults, 1 Child · Economy"
  const adultStr = `${value.adults} ${value.adults === 1 ? "Adult" : "Adults"}`;
  const childStr =
    value.children > 0
      ? `, ${value.children} ${value.children === 1 ? "Child" : "Children"}`
      : "";
  const infantStr =
    value.infants > 0
      ? `, ${value.infants} ${value.infants === 1 ? "Infant" : "Infants"}`
      : "";
  const summary = `${adultStr}${childStr}${infantStr} · ${value.cabinClass}`;

  const displayError = controlledError || localError;

  const trigger = (
    <button
      id={id}
      type="button"
      title={`${summary} · Travelers & Cabin`}
      aria-invalid={Boolean(displayError)}
      className={`group flex h-[52px] w-full items-center rounded-[10px] bg-neutral-50 border px-3 py-1.5 text-left transition-all cursor-pointer ${
        displayError
          ? "border-rose-400 ring-2 ring-rose-200 bg-white"
          : isOpen
          ? "border-blue-500 ring-2 ring-blue-100 bg-white"
          : "border-neutral-200 hover:border-neutral-300"
      }`}
    >
      <span className="w-[18px] h-[18px] shrink-0 text-slate-400 mr-2 flex items-center justify-center text-sm">
        ✈️
      </span>
      <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
        <span title={summary} className="truncate text-[14px] font-semibold text-neutral-900">
          {summary}
        </span>
        <span className="text-[11px] text-neutral-500 leading-tight truncate">
          Travelers & Cabin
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
        title="Passengers & Cabin Class"
        subtitle={`Total maximum of ${maxTotal} passengers`}
        contentClassName="w-[320px] p-4"
      >
        <div className="space-y-4">
          {/* Adults */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Adults</p>
              <p className="text-[11px] text-slate-400">12+ years</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={value.adults <= 1}
                onClick={() => updateCount("adults", -1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                –
              </button>
              <span className="w-5 text-center text-xs font-bold text-slate-900">
                {value.adults}
              </span>
              <button
                type="button"
                disabled={totalPassengers >= maxTotal || value.adults >= 9}
                onClick={() => updateCount("adults", 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Children */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Children</p>
              <p className="text-[11px] text-slate-400">2 - 11 years</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={value.children <= 0}
                onClick={() => updateCount("children", -1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                –
              </button>
              <span className="w-5 text-center text-xs font-bold text-slate-900">
                {value.children}
              </span>
              <button
                type="button"
                disabled={totalPassengers >= maxTotal}
                onClick={() => updateCount("children", 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Infants */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Infants</p>
              <p className="text-[11px] text-slate-400">
                Under 2 yrs (on lap, max 1 per adult)
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={value.infants <= 0}
                onClick={() => updateCount("infants", -1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                –
              </button>
              <span className="w-5 text-center text-xs font-bold text-slate-900">
                {value.infants}
              </span>
              <button
                type="button"
                disabled={
                  value.infants >= value.adults || totalPassengers >= maxTotal
                }
                onClick={() => updateCount("infants", 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Cabin Class Selection */}
          <div className="border-t border-slate-100 pt-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Cabin Class
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {cabinClasses.map((cls) => {
                const isSelected = value.cabinClass === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => handleCabinChange(cls)}
                    className={`rounded-lg py-2 px-2 text-center text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-blue-600 text-white font-bold shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>

          {displayError && (
            <p className="text-xs font-semibold text-rose-600 text-center">
              {displayError}
            </p>
          )}

          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </FieldPopover>

      {displayError && (
        <span className="mt-1 text-[11px] font-semibold text-rose-500">
          {displayError}
        </span>
      )}
    </div>
  );
}
