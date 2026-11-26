"use client";

import React, { useState, useId, useMemo } from "react";
import { useRouter } from "next/navigation";
import type { SearchField } from "@/types/module-home.types";
import {
  AutocompleteField,
  SingleDatePicker,
  TimePicker,
  SwapButton,
  FieldPopover,
} from "@/components/search";
import { today, addDays, parseLocalISO } from "@/lib/dates";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface TransferSearchWidgetProps {
  fields: SearchField[];
  actionUrl?: string;
  submitLabel?: string | null;
  resolvedPrimary?: string;
  initialValues?: Record<string, unknown>;
}

function parseTimeToMinutes(t: string): number {
  if (!t) return 0;
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export default function TransferSearchWidget({
  fields,
  actionUrl = "/transfers",
  submitLabel,
  resolvedPrimary = "#0284c7",
  initialValues,
}: TransferSearchWidgetProps) {
  const router = useRouter();
  const formUid = useId();
  const { t, translateText } = useLocalization();

  // Find passenger field rules if available
  const passField = fields.find((f) => f.key === "passengers");
  let maxPassengers = 14;
  if (passField?.rules?.maxPassengers) {
    maxPassengers = Number(passField.rules.maxPassengers);
  } else if (passField?.rulesJson) {
    try {
      const parsed = JSON.parse(passField.rulesJson);
      if (typeof parsed.maxPassengers === "number") maxPassengers = parsed.maxPassengers;
    } catch { }
  }

  // 1. Trip Type: one-way or round-trip
  const [tripType, setTripType] = useState<"oneway" | "roundtrip">(() => {
    const val = initialValues?.tripType || initialValues?.direction;
    return val === "roundtrip" ? "roundtrip" : "oneway";
  });

  // 2. Pickup & Drop Locations
  const [pickup, setPickup] = useState<string>(() => {
    return String(initialValues?.pickup || initialValues?.from || "");
  });
  const [dropoff, setDropoff] = useState<string>(() => {
    return String(initialValues?.dropoff || initialValues?.drop || initialValues?.to || "");
  });

  // 3. Date & Time (Pickup)
  const todayStr = useMemo(() => today(), []);
  const defaultPickupDate = useMemo(() => {
    const d = initialValues?.date as string;
    return d && d >= todayStr ? d : addDays(todayStr, 1);
  }, [initialValues, todayStr]);

  const [pickupDate, setPickupDate] = useState<string>(defaultPickupDate);
  const [pickupTime, setPickupTime] = useState<string>(() => {
    return (initialValues?.time as string) || "12:00";
  });

  // 4. Return Date & Time (Round Trip)
  const defaultReturnDate = useMemo(() => {
    const d = initialValues?.returnDate as string;
    return d && d >= defaultPickupDate ? d : addDays(defaultPickupDate, 3);
  }, [initialValues, defaultPickupDate]);

  const [returnDate, setReturnDate] = useState<string>(defaultReturnDate);
  const [returnTime, setReturnTime] = useState<string>(() => {
    return (initialValues?.returnTime as string) || "14:00";
  });

  // 5. Passengers (1 .. maxPassengers)
  const [passengers, setPassengers] = useState<number>(() => {
    const p = Number(initialValues?.passengers || passField?.defaultRule || 2);
    return Math.max(1, Math.min(maxPassengers, isNaN(p) ? 2 : p));
  });

  // 6. Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [passengerPopoverOpen, setPassengerPopoverOpen] = useState(false);

  // Swap handler
  const handleSwap = () => {
    setPickup(dropoff);
    setDropoff(pickup);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.pickup;
      delete next.dropoff;
      delete next.locations;
      return next;
    });
  };

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // 1. Pickup required
    if (!pickup.trim()) {
      newErrors.pickup = "Please enter a pickup location";
    }

    // 2. Drop required
    if (!dropoff.trim()) {
      newErrors.dropoff = "Please enter a drop-off location";
    }

    // 3. Pickup and drop must differ
    if (
      pickup.trim() &&
      dropoff.trim() &&
      pickup.trim().toLowerCase() === dropoff.trim().toLowerCase()
    ) {
      newErrors.dropoff = "Pickup and drop locations must differ";
      newErrors.locations = "Pickup and drop locations must be different";
    }

    // 4. Pickup Date min today
    if (!pickupDate) {
      newErrors.date = "Please select a transfer date";
    } else if (pickupDate < todayStr) {
      newErrors.date = "Transfer date cannot be in the past";
    }

    // 5. Time with lead-time rule (120 mins if pickup is today)
    if (!pickupTime) {
      newErrors.time = "Please select a pickup time";
    } else if (pickupDate === todayStr) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const leadMinutes = 120; // 2 hours lead time
      const pickupMins = parseTimeToMinutes(pickupTime);
      if (pickupMins < currentMinutes + leadMinutes) {
        newErrors.time = "Pickup time must be at least 2 hours from now";
      }
    }

    // 6. Return Date/Time must be after pickup (when Round Trip)
    if (tripType === "roundtrip") {
      if (!returnDate) {
        newErrors.returnDate = "Please select a return date";
      } else if (returnDate < pickupDate) {
        newErrors.returnDate = "Return date must be on or after pickup date";
      } else if (returnDate === pickupDate) {
        const pickupMins = parseTimeToMinutes(pickupTime);
        const returnMins = parseTimeToMinutes(returnTime);
        if (returnMins <= pickupMins) {
          newErrors.returnTime = "Return time must be after pickup time";
        }
      }
    }

    // 7. Passengers bounds
    if (passengers < 1) {
      newErrors.passengers = "At least 1 passenger is required";
    } else if (passengers > maxPassengers) {
      newErrors.passengers = `Maximum ${maxPassengers} passengers allowed`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const params = new URLSearchParams();
    params.set("tripType", tripType);
    params.set("pickup", pickup.trim());
    params.set("dropoff", dropoff.trim());
    params.set("date", pickupDate);
    params.set("time", pickupTime);
    params.set("passengers", String(passengers));

    if (tripType === "roundtrip") {
      params.set("returnDate", returnDate);
      params.set("returnTime", returnTime);
    }

    const cleanAction = actionUrl.startsWith("/") ? actionUrl : `/${actionUrl}`;
    router.push(`${cleanAction}?${params.toString()}`);
  };

  return (
    <div
      data-search-widget="true"
      data-search-module="TRANSFER"
      className="w-full bg-white px-[var(--shell-pad,16px)] pt-[6px] pb-3 text-slate-900"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Top Control Strip: One-Way / Round-Trip Pill Toggle */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl text-xs font-bold gap-1 shadow-inner">
            <button
              type="button"
              onClick={() => {
                setTripType("oneway");
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.returnDate;
                  delete next.returnTime;
                  return next;
                });
              }}
              className={`px-3.5 py-1.5 rounded-lg transition-all text-xs font-extrabold ${tripType === "oneway"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
                }`}
            >
              One-way Transfer
            </button>
            <button
              type="button"
              onClick={() => {
                setTripType("roundtrip");
                // Ensure return date is at least pickup date
                if (returnDate < pickupDate) {
                  setReturnDate(addDays(pickupDate, 2));
                }
              }}
              className={`px-3.5 py-1.5 rounded-lg transition-all text-xs font-extrabold ${tripType === "roundtrip"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
                }`}
            >
              Round Trip ⇄
            </button>
          </div>

          <div className="text-[11px] text-slate-500 font-medium hidden sm:flex items-center gap-1.5">
            <span>✈️ Airport</span>
            <span>•</span>
            <span>🏨 Hotel</span>
            <span>•</span>
            <span>📍 Address</span>
          </div>
        </div>

        {/* Global Error Banner if locations identical or required error */}
        {errors.locations && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
            <span>⚠️</span>
            <span>{errors.locations}</span>
          </div>
        )}

        {/* Main Search Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          {/* 1. Pickup Location (Col span 3) */}
          <div className="md:col-span-3 min-w-0">
            <AutocompleteField
              id={`${formUid}-pickup`}
              label="Pickup Location"
              placeholder="Airport, hotel, address..."
              caption="Pickup (differ from drop)"
              value={pickup}
              allowCustom={true}
              module="TRANSFER"
              dataSource="/api/locations/suggest?module=TRANSFER"
              error={errors.pickup}
              onChangeText={(text) => {
                setPickup(text);
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.pickup;
                  delete next.locations;
                  return next;
                });
              }}
              onSelect={(item) => {
                if (item) {
                  setPickup(item.name || item.label || "");
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.pickup;
                    delete next.locations;
                    return next;
                  });
                }
              }}
            />
          </div>

          {/* Swap Button (Col span 1 / flex center) */}
          <div className="hidden md:flex md:col-span-1 justify-center items-center">
            <SwapButton onSwap={handleSwap} title="Swap pickup and drop locations" />
          </div>

          {/* 2. Drop-off Location (Col span 3) */}
          <div className="md:col-span-3 min-w-0">
            <AutocompleteField
              id={`${formUid}-dropoff`}
              label="Drop-off Location"
              placeholder="Airport, hotel, address..."
              caption="Drop-off (differ from pickup)"
              value={dropoff}
              allowCustom={true}
              module="TRANSFER"
              dataSource="/api/locations/suggest?module=TRANSFER"
              error={errors.dropoff}
              onChangeText={(text) => {
                setDropoff(text);
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.dropoff;
                  delete next.locations;
                  return next;
                });
              }}
              onSelect={(item) => {
                if (item) {
                  setDropoff(item.name || item.label || "");
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.dropoff;
                    delete next.locations;
                    return next;
                  });
                }
              }}
            />
          </div>

          {/* 3. Transfer Date (min: today) (Col span 2) */}
          <div className="md:col-span-2 min-w-0">
            <SingleDatePicker
              id={`${formUid}-date`}
              label="Transfer Date"
              value={pickupDate}
              minDate={todayStr}
              error={errors.date}
              onChange={(d) => {
                setPickupDate(d);
                if (returnDate < d) {
                  setReturnDate(addDays(d, 2));
                }
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.date;
                  delete next.time;
                  return next;
                });
              }}
            />
          </div>

          {/* 4. Pickup Time with Lead-time rule (Col span 1) */}
          <div className="md:col-span-1 min-w-0">
            <TimePicker
              id={`${formUid}-time`}
              label="Time"
              value={pickupTime}
              selectedDate={pickupDate}
              rules={{ leadMinutes: 120, openFrom: "00:00", openTo: "23:30" }}
              error={errors.time}
              onChange={(t: string) => {
                setPickupTime(t);
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.time;
                  return next;
                });
              }}
            />
          </div>

          {/* 5. Passengers 1..maxPassengers Popover (Col span 1) */}
          <div className="md:col-span-1 min-w-0">
            <FieldPopover
              open={passengerPopoverOpen}
              onOpenChange={setPassengerPopoverOpen}
              title="Passengers"
              subtitle={`1 to ${maxPassengers} passengers allowed`}
              contentClassName="w-72 p-4"
              trigger={
                <button
                  type="button"
                  id={`${formUid}-passengers`}
                  onClick={() => setPassengerPopoverOpen(true)}
                  aria-invalid={Boolean(errors.passengers)}
                  className={`group flex h-[52px] w-full items-center rounded-[10px] bg-neutral-50 border px-3 py-1.5 text-left transition-all cursor-pointer ${errors.passengers
                    ? "border-rose-400 ring-2 ring-rose-200 bg-white"
                    : passengerPopoverOpen
                      ? "border-blue-500 ring-2 ring-blue-100 bg-white"
                      : "border-neutral-200 hover:border-neutral-300"
                    }`}
                >
                  <span className="w-[18px] h-[18px] shrink-0 text-slate-400 mr-2 flex items-center justify-center text-sm">
                    👤
                  </span>
                  <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
                    <span className="truncate text-[14px] font-semibold text-neutral-900">
                      {passengers} Pax
                    </span>
                    <span className="text-[11px] text-neutral-500 leading-tight truncate">
                      {passengers === 1 ? "1 Traveler" : `${passengers} Travelers`}
                    </span>
                  </div>
                </button>
              }
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-slate-900">Passengers</div>
                    <div className="text-xs text-slate-500">
                      Total travelers (1–{maxPassengers})
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={passengers <= 1}
                      onClick={() => setPassengers((prev) => Math.max(1, prev - 1))}
                      className="w-8 h-8 rounded-full border border-slate-300 bg-white text-slate-700 font-bold hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-black text-sm text-slate-900">
                      {passengers}
                    </span>
                    <button
                      type="button"
                      disabled={passengers >= maxPassengers}
                      onClick={() => setPassengers((prev) => Math.min(maxPassengers, prev + 1))}
                      className="w-8 h-8 rounded-full border border-slate-300 bg-white text-slate-700 font-bold hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setPassengerPopoverOpen(false)}
                    className="px-4 py-1.5 rounded-lg text-xs font-bold text-white shadow-xs"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    Done
                  </button>
                </div>
              </div>
            </FieldPopover>
            {errors.passengers && (
              <span className="mt-1 text-[11px] font-semibold text-rose-500 block">
                {errors.passengers}
              </span>
            )}
          </div>

          {/* 6. Submit Button (Col span 1) */}
          <div className="md:col-span-1 min-w-0">
            <button
              type="submit"
              className="w-full h-[52px] rounded-[10px] text-white font-extrabold text-sm shadow-md hover:opacity-95 transition-all flex items-center justify-center px-4 cursor-pointer"
              style={{ backgroundColor: resolvedPrimary }}
            >
              <span>{translateText(submitLabel || "Search")}</span>
            </button>
          </div>
        </div>

        {/* Round Trip Return Row (when tripType === "roundtrip") */}
        {tripType === "roundtrip" && (
          <div className="pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
            <div className="md:col-span-4 text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <span className="p-1 rounded-md bg-blue-50 text-blue-600">⇄</span>
              <span>Return Journey Schedule</span>
              <span className="text-[11px] text-slate-400 font-normal">
                (Must be after pickup date/time)
              </span>
            </div>

            {/* Return Date */}
            <div className="md:col-span-4 min-w-0">
              <SingleDatePicker
                id={`${formUid}-returndate`}
                label="Return Date"
                value={returnDate}
                minDate={pickupDate || todayStr}
                error={errors.returnDate}
                onChange={(d) => {
                  setReturnDate(d);
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.returnDate;
                    delete next.returnTime;
                    return next;
                  });
                }}
              />
            </div>

            {/* Return Time */}
            <div className="md:col-span-4 min-w-0">
              <TimePicker
                id={`${formUid}-returntime`}
                label="Return Time"
                value={returnTime}
                selectedDate={returnDate}
                rules={{ openFrom: "00:00", openTo: "23:30", leadMinutes: 60 }}
                error={errors.returnTime}
                onChange={(t: string) => {
                  setReturnTime(t);
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.returnTime;
                    return next;
                  });
                }}
              />
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
