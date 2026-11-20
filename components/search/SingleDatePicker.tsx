"use client";

import React, { useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import FieldPopover from "./FieldPopover";
import { toLocalISO, parseLocalISO, today, formatSingleDate } from "@/lib/dates";

export interface SingleDatePickerProps {
  id?: string;
  label?: string;
  value?: string;
  onChange: (iso: string) => void;
  required?: boolean;
  hideInnerLabel?: boolean;
  error?: string | null;
}

export default function SingleDatePicker({
  id = "single-date-picker",
  label = "Date",
  value = "",
  onChange,
  required = false,
  hideInnerLabel = false,
  error,
}: SingleDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedDate = value ? parseLocalISO(value) : undefined;
  const todayDate = parseLocalISO(today());

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onChange(toLocalISO(date));
      setIsOpen(false);
    } else {
      onChange("");
    }
  };

  const trigger = (
    <button
      id={id}
      type="button"
      className={`group flex h-12 w-full items-center justify-between rounded-xl border bg-white px-3.5 text-left text-sm transition-all cursor-pointer ${
        error
          ? "border-rose-400 ring-2 ring-rose-200"
          : isOpen
          ? "border-blue-500 ring-2 ring-blue-100"
          : "border-slate-300 hover:border-slate-400"
      }`}
    >
      <div className="flex flex-col min-w-0">
        {!hideInnerLabel && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {label} {required && <span className="text-rose-500">*</span>}
          </span>
        )}
        <span
          className={`truncate text-xs sm:text-sm font-semibold ${
            value ? "text-slate-900" : "text-slate-400"
          }`}
        >
          {value ? formatSingleDate(value, true) : "Select date"}
        </span>
      </div>
      <span className="ml-2 text-base text-slate-400 group-hover:text-slate-600">
        📅
      </span>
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
          disabled={{ before: todayDate }}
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
