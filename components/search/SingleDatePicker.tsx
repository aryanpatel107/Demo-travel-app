"use client";

import React, { useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import FieldPopover from "./FieldPopover";
import { toLocalISO, parseLocalISO, today, formatSingleDate } from "@/lib/dates";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface SingleDatePickerProps {
  id?: string;
  label?: string;
  value?: string;
  onChange: (iso: string) => void;
  required?: boolean;
  hideInnerLabel?: boolean;
  error?: string | null;
  minDate?: string;
}

export default function SingleDatePicker({
  id = "single-date-picker",
  label = "Date",
  value = "",
  onChange,
  required = false,
  hideInnerLabel = false,
  error,
  minDate,
}: SingleDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t, translateText } = useLocalization();
  const selectedDate = value ? parseLocalISO(value) : undefined;
  const todayDate = parseLocalISO(today());
  const earliestDate = minDate ? parseLocalISO(minDate) : todayDate;

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onChange(toLocalISO(date));
      setIsOpen(false);
    } else {
      onChange("");
    }
  };

  const intlDate = value ? formatSingleDate(value, false) : "";
  const fullTooltip = value ? formatSingleDate(value, true) : t("label.selectDate", "Select date");
  const caption = translateText(label || "Travel Date");

  const trigger = (
    <button
      id={id}
      type="button"
      title={fullTooltip}
      aria-invalid={Boolean(error)}
      className={`group flex h-[52px] w-full items-center rounded-[10px] bg-neutral-50 border px-3 py-1.5 text-left transition-all cursor-pointer ${
        error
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
          title={fullTooltip}
          className={`truncate text-[14px] font-semibold ${
            value ? "text-neutral-900 dark:text-slate-100" : "text-neutral-500 dark:text-slate-400 font-normal"
          }`}
        >
          {value ? intlDate : t("label.selectDate", "Select date")}
        </span>
        <span className="text-[11px] text-neutral-500 dark:text-slate-400 leading-tight truncate">
          {caption}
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
        title={`Select ${label}`}
        contentClassName="w-auto p-4"
      >
        <DayPicker
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          disabled={{ before: earliestDate || todayDate }}
          className="border-0 font-sans"
        />
      </FieldPopover>
      {error && (
        <span className="mt-1 text-[11px] font-semibold text-rose-500">
          {error}
        </span>
      )}
    </div>
  );
}
