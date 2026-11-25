/**
 * Image utilities and neutral fallback handlers
 */

function getModuleIcon(moduleName?: string): string {
  const m = (moduleName || "").toLowerCase().replace(/[^a-z]/g, "");
  if (m.includes("hotel") || m.includes("stay") || m.includes("room")) return "🏨";
  if (m.includes("tour") || m.includes("activity") || m.includes("experience")) return "🧭";
  if (m.includes("package") || m.includes("holiday") || m.includes("buildpackage")) return "🏖️";
  if (m.includes("transfer") || m.includes("cab") || m.includes("vehicle")) return "🚕";
  if (m.includes("visa")) return "📄";
  if (m.includes("restaurant") || m.includes("dining")) return "🍽️";
  if (m.includes("flight")) return "✈️";
  if (m.includes("cruise") || m.includes("houseboat")) return "🚢";
  if (m.includes("car")) return "🚗";
  return "📍";
}

/**
 * Returns a neutral inline component (gradient + category icon + label) as a data URL.
 * NEVER uses an external SVG file and never uses another entity's image.
 */
export function getNeutralDataUrl(moduleName?: string, label?: string): string {
  const icon = getModuleIcon(moduleName);
  const text = label || (moduleName ? moduleName.toUpperCase() : "TRAVEL");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="50%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#020617"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#bg)"/>
    <text x="50%" y="45%" font-size="64" text-anchor="middle" dominant-baseline="middle">${icon}</text>
    <text x="50%" y="62%" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="700" fill="#94a3b8" text-anchor="middle" dominant-baseline="middle" letter-spacing="1.5">${text}</text>
  </svg>`.replace(/\s+/g, " ");

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getModulePlaceholder(moduleName?: string): string {
  return getNeutralDataUrl(moduleName);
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
 * Renders neutral component (gradient + category icon + label)
 */
export function handleImageError(
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  moduleName?: string
) {
  const target = e.currentTarget;
  const fallback = getNeutralDataUrl(moduleName, target.alt || undefined);
  if (target.src !== fallback) {
    target.onerror = null; // Prevent loop
    target.src = fallback;
  }
}
