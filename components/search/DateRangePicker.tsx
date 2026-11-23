"use client";

import React, { useState, useEffect } from "react";
import { DayPicker, DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import FieldPopover from "./FieldPopover";
import {
  toLocalISO,
  parseLocalISO,
  today,
  nightsBetween,
  formatIntlDateRange,
  formatRangeLabel,
  addDays,
} from "@/lib/dates";

export interface DateRangePickerProps {
  id?: string;
  label?: string;
  startIso?: string;
  endIso?: string;
  onChange: (startIso: string, endIso: string) => void;
  rules?: {
    maxStayNights?: number;
    minStayNights?: number;
  };
  required?: boolean;
  hideInnerLabel?: boolean;
  error?: string | null;
  onClearError?: () => void;
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    setIsDesktop(media.matches);
    const listener = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  return isDesktop;
}

export default function DateRangePicker({
  id = "date-range-picker",
  label = "Dates",
  startIso = "",
  endIso = "",
  onChange,
  rules,
  required = false,
  hideInnerLabel = false,
  error: controlledError,
  onClearError,
}: DateRangePickerProps) {
  const isDesktop = useIsDesktop();
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<Date | undefined>(undefined);
  const [localError, setLocalError] = useState<string | null>(null);

  const maxStay = rules?.maxStayNights ?? 30;
  const minStay = rules?.minStayNights ?? 1;

  // Internal DateRange converted from ISO
  const range: DateRange | undefined = startIso
    ? {
        from: parseLocalISO(startIso),
        to: endIso ? parseLocalISO(endIso) : undefined,
      }
    : undefined;

  const todayDate = parseLocalISO(today());

  // Handle popover open/close
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // If closing with only a start date, flag invalid error
      if (startIso && !endIso) {
        setLocalError("Select check-out date");
      } else {
        setLocalError(null);
      }
    }
    setIsOpen(open);
  };

  const handleSelect = (selectedRange: DateRange | undefined) => {
    if (controlledError || localError) {
      setLocalError(null);
      onClearError?.();
    }

    if (!selectedRange) {
      onChange("", "");
      return;
    }

    // Reset logic: choosing a new start after an end
    if (range?.from && range?.to && selectedRange.from && !selectedRange.to) {
      onChange(toLocalISO(selectedRange.from), "");
      return;
    }

    if (selectedRange.from && !selectedRange.to) {
      onChange(toLocalISO(selectedRange.from), "");
      return;
    }

    if (selectedRange.from && selectedRange.to) {
      const fromIso = toLocalISO(selectedRange.from);
      const toIso = toLocalISO(selectedRange.to);
      const nights = nightsBetween(fromIso, toIso);

      // Validate max stay rule
      if (nights > maxStay) {
        setLocalError(`Maximum stay is ${maxStay} nights`);
        // Clamp to maxStay
        const clampedToIso = addDays(fromIso, maxStay);
        onChange(fromIso, clampedToIso);
        return;
      }

      if (nights < minStay) {
        setLocalError(`Minimum stay is ${minStay} night`);
        const clampedToIso = addDays(fromIso, minStay);
        onChange(fromIso, clampedToIso);
        return;
      }

      setLocalError(null);
      onChange(fromIso, toIso);
      setIsOpen(false);
    }
  };

  // Preview night count on hover
  let previewNights: number | null = null;
  if (range?.from && !range?.to && hoveredDate && hoveredDate > range.from) {
    previewNights = nightsBetween(toLocalISO(range.from), toLocalISO(hoveredDate));
  } else if (range?.from && range?.to) {
    previewNights = nightsBetween(toLocalISO(range.from), toLocalISO(range.to));
  }

  const displayError = controlledError || localError;
  const intlRange = formatIntlDateRange(startIso, endIso);

  const trigger = (
    <button
      id={id}
      type="button"
      title={intlRange.fullTooltip}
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
        📅
      </span>
      <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
        <span
          title={intlRange.fullTooltip}
          className={`truncate text-[14px] font-semibold ${
            startIso ? "text-neutral-900" : "text-neutral-500 font-normal"
          }`}
        >
          {intlRange.valueText}
        </span>
        <span className="text-[11px] text-neutral-500 leading-tight truncate">
          {intlRange.captionText}
        </span>
      </div>
    </button>
  );

  return (
    <div className="flex-1 flex flex-col justify-end">
      <FieldPopover
        open={isOpen}
        onOpenChange={handleOpenChange}
        trigger={trigger}
        title="Select Check-in & Check-out"
        subtitle={`Minimum stay: ${minStay} night · Maximum: ${maxStay} nights`}
        contentClassName="w-auto p-4"
      >
        <div className="flex flex-col items-center">
          {/* Nights banner indicator */}
          <div className="mb-3 flex w-full items-center justify-between rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">
            <span>
              {startIso && !endIso
                ? "Select your check-out date"
                : previewNights !== null && previewNights > 0
                ? `${previewNights} ${previewNights === 1 ? "night" : "nights"} stay`
                : "Select dates from the calendar"}
            </span>
            {startIso && endIso && (
              <button
                type="button"
                onClick={() => {
                  onChange("", "");
                  setLocalError(null);
                }}
                className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <DayPicker
            mode="range"
            selected={range}
            onSelect={handleSelect}
            numberOfMonths={isDesktop ? 2 : 1}
            disabled={{ before: todayDate }}
            onDayMouseEnter={(day) => setHoveredDate(day)}
            className="border-0 font-sans"
          />

          {displayError && (
            <p className="mt-2 text-xs font-semibold text-rose-600 text-center">
              {displayError}
            </p>
          )}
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
