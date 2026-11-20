"use client";

import React, { useState } from "react";
import FieldPopover from "./FieldPopover";
import { today } from "@/lib/dates";

export interface TimePickerProps {
  id?: string;
  label?: string;
  value?: string; // "HH:mm" e.g. "14:30"
  selectedDate?: string; // "YYYY-MM-DD"
  onChange: (time: string) => void;
  rules?: {
    openFrom?: string; // e.g. "06:00"
    openTo?: string; // e.g. "23:30"
    leadMinutes?: number; // e.g. 120
  };
  required?: boolean;
  hideInnerLabel?: boolean;
  error?: string | null;
}

function parseTimeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatMinutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function formatTime12h(t: string): string {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
}

export default function TimePicker({
  id = "time-picker",
  label = "Time",
  value = "12:00",
  selectedDate,
  onChange,
  rules,
  required = false,
  hideInnerLabel = false,
  error,
}: TimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const openFrom = rules?.openFrom || "00:00";
  const openTo = rules?.openTo || "23:30";
  const leadMinutes = rules?.leadMinutes ?? 60;

  const startMins = parseTimeToMinutes(openFrom);
  const endMins = parseTimeToMinutes(openTo);

  // Generate 30-min slots
  const slots: string[] = [];
  for (let m = startMins; m <= endMins; m += 30) {
    slots.push(formatMinutesToTime(m));
  }

  // Check if selected date is today
  const isToday = selectedDate ? selectedDate === today() : false;
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const earliestAllowedMinutes = isToday ? currentMinutes + leadMinutes : 0;

  const isSlotDisabled = (slot: string) => {
    if (!isToday) return false;
    const slotMins = parseTimeToMinutes(slot);
    return slotMins < earliestAllowedMinutes;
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
          {value ? `${value} (${formatTime12h(value)})` : "Select time"}
        </span>
      </div>
      <span className="ml-2 text-base text-slate-400 group-hover:text-slate-600">
        🕒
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
        subtitle={
          isToday && leadMinutes > 0
            ? `Earliest available time requires ${leadMinutes} min lead time`
            : undefined
        }
        contentClassName="w-[300px] p-3"
      >
        <div className="max-h-60 overflow-y-auto grid grid-cols-3 gap-1.5 p-1">
          {slots.map((slot) => {
            const disabled = isSlotDisabled(slot);
            const isSelected = value === slot;
            return (
              <button
                key={slot}
                type="button"
                disabled={disabled}
                onClick={() => {
                  onChange(slot);
                  setIsOpen(false);
                }}
                className={`rounded-xl py-2 px-1 text-center text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-blue-600 text-white font-bold shadow-xs"
                    : disabled
                    ? "opacity-30 bg-slate-50 text-slate-400 cursor-not-allowed"
                    : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }`}
              >
                <div>{slot}</div>
                <div className="text-[10px] opacity-75 font-normal">
                  {formatTime12h(slot)}
                </div>
              </button>
            );
          })}
        </div>
      </FieldPopover>

      {error && (
        <span className="mt-1 text-[11px] font-semibold text-rose-500">
          {error}
        </span>
      )}
    </div>
  );
}
