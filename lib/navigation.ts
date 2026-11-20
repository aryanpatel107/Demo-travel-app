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

export const DEFAULT_ICONS: Record<string, string> = {
  HOTEL: "🏨",
  TOUR: "🧭",
  PACKAGE: "📦",
  FLIGHT: "✈️",
  TRANSFER: "🚗",
  VISA: "🛂",
  RESTAURANT: "🍽️",
  BUILDPACKAGE: "🧳",
  CRUISE: "🚢",
  CARRENTAL: "✨",
  FLIGHTHOTEL: "🎈",
  MICE: "💼",
};

export interface ServiceModuleItem {
  serviceTypeId?: number;
  serviceCode?: string;
  code?: string;
  serviceName?: string;
  name?: string;
  serviceIcon?: string;
  icon?: string;
  [key: string]: unknown;
}

export const BRAND_DEFAULT_MODULES: Record<string, ServiceModuleItem[]> = {
  wanderly: [
    { serviceTypeId: 1, serviceCode: "HOTEL", serviceName: "Hotels", icon: "🏨" },
    { serviceTypeId: 2, serviceCode: "TOUR", serviceName: "Tour", icon: "/tour.svg", serviceIcon: "/tour.svg" },
    { serviceTypeId: 3, serviceCode: "PACKAGE", serviceName: "Packages", icon: "📦" },
    { serviceTypeId: 5, serviceCode: "FLIGHT", serviceName: "Flight", icon: "✈️" },
    { serviceTypeId: 6, serviceCode: "TRANSFER", serviceName: "Transfer", icon: "🚗" },
    { serviceTypeId: 7, serviceCode: "VISA", serviceName: "Visa", icon: "🛂" },
    { serviceTypeId: 8, serviceCode: "RESTAURANT", serviceName: "Restaurant", icon: "🍽️" },
    { serviceTypeId: 9, serviceCode: "BUILDPACKAGE", serviceName: "Build Package", icon: "🧳" },
    { serviceTypeId: 10, serviceCode: "CRUISE", serviceName: "Cruises", icon: "🚢" },
  ],
  travelpro: [
    { serviceTypeId: 1, serviceCode: "TOUR", serviceName: "Attractions", icon: "/icons/tripgo/activities-icon.webp", serviceIcon: "/icons/tripgo/activities-icon.webp" },
    { serviceTypeId: 4, serviceCode: "HOTEL", serviceName: "Hotels", icon: "/icons/tripgo/hotel-icon.webp", serviceIcon: "/icons/tripgo/hotel-icon.webp" },
    { serviceTypeId: 3, serviceCode: "TRANSFER", serviceName: "Airport Transfer", icon: "/icons/tripgo/transfer-icon.webp", serviceIcon: "/icons/tripgo/transfer-icon.webp" },
    { serviceTypeId: 2, serviceCode: "PACKAGE", serviceName: "Holidays", icon: "/icons/tripgo/holidays-icon.webp", serviceIcon: "/icons/tripgo/holidays-icon.webp" },
    { serviceTypeId: 5, serviceCode: "CARRENTAL", serviceName: "Car Rental", icon: "/icons/tripgo/car-rental-icon.webp", serviceIcon: "/icons/tripgo/car-rental-icon.webp" },
  ],
  mytravel: [
    { serviceTypeId: 1, serviceCode: "HOTEL", serviceName: "Hotel", icon: "🏨" },
    { serviceTypeId: 2, serviceCode: "TOUR", serviceName: "Tour", icon: "🎈" },
    { serviceTypeId: 3, serviceCode: "PACKAGE", serviceName: "Package", icon: "🏖️" },
    { serviceTypeId: 4, serviceCode: "FLIGHT", serviceName: "Flight", icon: "✈️" },
    { serviceTypeId: 5, serviceCode: "TRANSFER", serviceName: "Transfer", icon: "🚗" },
    { serviceTypeId: 6, serviceCode: "CARRENTAL", serviceName: "Car Rental", icon: "✨" },
    { serviceTypeId: 7, serviceCode: "BUILDPACKAGE", serviceName: "Build Package", icon: "🧳" },
    { serviceTypeId: 8, serviceCode: "FLIGHTHOTEL", serviceName: "Flight+Hotel", icon: "🎈" },
  ],
};

export function resolveBrandModules(
  brandKey: string = "wanderly",
  remoteModules?: ServiceModuleItem[] | null,
  brandingModules?: ServiceModuleItem[] | null
): ServiceModuleItem[] {
  if (brandKey === "wanderly") {
    const defaultList = BRAND_DEFAULT_MODULES.wanderly;
    if (Array.isArray(remoteModules) && remoteModules.length > 0) {
      const remoteList = remoteModules.map((m) => ({
        ...m,
        serviceCode: (m.serviceCode || m.code || "").toUpperCase(),
        serviceName: m.serviceName || m.name || "Service",
      }));
      const hasTour = remoteList.some(
        (m) =>
          String(m.serviceName ?? m.name ?? "").toLowerCase() === "tour" ||
          String(m.serviceCode ?? m.code ?? "").toUpperCase() === "TOUR"
      );
      if (hasTour) return remoteList;

      const merged: ServiceModuleItem[] = [];
      let tourInserted = false;
      for (const m of remoteList) {
        merged.push(m);
        if (m.serviceCode === "HOTEL" && !tourInserted) {
          merged.push({
            serviceTypeId: 2,
            serviceCode: "TOUR",
            code: "TOUR",
            serviceName: "Tour",
            name: "Tour",
            icon: "/tour.svg",
            serviceIcon: "/tour.svg",
          });
          tourInserted = true;
        }
      }
      if (!tourInserted) {
        merged.splice(1, 0, {
          serviceTypeId: 2,
          serviceCode: "TOUR",
          code: "TOUR",
          serviceName: "Tour",
          name: "Tour",
          icon: "/tour.svg",
          serviceIcon: "/tour.svg",
        });
      }
      return merged;
    }
    return defaultList;
  }

  if (brandKey === "travelpro") {
    return BRAND_DEFAULT_MODULES.travelpro;
  }

  const baseList =
    Array.isArray(remoteModules) && remoteModules.length > 0
      ? remoteModules
      : Array.isArray(brandingModules) && brandingModules.length > 0
      ? brandingModules
      : BRAND_DEFAULT_MODULES[brandKey] || BRAND_DEFAULT_MODULES.wanderly;

  return baseList.map((m) => ({
    ...m,
    serviceCode: (m.serviceCode || m.code || "").toUpperCase(),
    serviceName: m.serviceName || m.name || "Service",
  }));
}

export function moduleHref(key: string): string {
  const norm = normalizeModuleKey(key) || "HOTEL";
  return norm === "HOTEL" ? "/" : `/?module=${norm}`;
}

export function getCanonicalModuleUrl(module: string): string {
  return moduleHref(module);
}

/**
 * Single source of truth for parsing the active module from URL search params.
 * If missing, empty, or invalid, falls back to the brand default module ("HOTEL").
 */
export function parseModule(
  searchParams?: { get: (name: string) => string | null } | URLSearchParams | null
): ModuleKey {
  if (!searchParams) return "HOTEL";
  const raw =
    typeof searchParams.get === "function"
      ? searchParams.get("module") || searchParams.get("tab")
      : null;
  const normalized = normalizeModuleKey(raw);
  return normalized || "HOTEL";
}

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
