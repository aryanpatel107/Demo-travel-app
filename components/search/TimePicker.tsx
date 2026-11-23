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

  const timeDisplay = value ? `${value} (${formatTime12h(value)})` : "Select Time";
  const caption = label || "Reservation Time";

  const trigger = (
    <button
      id={id}
      type="button"
      title={`${timeDisplay} · ${caption}`}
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
        🕒
      </span>
      <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
        <span
          title={timeDisplay}
          className={`truncate text-[14px] font-semibold ${
            value ? "text-neutral-900" : "text-neutral-500 font-normal"
          }`}
        >
          {timeDisplay}
        </span>
        <span className="text-[11px] text-neutral-500 leading-tight truncate">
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
