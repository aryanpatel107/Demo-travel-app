/**
 * Image utilities and fallback handlers
 */

export function getModulePlaceholder(moduleName?: string): string {
  if (!moduleName) return "/placeholders/default.svg";
  const m = moduleName.toLowerCase().replace(/[^a-z]/g, "");
  if (m.includes("hotel")) return "/placeholders/hotel.svg";
  if (m.includes("tour") || m.includes("activity") || m.includes("experience")) return "/placeholders/tour.svg";
  if (m.includes("package") || m.includes("holiday") || m.includes("buildpackage")) return "/placeholders/package.svg";
  if (m.includes("transfer") || m.includes("cab")) return "/placeholders/transfer.svg";
  if (m.includes("visa")) return "/placeholders/visa.svg";
  if (m.includes("restaurant") || m.includes("dining")) return "/placeholders/restaurant.svg";
  if (m.includes("flight")) return "/placeholders/flight.svg";
  if (m.includes("cruise") || m.includes("houseboat")) return "/placeholders/cruise.svg";
  if (m.includes("car")) return "/placeholders/car-rental.svg";
  return "/placeholders/default.svg";
}

/**
 * Formats a rating value consistently to 1 decimal place (e.g. 4.9)
 */
export function formatRating(val: any): string {
  const n = Number(val);
  return isNaN(n) || n <= 0 ? "4.8" : n.toFixed(1);
}

/**
 * Formats date range as "14 Nov - 19 Nov"
 */
export function formatDateRange(startDate?: string | Date, endDate?: string | Date): string {
  if (!startDate) return "";
  const d1 = new Date(startDate);
  if (isNaN(d1.getTime())) return String(startDate);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const d1Str = `${d1.getDate()} ${months[d1.getMonth()]}`;
  if (!endDate) return d1Str;
  const d2 = new Date(endDate);
  if (isNaN(d2.getTime())) return d1Str;
  const d2Str = `${d2.getDate()} ${months[d2.getMonth()]}`;
  return `${d1Str} - ${d2Str}`;
}

/**
 * Attaches standard onError fallback logic to standard <img> tags
 */
export function handleImageError(
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  moduleName?: string
) {
  const target = e.currentTarget;
  const fallback = getModulePlaceholder(moduleName);
  if (target.src !== fallback && !target.src.endsWith(fallback)) {
    target.onerror = null; // Prevent loop
    target.src = fallback;
  }
}

