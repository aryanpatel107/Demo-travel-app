"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { SearchField } from "@/types/module-home.types";
import type { AutocompleteItem } from "./AutocompleteField";
import type { OccupancyValue } from "./OccupancyPopover";
import { today, addDays } from "@/lib/dates";

export interface SearchFormState {
  destination: AutocompleteItem | null;
  checkIn: string;
  checkOut: string;
  occupancy: OccupancyValue;
  nationality: string;
  stars: (string | number)[];
  types: (string | number)[];
}

export interface UseSearchFormOptions {
  fields: SearchField[];
  actionUrl?: string;
  module?: string;
}

export function useSearchForm({
  fields,
  actionUrl = "/hotels",
}: UseSearchFormOptions) {
  const router = useRouter();

  // Find rules from fields
  const datesField = fields.find((f) => f.type === "dateRange" || f.key === "dates");
  const natField = fields.find((f) => f.type === "nationality" || f.key === "nationality");
  const defaultNat = natField?.rules?.defaultNationality || "IN";

  // Compute initial dates using local-ISO functions
  const defaultStart = datesField?.defaultRule?.includes("now+7d")
    ? addDays(today(), 7)
    : addDays(today(), 1);
  const defaultEnd = addDays(defaultStart, 1);

  const [formState, setFormState] = useState<SearchFormState>({
    destination: null,
    checkIn: defaultStart,
    checkOut: defaultEnd,
    occupancy: {
      rooms: 1,
      adults: 2,
      children: 0,
      childAges: [],
    },
    nationality: defaultNat,
    stars: [],
    types: [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const setFieldValue = useCallback(
    <K extends keyof SearchFormState>(key: K, value: SearchFormState[K]) => {
      setFormState((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => {
        if (!prev[key]) return prev;
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    },
    []
  );

  const clearFieldError = useCallback((fieldKey: string) => {
    setErrors((prev) => {
      if (!prev[fieldKey]) return prev;
      const copy = { ...prev };
      delete copy[fieldKey];
      return copy;
    });
  }, []);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    for (const f of fields) {
      if (f.key === "destination" && f.required) {
        if (!formState.destination) {
          newErrors.destination = "Please select a destination from the list";
        }
      }

      if (f.key === "dates" && f.required) {
        if (!formState.checkIn) {
          newErrors.dates = "Please select check-in date";
        } else if (!formState.checkOut) {
          newErrors.dates = "Select check-out date";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!validate()) {
      return;
    }

    const params = new URLSearchParams();

    // 1. Destination
    if (formState.destination) {
      const dest = formState.destination;
      params.set("destinationId", dest.id);
      params.set("destination", dest.name || dest.city || dest.label || "");
      if (dest.type) params.set("destType", dest.type);
    }

    // 2. Dates
    if (formState.checkIn) params.set("checkIn", formState.checkIn);
    if (formState.checkOut) params.set("checkOut", formState.checkOut);

    // 3. Occupancy
    params.set("adults", String(formState.occupancy.adults));
    params.set("children", String(formState.occupancy.children));
    params.set("rooms", String(formState.occupancy.rooms));
    if (
      formState.occupancy.children > 0 &&
      formState.occupancy.childAges &&
      formState.occupancy.childAges.length > 0
    ) {
      params.set("childAges", formState.occupancy.childAges.join(","));
    }

    // 4. Nationality
    if (formState.nationality) {
      params.set("nationality", formState.nationality);
    }

    // 5. Facets: Stars & Types
    if (formState.stars.length > 0) {
      params.set("stars", formState.stars.join(","));
    }
    if (formState.types.length > 0) {
      params.set("types", formState.types.join(","));
    }

    const cleanAction = actionUrl.startsWith("/") ? actionUrl : `/${actionUrl}`;
    const qs = params.toString();
    const targetUrl = qs ? `${cleanAction}?${qs}` : cleanAction;

    router.push(targetUrl);
  };

  return {
    formState,
    setFieldValue,
    errors,
    clearFieldError,
    validate,
    submit,
  };
}
