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

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5019";

// Normalize casing helper
function normalizeBrand(brand?: string): string {
  if (!brand) return "wanderly";
  const b = brand.toLowerCase();
  if (b.includes("tripgo") || b.includes("travelpro")) return "travelpro";
  if (b.includes("techno") || b.includes("mytravel")) return "mytravel";
  return "wanderly";
}

// ====================================================
// ROBUST NORMALIZERS (PascalCase & camelCase support)
// ====================================================
function normalizeHotel(h: any): HotelDetail {
  if (!h) return h;
  const images = h.Images || h.images || [];
  const rooms = (h.Rooms || h.rooms || []).map((r: any) => ({
    Name: r.Name || r.name || "Deluxe Room",
    Price: r.Price ?? r.price ?? 0,
    Capacity: r.Capacity || r.capacity || "2 Guests",
    BedType: r.BedType || r.bedType || "King Bed",
    name: r.Name || r.name || "Deluxe Room",
    price: r.Price ?? r.price ?? 0,
    capacity: r.Capacity || r.capacity || "2 Guests",
    bedType: r.BedType || r.bedType || "King Bed",
  }));
  const reviews = h.Reviews || h.reviews || [];
  return {
    ...h,
    Id: h.Id || h.id,
    id: h.Id || h.id,
    BrandId: h.BrandId || h.brandId || "wanderly",
    brandId: h.BrandId || h.brandId || "wanderly",
    Name: h.Name || h.name || "",
    name: h.Name || h.name || "",
    City: h.City || h.city || "",
    city: h.City || h.city || "",
    Images: images,
    images: images,
    Rooms: rooms,
    rooms: rooms,
    Reviews: reviews,
    reviews: reviews,
  };
}

function normalizeTour(t: any): TourDetail {
  if (!t) return t;
  const images = t.Images || t.images || [];
  const reviews = t.Reviews || t.reviews || [];
  return {
    ...t,
    Id: t.Id || t.id,
    id: t.Id || t.id,
    BrandId: t.BrandId || t.brandId || "wanderly",
    brandId: t.BrandId || t.brandId || "wanderly",
    Title: t.Title || t.title || "",
    title: t.Title || t.title || "",
    City: t.City || t.city || "",
    city: t.City || t.city || "",
    Images: images,
    images: images,
    Price: t.Price ?? t.price ?? 0,
    price: t.Price ?? t.price ?? 0,
    Reviews: reviews,
    reviews: reviews,
  };
}

function normalizePackage(p: any): PackageDetail {
  if (!p) return p;
  const images = p.Images || p.images || [];
  const reviews = p.Reviews || p.reviews || [];
  const itinerary = p.Itinerary || p.itinerary || [];
  return {
    ...p,
    Id: p.Id || p.id,
    id: p.Id || p.id,
    BrandId: p.BrandId || p.brandId || "wanderly",
    brandId: p.BrandId || p.brandId || "wanderly",
    Title: p.Title || p.title || "",
    title: p.Title || p.title || "",
    Images: images,
    images: images,
    Price: p.Price ?? p.price ?? 0,
    price: p.Price ?? p.price ?? 0,
    Itinerary: itinerary,
    itinerary: itinerary,
    Reviews: reviews,
    reviews: reviews,
  };
}

function normalizeTransfer(t: any): TransferDetail {
  if (!t) return t;
  const images = t.Images || t.images || [];
  const vehicles = (t.VehicleTypes || t.vehicleTypes || []).map((v: any) => ({
    Type: v.Type || v.type || "Standard Vehicle",
    Capacity: v.Capacity || v.capacity || "4 Passengers",
    Luggage: v.Luggage || v.luggage || "2 Bags",
    Price: v.Price ?? v.price ?? 0,
    type: v.Type || v.type || "Standard Vehicle",
    capacity: v.Capacity || v.capacity || "4 Passengers",
    luggage: v.Luggage || v.luggage || "2 Bags",
    price: v.Price ?? v.price ?? 0,
  }));
  const reviews = t.Reviews || t.reviews || [];
  return {
    ...t,
    Id: t.Id || t.id,
    id: t.Id || t.id,
    BrandId: t.BrandId || t.brandId || "wanderly",
    brandId: t.BrandId || t.brandId || "wanderly",
    Title: t.Title || t.title || "",
    title: t.Title || t.title || "",
    City: t.City || t.city || "",
    city: t.City || t.city || "",
    Images: images,
    images: images,
    VehicleTypes: vehicles,
    vehicleTypes: vehicles,
    Reviews: reviews,
    reviews: reviews,
  };
}

function normalizeVisa(v: any): VisaDetail {
  if (!v) return v;
  const images = v.Images || v.images || [];
  return {
    ...v,
    Id: v.Id || v.id,
    id: v.Id || v.id,
    BrandId: v.BrandId || v.brandId || "wanderly",
    brandId: v.BrandId || v.brandId || "wanderly",
    Title: v.Title || v.title || "",
    title: v.Title || v.title || "",
    Country: v.Country || v.country || "",
    country: v.Country || v.country || "",
    Price: v.Price ?? v.price ?? 0,
    price: v.Price ?? v.price ?? 0,
    Images: images,
    images: images,
    DocumentsRequired: v.DocumentsRequired || v.documentsRequired || [],
    documentsRequired: v.DocumentsRequired || v.documentsRequired || [],
  };
}

function normalizeRestaurant(r: any): RestaurantDetail {
  if (!r) return r;
  const images = r.Images || r.images || [];
  const reviews = r.Reviews || r.reviews || [];
  return {
    ...r,
    Id: r.Id || r.id,
    id: r.Id || r.id,
    BrandId: r.BrandId || r.brandId || "wanderly",
    brandId: r.BrandId || r.brandId || "wanderly",
    Name: r.Name || r.name || "",
    name: r.Name || r.name || "",
    City: r.City || r.city || "",
    city: r.City || r.city || "",
    Images: images,
    images: images,
    Reviews: reviews,
    reviews: reviews,
  };
}


export function getHotelsSync(brand?: string): HotelDetail[] {
  const brandKey = normalizeBrand(brand);
  return DETAILED_HOTELS.filter((h) => h.BrandId.toLowerCase() === brandKey).map(normalizeHotel);
}

export function getToursSync(brand?: string): TourDetail[] {
  const brandKey = normalizeBrand(brand);
  return DETAILED_TOURS.filter((t) => t.BrandId.toLowerCase() === brandKey).map(normalizeTour);
}

export function getPackagesSync(brand?: string): PackageDetail[] {
  const brandKey = normalizeBrand(brand);
  return DETAILED_PACKAGES.filter((p) => p.BrandId.toLowerCase() === brandKey).map(normalizePackage);
}

export function getTransfersSync(brand?: string): TransferDetail[] {
  const brandKey = normalizeBrand(brand);
  return DETAILED_TRANSFERS.filter((tr) => tr.BrandId.toLowerCase() === brandKey).map(normalizeTransfer);
}

export function getVisasSync(brand?: string): VisaDetail[] {
  const brandKey = normalizeBrand(brand);
  return DETAILED_VISAS.filter((v) => v.BrandId.toLowerCase() === brandKey).map(normalizeVisa);
}

export function getRestaurantsSync(brand?: string): RestaurantDetail[] {
  const brandKey = normalizeBrand(brand);
  return DETAILED_RESTAURANTS.filter((r) => r.BrandId.toLowerCase() === brandKey).map(normalizeRestaurant);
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
      if (Array.isArray(data) && data.length > 0) return data.map(normalizeHotel);
    }
  } catch {}
  return DETAILED_HOTELS.filter((h) => h.BrandId.toLowerCase() === brandKey);
}

export async function getHotelById(id: string): Promise<HotelDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/hotels/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeHotel(data);
    }
  } catch {}
  const match = DETAILED_HOTELS.find((h) => h.Id.toLowerCase() === id.toLowerCase());
  return match || DETAILED_HOTELS.find((h) => id.toLowerCase().includes(h.City.toLowerCase())) || DETAILED_HOTELS[0] || null;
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
      if (Array.isArray(data) && data.length > 0) return data.map(normalizeTour);
    }
  } catch {}
  return DETAILED_TOURS.filter((t) => t.BrandId.toLowerCase() === brandKey);
}

export async function getTourById(id: string): Promise<TourDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/tours/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeTour(data);
    }
  } catch {}
  const match = DETAILED_TOURS.find((t) => t.Id.toLowerCase() === id.toLowerCase());
  return match || DETAILED_TOURS.find((t) => id.toLowerCase().includes(t.City.toLowerCase())) || DETAILED_TOURS[0] || null;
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
      if (Array.isArray(data) && data.length > 0) return data.map(normalizePackage);
    }
  } catch {}
  return DETAILED_PACKAGES.filter((p) => p.BrandId.toLowerCase() === brandKey);
}

export async function getPackageById(id: string): Promise<PackageDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/packages/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizePackage(data);
    }
  } catch {}
  const match = DETAILED_PACKAGES.find((p) => p.Id.toLowerCase() === id.toLowerCase());
  return match || DETAILED_PACKAGES.find((p) => id.toLowerCase().includes(p.Destinations[0].toLowerCase())) || DETAILED_PACKAGES[0] || null;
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
      if (Array.isArray(data) && data.length > 0) return data.map(normalizeTransfer);
    }
  } catch {}
  return DETAILED_TRANSFERS.filter((t) => t.BrandId.toLowerCase() === brandKey);
}

export async function getTransferById(id: string): Promise<TransferDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/transfers/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeTransfer(data);
    }
  } catch {}
  const match = DETAILED_TRANSFERS.find((t) => t.Id.toLowerCase() === id.toLowerCase());
  return match || DETAILED_TRANSFERS.find((t) => id.toLowerCase().includes(t.City.toLowerCase())) || DETAILED_TRANSFERS[0] || null;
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
      if (Array.isArray(data) && data.length > 0) return data.map(normalizeVisa);
    }
  } catch {}
  return DETAILED_VISAS.filter((v) => v.BrandId.toLowerCase() === brandKey);
}

export async function getVisaById(id: string): Promise<VisaDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/visas/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeVisa(data);
    }
  } catch {}
  const match = DETAILED_VISAS.find(
    (v) => v.Id.toLowerCase() === id.toLowerCase() || v.Country.toLowerCase() === id.toLowerCase()
  );
  return match || DETAILED_VISAS[0] || null;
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
      if (Array.isArray(data) && data.length > 0) return data.map(normalizeRestaurant);
    }
  } catch {}
  return DETAILED_RESTAURANTS.filter((r) => r.BrandId.toLowerCase() === brandKey);
}

export async function getRestaurantById(id: string): Promise<RestaurantDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/restaurants/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeRestaurant(data);
    }
  } catch {}
  const match = DETAILED_RESTAURANTS.find((r) => r.Id.toLowerCase() === id.toLowerCase());
  return match || DETAILED_RESTAURANTS.find((r) => id.toLowerCase().includes(r.City.toLowerCase())) || DETAILED_RESTAURANTS[0] || null;
}

// ----------------------------------------------------
// ----------------------------------------------------
// FLIGHT ENQUIRY & LEADS INBOX
// ----------------------------------------------------
export interface FlightEnquiryLead {
  id: string;
  BrandId: string;
  PassengerName: string;
  Email: string;
  Phone: string;
  Origin: string;
  Destination: string;
  DepartureDate: string;
  ReturnDate?: string;
  Travelers: string;
  CabinClass: string;
  Notes?: string;
  Status: "New" | "Contacted" | "Quoted" | "Booked";
  CreatedAt: string;
}

const DEFAULT_FLIGHT_LEADS: FlightEnquiryLead[] = [
  {
    id: "GT-AIR-841920",
    BrandId: "wanderly",
    PassengerName: "Bhavin Patel",
    Email: "bhavin.patel@gmail.com",
    Phone: "+91 98251 44210",
    Origin: "Ahmedabad (AMD)",
    Destination: "Dubai (DXB)",
    DepartureDate: "2026-11-15",
    ReturnDate: "2026-11-20",
    Travelers: "2 Adults, 1 Child",
    CabinClass: "Economy",
    Notes: "Jain pure vegetarian meal required on both sectors.",
    Status: "New",
    CreatedAt: "2026-10-29T10:30:00Z",
  },
  {
    id: "GT-AIR-712890",
    BrandId: "wanderly",
    PassengerName: "Jignesh Shah",
    Email: "jignesh.shah@yahoo.com",
    Phone: "+91 98980 12345",
    Origin: "Mumbai (BOM)",
    Destination: "Maldives (MLE)",
    DepartureDate: "2026-12-05",
    ReturnDate: "2026-12-10",
    Travelers: "2 Adults (Honeymoon)",
    CabinClass: "Economy",
    Notes: "Window seats preferred, honeymoon arrangement.",
    Status: "Quoted",
    CreatedAt: "2026-10-28T14:15:00Z",
  },
  {
    id: "TGA-AIR-391024",
    BrandId: "travelpro",
    PassengerName: "Marcus Vance",
    Email: "marcus.vance@techcorp.sg",
    Phone: "+65 9123 4567",
    Origin: "Singapore (SIN)",
    Destination: "Bali (DPS)",
    DepartureDate: "2026-11-18",
    ReturnDate: "2026-11-24",
    Travelers: "1 Adult",
    CabinClass: "Business",
    Notes: "Boutique resort transfer coordination needed.",
    Status: "Contacted",
    CreatedAt: "2026-10-29T08:00:00Z",
  },
];

export async function submitFlightEnquiry(enquiry: Record<string, unknown>): Promise<{ success: boolean; id?: string; message?: string }> {
  const newLead: FlightEnquiryLead = {
    id: (enquiry.id as string) || "GT-AIR-" + Math.floor(100000 + Math.random() * 900000),
    BrandId: (enquiry.BrandId as string) || "wanderly",
    PassengerName: (enquiry.PassengerName as string) || "Guest Passenger",
    Email: (enquiry.Email as string) || "",
    Phone: (enquiry.Phone as string) || "",
    Origin: (enquiry.Origin as string) || "",
    Destination: (enquiry.Destination as string) || "",
    DepartureDate: (enquiry.DepartureDate as string) || "",
    ReturnDate: enquiry.ReturnDate as string | undefined,
    Travelers: (enquiry.Travelers as string) || "1 Traveler",
    CabinClass: (enquiry.CabinClass as string) || "Economy",
    Notes: enquiry.Notes as string | undefined,
    Status: "New",
    CreatedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("travel_flight_leads");
      const currentList: FlightEnquiryLead[] = stored ? JSON.parse(stored) : DEFAULT_FLIGHT_LEADS;
      localStorage.setItem("travel_flight_leads", JSON.stringify([newLead, ...currentList]));
    } catch {}
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/flight-enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
    });
    if (res.ok) {
      const data = await res.json();
      return { success: true, id: data.id || newLead.id };
    }
  } catch {}

  return { success: true, id: newLead.id, message: "Flight inquiry logged successfully!" };
}

export function getFlightEnquiries(brandKey?: string): FlightEnquiryLead[] {
  let list = DEFAULT_FLIGHT_LEADS;
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("travel_flight_leads");
      if (stored) {
        list = JSON.parse(stored);
      } else {
        localStorage.setItem("travel_flight_leads", JSON.stringify(DEFAULT_FLIGHT_LEADS));
      }
    } catch {}
  }
  if (!brandKey) return list;
  return list.filter((l) => l.BrandId.toLowerCase() === brandKey.toLowerCase() || l.BrandId === "all");
}

export function updateFlightEnquiryStatus(leadId: string, status: FlightEnquiryLead["Status"]): void {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("travel_flight_leads");
      const list: FlightEnquiryLead[] = stored ? JSON.parse(stored) : DEFAULT_FLIGHT_LEADS;
      const updated = list.map((l) => (l.id === leadId ? { ...l, Status: status } : l));
      localStorage.setItem("travel_flight_leads", JSON.stringify(updated));
    } catch {}
  }
}

// ----------------------------------------------------
// USER BOOKINGS & VOUCHERS
// ----------------------------------------------------
export interface UserReservation {
  id: string;
  referenceNumber: string;
  moduleType: "HOTEL" | "TOUR" | "PACKAGE" | "TRANSFER";
  itemName: string;
  itemSlug: string;
  city: string;
  brandKey: string;
  travelDate: string;
  returnDate?: string;
  travelers: string;
  roomOrOption?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  totalPrice: number;
  currency: string;
  status: "Confirmed" | "Voucher Issued" | "Completed" | "Cancelled";
  voucherNumber: string;
  issuedAt: string;
  specialRequests?: string;
}

const DEFAULT_USER_RESERVATIONS: UserReservation[] = [
  {
    id: "res-1",
    referenceNumber: "GT-RES-782190",
    moduleType: "HOTEL",
    itemName: "Atlantis, The Palm",
    itemSlug: "atlantis-the-palm-dubai",
    city: "Dubai",
    brandKey: "wanderly",
    travelDate: "2026-11-20",
    returnDate: "2026-11-24",
    travelers: "2 Adults",
    roomOrOption: "Ocean King Room (Free Aquaventure Pass)",
    guestName: "Aryan Patel",
    guestEmail: "booking@gujjutours.com",
    guestPhone: "+91 9875095616",
    totalPrice: 154000,
    currency: "INR",
    status: "Voucher Issued",
    voucherNumber: "VOU-DXB-98421",
    issuedAt: "2026-10-25T11:00:00Z",
    specialRequests: "Jain breakfast daily, high floor room.",
  },
  {
    id: "res-2",
    referenceNumber: "GT-RES-654921",
    moduleType: "TOUR",
    itemName: "Evening Desert Safari with BBQ Dinner & Dune Bashing",
    itemSlug: "evening-desert-safari-dubai",
    city: "Dubai",
    brandKey: "wanderly",
    travelDate: "2026-11-22",
    travelers: "2 Adults",
    roomOrOption: "VIP 4x4 Camp Access",
    guestName: "Aryan Patel",
    guestEmail: "booking@gujjutours.com",
    guestPhone: "+91 9875095616",
    totalPrice: 5600,
    currency: "INR",
    status: "Confirmed",
    voucherNumber: "VOU-SAF-10492",
    issuedAt: "2026-10-26T14:30:00Z",
    specialRequests: "Pure Veg dinner table reservation.",
  },
  {
    id: "res-3",
    referenceNumber: "GT-RES-520194",
    moduleType: "PACKAGE",
    itemName: "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam Tour",
    itemSlug: "kashmir-paradise-tour",
    city: "Kashmir",
    brandKey: "wanderly",
    travelDate: "2026-12-10",
    returnDate: "2026-12-16",
    travelers: "4 Guests (Family)",
    roomOrOption: "Deluxe Houseboat & Pine Resort",
    guestName: "Aryan Patel",
    guestEmail: "booking@gujjutours.com",
    guestPhone: "+91 9875095616",
    totalPrice: 91996,
    currency: "INR",
    status: "Confirmed",
    voucherNumber: "VOU-KAS-48192",
    issuedAt: "2026-10-27T09:15:00Z",
    specialRequests: "Heated rooms, vegetarian meals throughout.",
  },
  {
    id: "res-4",
    referenceNumber: "TGA-RES-209148",
    moduleType: "PACKAGE",
    itemName: "Bali & Nusa Penida Island Hop Package",
    itemSlug: "bali-nusa-penida-escape",
    city: "Bali",
    brandKey: "travelpro",
    travelDate: "2026-11-15",
    returnDate: "2026-11-21",
    travelers: "2 Guests",
    roomOrOption: "Private Ubud Jungle Pool Villa",
    guestName: "Liam Johnson",
    guestEmail: "liam@travelpro.com",
    guestPhone: "+1 415 890 1234",
    totalPrice: 998,
    currency: "USD",
    status: "Voucher Issued",
    voucherNumber: "VOU-DPS-88219",
    issuedAt: "2026-10-24T16:00:00Z",
    specialRequests: "Floating breakfast and scooter rental included.",
  },
];

export function getUserReservations(brandKey?: string): UserReservation[] {
  let list = DEFAULT_USER_RESERVATIONS;
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("travel_user_reservations");
      if (stored) {
        list = JSON.parse(stored);
      } else {
        localStorage.setItem("travel_user_reservations", JSON.stringify(DEFAULT_USER_RESERVATIONS));
      }
    } catch {}
  }
  if (!brandKey) return list;
  return list.filter((r) => r.brandKey.toLowerCase() === brandKey.toLowerCase() || r.brandKey === "all");
}

export function saveUserReservation(reservation: Omit<UserReservation, "id" | "referenceNumber" | "voucherNumber" | "issuedAt">): UserReservation {
  const randNum = Math.floor(100000 + Math.random() * 900000);
  const newRes: UserReservation = {
    ...reservation,
    id: `res-${Date.now()}`,
    referenceNumber: `GT-RES-${randNum}`,
    voucherNumber: `VOU-${randNum}`,
    issuedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("travel_user_reservations");
      const current: UserReservation[] = stored ? JSON.parse(stored) : DEFAULT_USER_RESERVATIONS;
      localStorage.setItem("travel_user_reservations", JSON.stringify([newRes, ...current]));
    } catch {}
  }
  return newRes;
}

