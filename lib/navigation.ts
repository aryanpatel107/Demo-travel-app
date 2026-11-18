/**
 * Shared navigation helpers for multi-module travel platform.
 * Single source of truth for module routing, detail links, and back navigation.
 */

export const VALID_MODULES = [
  "HOTEL",
  "TOUR",
  "PACKAGE",
  "FLIGHT",
  "TRANSFER",
  "VISA",
  "RESTAURANT",
  "BUILDPACKAGE",
  "CRUISE",
  "CARRENTAL",
  "FLIGHTHOTEL",
] as const;

export type ModuleKey = typeof VALID_MODULES[number];

/**
 * Normalizes any module alias or case to the canonical ModuleKey.
 * Returns null if absent or invalid.
 */
export function normalizeModuleKey(raw?: string | null): ModuleKey | null {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase();
  // Check compound / more specific keys first
  if (upper.includes("BUILDPACKAGE") || upper.includes("BUILD")) return "BUILDPACKAGE";
  if (upper.includes("FLIGHTHOTEL")) return "FLIGHTHOTEL";
  if (upper.includes("CARRENTAL") || upper.includes("CAR")) return "CARRENTAL";
  if (upper.includes("PACKAGE") || upper.includes("HOLIDAY")) return "PACKAGE";
  if (upper.includes("TOUR") || upper.includes("ATTRACTION")) return "TOUR";
  if (upper.includes("TRANSFER")) return "TRANSFER";
  if (upper.includes("VISA")) return "VISA";
  if (upper.includes("RESTAURANT") || upper.includes("DINING")) return "RESTAURANT";
  if (upper.includes("CRUISE")) return "CRUISE";
  if (upper.includes("FLIGHT")) return "FLIGHT";
  if (upper.includes("HOTEL") || upper.includes("STAY")) return "HOTEL";
  return null;
}

/**
 * Maps a canonical module key to its human-readable display name.
 */
export function getModuleDisplayName(module: string): string {
  const mod = normalizeModuleKey(module) || "HOTEL";
  switch (mod) {
    case "TOUR":
      return "Attractions & Tours";
    case "PACKAGE":
      return "Holiday Packages";
    case "FLIGHT":
      return "Flights";
    case "TRANSFER":
      return "Transfers & Airport Cabs";
    case "VISA":
      return "Tourist Visas";
    case "RESTAURANT":
      return "Restaurants & Dining";
    case "CRUISE":
      return "Cruises";
    case "CARRENTAL":
      return "Car Rental";
    case "BUILDPACKAGE":
      return "Build Package";
    case "FLIGHTHOTEL":
      return "Flight + Hotel";
    case "HOTEL":
    default:
      return "Hotels & Stays";
  }
}

/**
 * Build uniform detail page URL across all modules.
 * Carries the module explicitly in both path and query string.
 * Example: buildDetailHref("TOUR", "tour-dubai-desert-safari")
 *       => "/tours/tour-dubai-desert-safari?module=TOUR"
 */
export function buildDetailHref(module: string, id: string): string {
  const mod = normalizeModuleKey(module) || "HOTEL";
  let basePath = "/hotels";
  switch (mod) {
    case "TOUR":
      basePath = "/tours";
      break;
    case "PACKAGE":
      basePath = "/packages";
      break;
    case "TRANSFER":
      basePath = "/transfers";
      break;
    case "VISA":
      basePath = "/visas";
      break;
    case "RESTAURANT":
      basePath = "/restaurants";
      break;
    case "CRUISE":
      basePath = "/cruises";
      break;
    case "CARRENTAL":
      basePath = "/car-rental";
      break;
    case "BUILDPACKAGE":
      basePath = "/build-package";
      break;
    case "FLIGHT":
      basePath = "/flights";
      break;
    case "HOTEL":
    default:
      basePath = "/hotels";
      break;
  }
  return `${basePath}/${encodeURIComponent(id)}?module=${mod}`;
}

/**
 * Navigates back from a detail page.
 * Uses router.back() when history entries exist; otherwise falls back
 * directly to the source module on the home page: `/?module=${module}`.
 */
export function handleDetailBack(router: { back: () => void; push: (url: string) => void }, module: string) {
  if (typeof window !== "undefined") {
    // Save scroll state clean up if needed
    if (window.history.length > 1) {
      router.back();
      return;
    }
  }
  const mod = normalizeModuleKey(module) || "HOTEL";
  router.push(`/?module=${mod}`);
}

/**
 * Persists the vertical scroll offset for a module list in sessionStorage.
 */
export function saveModuleScroll(module: string) {
  if (typeof window === "undefined") return;
  const mod = normalizeModuleKey(module) || "HOTEL";
  try {
    sessionStorage.setItem(`scroll_${mod}`, String(window.scrollY));
  } catch {
    // sessionStorage may be disabled/restricted
  }
}

/**
 * Restores the vertical scroll offset for a module list from sessionStorage.
 */
export function restoreModuleScroll(module: string) {
  if (typeof window === "undefined") return;
  const mod = normalizeModuleKey(module) || "HOTEL";
  try {
    const saved = sessionStorage.getItem(`scroll_${mod}`);
    if (saved) {
      const y = parseInt(saved, 10);
      if (!isNaN(y) && y > 0) {
        window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
      }
    }
  } catch {
    // ignore
  }
}
