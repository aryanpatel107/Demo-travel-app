/**
 * Local Date ISO Utilities (YYYY-MM-DD)
 * Never use toISOString() for calendar dates to avoid UTC day shifts.
 */

export function toLocalISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalISO(str: string): Date {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function today(): string {
  return toLocalISO(new Date());
}

export function addDays(iso: string, n: number): string {
  const d = parseLocalISO(iso);
  d.setDate(d.getDate() + n);
  return toLocalISO(d);
}

export function nightsBetween(startIso: string, endIso: string): number {
  if (!startIso || !endIso) return 0;
  const d1 = parseLocalISO(startIso);
  const d2 = parseLocalISO(endIso);
  const diffMs = d2.getTime() - d1.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

const fullDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatSingleDate(iso: string, includeYear = false): string {
  if (!iso) return "";
  const d = parseLocalISO(iso);
  return includeYear ? fullDateFormatter.format(d) : shortDateFormatter.format(d);
}

export function formatIntlDateRange(startIso?: string | null, endIso?: string | null): {
  valueText: string;
  captionText: string;
  fullTooltip: string;
} {
  if (!startIso) {
    return {
      valueText: "Select Dates",
      captionText: "Check-in – Check-out",
      fullTooltip: "Select check-in and check-out dates",
    };
  }
  const d1 = parseLocalISO(startIso);
  const startStr = shortDateFormatter.format(d1);
  if (!endIso) {
    return {
      valueText: `${startStr} – Check-out`,
      captionText: "Select check-out date",
      fullTooltip: `${startStr} – Select check-out date`,
    };
  }
  const d2 = parseLocalISO(endIso);
  const endStr = shortDateFormatter.format(d2);
  const nights = nightsBetween(startIso, endIso);
  const nightsStr = nights === 1 ? "1 night" : `${nights} nights`;
  return {
    valueText: `${startStr} – ${endStr}`,
    captionText: nightsStr,
    fullTooltip: `${startStr} – ${endStr} (${nightsStr})`,
  };
}

export function formatRangeLabel(startIso?: string | null, endIso?: string | null): string {
  if (!startIso) return "Select dates";
  const startLabel = formatSingleDate(startIso);
  if (!endIso) return `${startLabel} – Check-out`;
  const endLabel = formatSingleDate(endIso);
  const nights = nightsBetween(startIso, endIso);
  const nightsStr = nights === 1 ? "1 night" : `${nights} nights`;
  return `${startLabel} – ${endLabel} · ${nightsStr}`;
}
