"use client";

import React, { useState } from "react";
import FieldPopover from "./FieldPopover";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface OccupancyValue {
  rooms: number;
  adults: number;
  children: number;
  childAges?: number[];
}

export interface OccupancyPopoverProps {
  id?: string;
  label?: string;
  value?: OccupancyValue;
  onChange: (val: OccupancyValue) => void;
  rules?: {
    maxRooms?: number;
    maxAdultsPerRoom?: number;
    maxChildrenPerRoom?: number;
    childMaxAge?: number;
  };
  required?: boolean;
  hideInnerLabel?: boolean;
  error?: string | null;
}

export default function OccupancyPopover({
  id = "occupancy-popover",
  label = "Rooms & Guests",
  value = { rooms: 1, adults: 2, children: 0, childAges: [] },
  onChange,
  rules,
  required = false,
  hideInnerLabel = false,
  error,
}: OccupancyPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLocalization();

  const maxRooms = rules?.maxRooms ?? 5;
  const maxAdultsPerRoom = rules?.maxAdultsPerRoom ?? 4;
  const maxChildrenPerRoom = rules?.maxChildrenPerRoom ?? 3;
  const childMaxAge = rules?.childMaxAge ?? 17;

  const totalMaxAdults = maxAdultsPerRoom * value.rooms;
  const totalMaxChildren = maxChildrenPerRoom * value.rooms;

  const updateField = (
    field: "rooms" | "adults" | "children",
    delta: number
  ) => {
    const current = value[field];
    let next = current + delta;

    if (field === "rooms") {
      next = Math.max(1, Math.min(maxRooms, next));
      // Auto-adjust adults if below 1 per room
      const minAdults = next;
      const adjustedAdults = Math.max(minAdults, value.adults);
      onChange({ ...value, rooms: next, adults: adjustedAdults });
    } else if (field === "adults") {
      next = Math.max(value.rooms, Math.min(totalMaxAdults, next));
      onChange({ ...value, adults: next });
    } else if (field === "children") {
      next = Math.max(0, Math.min(totalMaxChildren, next));
      const currentAges = value.childAges || [];
      let newAges = [...currentAges];
      if (next > current) {
        // Add default age 5 for new child
        newAges = [...newAges, ...Array(next - current).fill(5)];
      } else if (next < current) {
        newAges = newAges.slice(0, next);
      }
      onChange({ ...value, children: next, childAges: newAges });
    }
  };

  const handleChildAgeChange = (index: number, age: number) => {
    const newAges = [...(value.childAges || [])];
    newAges[index] = age;
    onChange({ ...value, childAges: newAges });
  };

  // Format summary label: "2 Adults · 1 Child · 1 Room" -> or "2 Guests, 1 Room"
  const totalGuests = value.adults + value.children;
  const guestLabel = `${totalGuests} ${t("field.guests", totalGuests === 1 ? "Guest" : "Guests")}`;
  const roomLabel = `${value.rooms} ${t("label.rooms", value.rooms === 1 ? "Room" : "Rooms")}`;
  const summary = `${guestLabel}, ${roomLabel}`;

  const trigger = (
    <button
      id={id}
      type="button"
      title={`${summary} · Occupancy & Units`}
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
        👥
      </span>
      <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
        <span title={summary} className="truncate text-[14px] font-semibold text-neutral-900">
          {summary}
        </span>
        <span className="text-[11px] text-neutral-500 dark:text-slate-400 leading-tight truncate">
          {t("label.occupancyUnits", "Occupancy & Units")}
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
        title="Guests & Rooms"
        subtitle={`Up to ${maxAdultsPerRoom} adults per room`}
        contentClassName="w-[320px] p-4"
      >
        <div className="space-y-4">
          {/* Rooms row */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Rooms</p>
              <p className="text-[11px] text-slate-400">Max {maxRooms} rooms</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={value.rooms <= 1}
                onClick={() => updateField("rooms", -1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                –
              </button>
              <span className="w-5 text-center text-xs font-bold text-slate-900">
                {value.rooms}
              </span>
              <button
                type="button"
                disabled={value.rooms >= maxRooms}
                onClick={() => updateField("rooms", 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Adults row */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Adults</p>
              <p className="text-[11px] text-slate-400">Ages 18 and older</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={value.adults <= value.rooms}
                onClick={() => updateField("adults", -1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                –
              </button>
              <span className="w-5 text-center text-xs font-bold text-slate-900">
                {value.adults}
              </span>
              <button
                type="button"
                disabled={value.adults >= totalMaxAdults}
                onClick={() => updateField("adults", 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Children row */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900">Children</p>
              <p className="text-[11px] text-slate-400">Ages 0 to {childMaxAge}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={value.children <= 0}
                onClick={() => updateField("children", -1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                –
              </button>
              <span className="w-5 text-center text-xs font-bold text-slate-900">
                {value.children}
              </span>
              <button
                type="button"
                disabled={value.children >= totalMaxChildren}
                onClick={() => updateField("children", 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Dynamic child ages */}
          {value.children > 0 && (
            <div className="border-t border-slate-100 pt-3">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Children&apos;s Ages at Check-in
              </p>
              <div className="grid grid-cols-2 gap-2">
                {Array.from({ length: value.children }).map((_, idx) => {
                  const currentAge = value.childAges?.[idx] ?? 5;
                  return (
                    <div key={idx} className="flex flex-col">
                      <label
                        htmlFor={`child-age-${idx}`}
                        className="text-[10px] font-semibold text-slate-500 mb-0.5"
                      >
                        Child {idx + 1}
                      </label>
                      <select
                        id={`child-age-${idx}`}
                        value={currentAge}
                        onChange={(e) =>
                          handleChildAgeChange(idx, parseInt(e.target.value, 10))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none cursor-pointer"
                      >
                        <option value={0}>Under 1 yr</option>
                        {Array.from({ length: childMaxAge }).map((_, ageIdx) => {
                          const age = ageIdx + 1;
                          return (
                            <option key={age} value={age}>
                              {age} {age === 1 ? "year old" : "years old"}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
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

      {error && (
        <span className="mt-1 text-[11px] font-semibold text-rose-500">
          {error}
        </span>
      )}
    </div>
  );
}
