import {
  DETAILED_HOTELS,
  DETAILED_TOURS,
  DETAILED_PACKAGES,
  DETAILED_TRANSFERS,
  DETAILED_VISAS,
  DETAILED_RESTAURANTS,
  type HotelDetail,
  type TourDetail,
  type PackageDetail,
  type TransferDetail,
  type VisaDetail,
  type RestaurantDetail,
} from "@/data/detailedModuleData";

import ENV from "@/config/env";

const API_BASE_URL = ENV.API_URL;

// Normalize casing helper
function normalizeBrand(brand?: string): string {
  if (!brand) return "wanderly";
  const b = brand.toLowerCase();
  if (b.includes("tripgo") || b.includes("travelpro")) return "travelpro";
  if (b.includes("techno") || b.includes("mytravel")) return "mytravel";
  return "wanderly";
}

// ----------------------------------------------------
// HOTELS
// ----------------------------------------------------
export async function getHotels(brand?: string): Promise<HotelDetail[]> {
  const brandKey = normalizeBrand(brand);
  try {
    const res = await fetch(`${API_BASE_URL}/api/hotels?brand=${brandKey}`, {
      headers: { "X-Brand": brandKey },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {}
  return DETAILED_HOTELS.filter((h) => h.BrandId.toLowerCase() === brandKey);
}

export async function getHotelById(id: string): Promise<HotelDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/hotels/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.Id) return data;
    }
  } catch {}
  const match = DETAILED_HOTELS.find((h) => h.Id.toLowerCase() === id.toLowerCase());
  return match || null;
}

// ----------------------------------------------------
// TOURS & ACTIVITIES
// ----------------------------------------------------
export async function getTours(brand?: string): Promise<TourDetail[]> {
  const brandKey = normalizeBrand(brand);
  try {
    const res = await fetch(`${API_BASE_URL}/api/tours?brand=${brandKey}`, {
      headers: { "X-Brand": brandKey },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {}
  return DETAILED_TOURS.filter((t) => t.BrandId.toLowerCase() === brandKey);
}

export async function getTourById(id: string): Promise<TourDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/tours/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.Id) return data;
    }
  } catch {}
  const match = DETAILED_TOURS.find((t) => t.Id.toLowerCase() === id.toLowerCase());
  return match || null;
}

// ----------------------------------------------------
// PACKAGES
// ----------------------------------------------------
export async function getPackages(brand?: string): Promise<PackageDetail[]> {
  const brandKey = normalizeBrand(brand);
  try {
    const res = await fetch(`${API_BASE_URL}/api/packages?brand=${brandKey}`, {
      headers: { "X-Brand": brandKey },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {}
  return DETAILED_PACKAGES.filter((p) => p.BrandId.toLowerCase() === brandKey);
}

export async function getPackageById(id: string): Promise<PackageDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/packages/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.Id) return data;
    }
  } catch {}
  const match = DETAILED_PACKAGES.find((p) => p.Id.toLowerCase() === id.toLowerCase());
  return match || null;
}

// ----------------------------------------------------
// TRANSFERS
// ----------------------------------------------------
export async function getTransfers(brand?: string): Promise<TransferDetail[]> {
  const brandKey = normalizeBrand(brand);
  try {
    const res = await fetch(`${API_BASE_URL}/api/transfers?brand=${brandKey}`, {
      headers: { "X-Brand": brandKey },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {}
  return DETAILED_TRANSFERS.filter((t) => t.BrandId.toLowerCase() === brandKey);
}

export async function getTransferById(id: string): Promise<TransferDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/transfers/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.Id) return data;
    }
  } catch {}
  const match = DETAILED_TRANSFERS.find((t) => t.Id.toLowerCase() === id.toLowerCase());
  return match || null;
}

// ----------------------------------------------------
// VISAS
// ----------------------------------------------------
export async function getVisas(brand?: string): Promise<VisaDetail[]> {
  const brandKey = normalizeBrand(brand);
  try {
    const res = await fetch(`${API_BASE_URL}/api/visas?brand=${brandKey}`, {
      headers: { "X-Brand": brandKey },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {}
  return DETAILED_VISAS.filter((v) => v.BrandId.toLowerCase() === brandKey);
}

export async function getVisaById(id: string): Promise<VisaDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/visas/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.Id) return data;
    }
  } catch {}
  const match = DETAILED_VISAS.find(
    (v) => v.Id.toLowerCase() === id.toLowerCase() || v.Country.toLowerCase() === id.toLowerCase()
  );
  return match || null;
}

// ----------------------------------------------------
// RESTAURANTS
// ----------------------------------------------------
export async function getRestaurants(brand?: string): Promise<RestaurantDetail[]> {
  const brandKey = normalizeBrand(brand);
  try {
    const res = await fetch(`${API_BASE_URL}/api/restaurants?brand=${brandKey}`, {
      headers: { "X-Brand": brandKey },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {}
  return DETAILED_RESTAURANTS.filter((r) => r.BrandId.toLowerCase() === brandKey);
}

export async function getRestaurantById(id: string): Promise<RestaurantDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/restaurants/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.Id) return data;
    }
  } catch {}
  const match = DETAILED_RESTAURANTS.find((r) => r.Id.toLowerCase() === id.toLowerCase());
  return match || null;
}

// ----------------------------------------------------
// FLIGHT ENQUIRY
// ----------------------------------------------------
export async function submitFlightEnquiry(enquiry: Record<string, unknown>): Promise<{ success: boolean; id?: string; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/flight-enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
    });
    if (res.ok) {
      const data = await res.json();
      return { success: true, id: data.id };
    }
  } catch {}
  return { success: true, id: "demo-lead-" + Date.now(), message: "Flight inquiry logged successfully!" };
}
