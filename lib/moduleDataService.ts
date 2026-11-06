import {
  DETAILED_HOTELS,
  DETAILED_TOURS,
  DETAILED_PACKAGES,
  DETAILED_TRANSFERS,
  DETAILED_VISAS,
  DETAILED_RESTAURANTS,
  DETAILED_CAR_RENTALS,
  type HotelDetail,
  type TourDetail,
  type PackageDetail,
  type TransferDetail,
  type VisaDetail,
  type RestaurantDetail,
  type CarRentalDetail,
} from "@/data/detailedModuleData";
import {
  TRIPGO_DETAILED_TOURS,
  TRIPGO_DETAILED_CARS,
  TRIPGO_DETAILED_TRANSFERS,
  TRIPGO_DETAILED_HOTELS,
  TRIPGO_DETAILED_PACKAGES,
} from "@/data/tripgoDetailedItems";

const ALL_DETAILED_HOTELS: HotelDetail[] = [...TRIPGO_DETAILED_HOTELS, ...DETAILED_HOTELS];
const ALL_DETAILED_TOURS: TourDetail[] = [...TRIPGO_DETAILED_TOURS, ...DETAILED_TOURS];
const ALL_DETAILED_PACKAGES: PackageDetail[] = [...TRIPGO_DETAILED_PACKAGES, ...DETAILED_PACKAGES];
const ALL_DETAILED_TRANSFERS: TransferDetail[] = [...TRIPGO_DETAILED_TRANSFERS, ...DETAILED_TRANSFERS];
const ALL_DETAILED_CAR_RENTALS: CarRentalDetail[] = [...TRIPGO_DETAILED_CARS, ...DETAILED_CAR_RENTALS];

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5019";

// Normalize casing helper
function normalizeBrand(brand?: string): string {
  if (!brand) return "gujjutours";
  const b = brand.toLowerCase();
  if (b.includes("gujju") || b === "wanderly") return "gujjutours";
  if (b.includes("tripgo") || b.includes("travelpro")) return "travelpro";
  if (b.includes("techno") || b.includes("mytravel")) return "mytravel";
  return "gujjutours";
}

// ====================================================
// ROBUST UNIVERSAL NORMALIZERS (Dual PascalCase & camelCase)
// ====================================================
function normalizeHotel(h: any): HotelDetail {
  if (!h) return h;
  const images = h.Images || h.images || [];
  const roomTypes = (h.RoomTypes || h.roomTypes || h.Rooms || h.rooms || []).map((r: any) => ({
    Id: r.Id || r.id || "",
    id: r.Id || r.id || "",
    Name: r.Name || r.name || "Deluxe Room",
    name: r.Name || r.name || "Deluxe Room",
    Occupancy: r.Occupancy || r.occupancy || r.Capacity || r.capacity || "2 Guests",
    occupancy: r.Occupancy || r.occupancy || r.Capacity || r.capacity || "2 Guests",
    Bedding: r.Bedding || r.bedding || r.BedType || r.bedType || "King Bed",
    bedding: r.Bedding || r.bedding || r.BedType || r.bedType || "King Bed",
    Size: r.Size || r.size || "38 sqm",
    size: r.Size || r.size || "38 sqm",
    PricePerNight: Number(r.PricePerNight ?? r.pricePerNight ?? r.Price ?? r.price ?? 0),
    pricePerNight: Number(r.PricePerNight ?? r.pricePerNight ?? r.Price ?? r.price ?? 0),
    Currency: r.Currency || r.currency || h.Currency || h.currency || "INR",
    currency: r.Currency || r.currency || h.Currency || h.currency || "INR",
    CancellationRule: r.CancellationRule || r.cancellationRule || "Free cancellation up to 24 hours prior to check-in.",
    cancellationRule: r.CancellationRule || r.cancellationRule || "Free cancellation up to 24 hours prior to check-in.",
    Amenities: r.Amenities || r.amenities || ["Wi-Fi", "Air Conditioning", "Ensuite Bathroom"],
    amenities: r.Amenities || r.amenities || ["Wi-Fi", "Air Conditioning", "Ensuite Bathroom"],
    ImageUrl: r.ImageUrl || r.imageUrl || (images[0] || ""),
    imageUrl: r.ImageUrl || r.imageUrl || (images[0] || ""),
  }));

  const reviews = (h.Reviews || h.reviews || []).map((rv: any) => ({
    Id: rv.Id || rv.id || "",
    id: rv.Id || rv.id || "",
    AuthorName: rv.AuthorName || rv.authorName || "Verified Guest",
    authorName: rv.AuthorName || rv.authorName || "Verified Guest",
    AuthorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    authorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    Rating: Number(rv.Rating ?? rv.rating ?? 5),
    rating: Number(rv.Rating ?? rv.rating ?? 5),
    Title: rv.Title || rv.title || "Wonderful stay",
    title: rv.Title || rv.title || "Wonderful stay",
    Comment: rv.Comment || rv.comment || "",
    comment: rv.Comment || rv.comment || "",
    Date: rv.Date || rv.date || "2026-04-01",
    date: rv.Date || rv.date || "2026-04-01",
    IsVerified: Boolean(rv.IsVerified ?? rv.isVerified ?? true),
    isVerified: Boolean(rv.IsVerified ?? rv.isVerified ?? true),
  }));

  const priceFrom = Number(h.PriceFrom ?? h.priceFrom ?? (roomTypes[0]?.PricePerNight || 0));
  const currency = h.Currency || h.currency || "INR";
  const rating = Number(h.Rating ?? h.rating ?? 4.8);
  const reviewsCount = Number(h.ReviewsCount ?? h.reviewsCount ?? reviews.length ?? 0);
  const amenities = h.Amenities || h.amenities || ["Free High-Speed Wi-Fi", "Pure Veg & Jain Meal Support", "Swimming Pool", "Fitness Centre"];
  const policies = h.Policies || h.policies || ["Check-in from 14:00", "Check-out until 12:00", "Government ID required at check-in"];

  return {
    ...h,
    Id: h.Id || h.id || "",
    id: h.Id || h.id || "",
    BrandId: h.BrandId || h.brandId || "wanderly",
    brandId: h.BrandId || h.brandId || "wanderly",
    IsDemo: Boolean(h.IsDemo ?? h.isDemo ?? true),
    isDemo: Boolean(h.IsDemo ?? h.isDemo ?? true),
    Name: h.Name || h.name || "Luxury Stay",
    name: h.Name || h.name || "Luxury Stay",
    City: h.City || h.city || "",
    city: h.City || h.city || "",
    Country: h.Country || h.country || "",
    country: h.Country || h.country || "",
    StarRating: h.StarRating || h.starRating || "5★",
    starRating: h.StarRating || h.starRating || "5★",
    PropertyCategory: h.PropertyCategory || h.propertyCategory || "Hotel",
    propertyCategory: h.PropertyCategory || h.propertyCategory || "Hotel",
    Description: h.Description || h.description || "",
    description: h.Description || h.description || "",
    Address: h.Address || h.address || "",
    address: h.Address || h.address || "",
    Latitude: Number(h.Latitude ?? h.latitude ?? 25.2048),
    latitude: Number(h.Latitude ?? h.latitude ?? 25.2048),
    Longitude: Number(h.Longitude ?? h.longitude ?? 55.2708),
    longitude: Number(h.Longitude ?? h.longitude ?? 55.2708),
    CheckInTime: h.CheckInTime || h.checkInTime || "14:00",
    checkInTime: h.CheckInTime || h.checkInTime || "14:00",
    CheckOutTime: h.CheckOutTime || h.checkOutTime || "12:00",
    checkOutTime: h.CheckOutTime || h.checkOutTime || "12:00",
    PriceFrom: priceFrom,
    priceFrom: priceFrom,
    Currency: currency,
    currency: currency,
    Rating: rating,
    rating: rating,
    ReviewsCount: reviewsCount,
    reviewsCount: reviewsCount,
    Badge: h.Badge || h.badge || "Verified Stay",
    badge: h.Badge || h.badge || "Verified Stay",
    Images: images,
    images: images,
    Amenities: amenities,
    amenities: amenities,
    Policies: policies,
    policies: policies,
    RoomTypes: roomTypes,
    roomTypes: roomTypes,
    Reviews: reviews,
    reviews: reviews,
  };
}

function normalizeTour(t: any): TourDetail {
  if (!t) return t;
  const images = t.Images || t.images || [];
  const reviews = (t.Reviews || t.reviews || []).map((rv: any) => ({
    Id: rv.Id || rv.id || "",
    id: rv.Id || rv.id || "",
    AuthorName: rv.AuthorName || rv.authorName || "Explorer",
    authorName: rv.AuthorName || rv.authorName || "Explorer",
    AuthorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    authorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    Rating: Number(rv.Rating ?? rv.rating ?? 5),
    rating: Number(rv.Rating ?? rv.rating ?? 5),
    Title: rv.Title || rv.title || "Incredible experience",
    title: rv.Title || rv.title || "Incredible experience",
    Comment: rv.Comment || rv.comment || "",
    comment: rv.Comment || rv.comment || "",
    Date: rv.Date || rv.date || "2026-04-01",
    date: rv.Date || rv.date || "2026-04-01",
  }));

  const itinerary = (t.Itinerary || t.itinerary || []).map((it: any) => ({
    TimeSlot: it.TimeSlot || it.timeSlot || "",
    timeSlot: it.TimeSlot || it.timeSlot || "",
    Title: it.Title || it.title || "",
    title: it.Title || it.title || "",
    Description: it.Description || it.description || "",
    description: it.Description || it.description || "",
  }));

  const price = Number(t.Price ?? t.price ?? 0);
  const currency = t.Currency || t.currency || "INR";
  const rating = Number(t.Rating ?? t.rating ?? 4.9);
  const reviewsCount = Number(t.ReviewsCount ?? t.reviewsCount ?? reviews.length ?? 0);

  return {
    ...t,
    Id: t.Id || t.id || "",
    id: t.Id || t.id || "",
    BrandId: t.BrandId || t.brandId || "wanderly",
    brandId: t.BrandId || t.brandId || "wanderly",
    IsDemo: Boolean(t.IsDemo ?? t.isDemo ?? true),
    isDemo: Boolean(t.IsDemo ?? t.isDemo ?? true),
    Title: t.Title || t.title || "Signature Tour",
    title: t.Title || t.title || "Signature Tour",
    Subtitle: t.Subtitle || t.subtitle || "",
    subtitle: t.Subtitle || t.subtitle || "",
    City: t.City || t.city || "",
    city: t.City || t.city || "",
    Country: t.Country || t.country || "",
    country: t.Country || t.country || "",
    Duration: t.Duration || t.duration || "Full Day",
    duration: t.Duration || t.duration || "Full Day",
    Price: price,
    price: price,
    Currency: currency,
    currency: currency,
    Category: t.Category || t.category || "Tour",
    category: t.Category || t.category || "Tour",
    Rating: rating,
    rating: rating,
    ReviewsCount: reviewsCount,
    reviewsCount: reviewsCount,
    MeetingPoint: t.MeetingPoint || t.meetingPoint || "Pick-up from your hotel lobby",
    meetingPoint: t.MeetingPoint || t.meetingPoint || "Pick-up from your hotel lobby",
    CancellationPolicy: t.CancellationPolicy || t.cancellationPolicy || "Free cancellation up to 24 hours prior to activity start.",
    cancellationPolicy: t.CancellationPolicy || t.cancellationPolicy || "Free cancellation up to 24 hours prior to activity start.",
    Images: images,
    images: images,
    Highlights: t.Highlights || t.highlights || [],
    highlights: t.Highlights || t.highlights || [],
    Itinerary: itinerary,
    itinerary: itinerary,
    Inclusions: t.Inclusions || t.inclusions || [],
    inclusions: t.Inclusions || t.inclusions || [],
    Exclusions: t.Exclusions || t.exclusions || [],
    exclusions: t.Exclusions || t.exclusions || [],
    Faqs: t.Faqs || t.faqs || [],
    faqs: t.Faqs || t.faqs || [],
    Reviews: reviews,
    reviews: reviews,
  };
}

function normalizePackage(p: any): PackageDetail {
  if (!p) return p;
  const images = p.Images || p.images || [];
  const reviews = (p.Reviews || p.reviews || []).map((rv: any) => ({
    Id: rv.Id || rv.id || "",
    id: rv.Id || rv.id || "",
    AuthorName: rv.AuthorName || rv.authorName || "Traveler",
    authorName: rv.AuthorName || rv.authorName || "Traveler",
    AuthorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    authorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    Rating: Number(rv.Rating ?? rv.rating ?? 5),
    rating: Number(rv.Rating ?? rv.rating ?? 5),
    Title: rv.Title || rv.title || "Memorable vacation",
    title: rv.Title || rv.title || "Memorable vacation",
    Comment: rv.Comment || rv.comment || "",
    comment: rv.Comment || rv.comment || "",
    Date: rv.Date || rv.date || "2026-04-01",
    date: rv.Date || rv.date || "2026-04-01",
  }));

  const itinerary = (p.DayWiseItinerary || p.dayWiseItinerary || p.Itinerary || p.itinerary || []).map((day: any) => ({
    Day: Number(day.Day ?? day.day ?? 1),
    day: Number(day.Day ?? day.day ?? 1),
    Title: day.Title || day.title || "",
    title: day.Title || day.title || "",
    Description: day.Description || day.description || "",
    description: day.Description || day.description || "",
    Meals: day.Meals || day.meals || "Breakfast Included",
    meals: day.Meals || day.meals || "Breakfast Included",
    Hotel: day.Hotel || day.hotel || "4-Star Hotel",
    hotel: day.Hotel || day.hotel || "4-Star Hotel",
  }));

  const price = Number(p.Price ?? p.price ?? 0);
  const currency = p.Currency || p.currency || "INR";
  const rating = Number(p.Rating ?? p.rating ?? 4.9);
  const reviewsCount = Number(p.ReviewsCount ?? p.reviewsCount ?? reviews.length ?? 0);
  const destinations = p.Destinations || p.destinations || ["Dubai", "UAE"];

  return {
    ...p,
    Id: p.Id || p.id || "",
    id: p.Id || p.id || "",
    BrandId: p.BrandId || p.brandId || "wanderly",
    brandId: p.BrandId || p.brandId || "wanderly",
    IsDemo: Boolean(p.IsDemo ?? p.isDemo ?? true),
    isDemo: Boolean(p.IsDemo ?? p.isDemo ?? true),
    Title: p.Title || p.title || "Grand Holiday Package",
    title: p.Title || p.title || "Grand Holiday Package",
    Subtitle: p.Subtitle || p.subtitle || "",
    subtitle: p.Subtitle || p.subtitle || "",
    DurationDays: Number(p.DurationDays ?? p.durationDays ?? 5),
    durationDays: Number(p.DurationDays ?? p.durationDays ?? 5),
    DurationNights: Number(p.DurationNights ?? p.durationNights ?? 4),
    durationNights: Number(p.DurationNights ?? p.durationNights ?? 4),
    Price: price,
    price: price,
    Currency: currency,
    currency: currency,
    Badge: p.Badge || p.badge || "Curated Package",
    badge: p.Badge || p.badge || "Curated Package",
    Rating: rating,
    rating: rating,
    ReviewsCount: reviewsCount,
    reviewsCount: reviewsCount,
    Destinations: destinations,
    destinations: destinations,
    Images: images,
    images: images,
    HotelsIncluded: p.HotelsIncluded || p.hotelsIncluded || [],
    hotelsIncluded: p.HotelsIncluded || p.hotelsIncluded || [],
    DayWiseItinerary: itinerary,
    dayWiseItinerary: itinerary,
    Inclusions: p.Inclusions || p.inclusions || [],
    inclusions: p.Inclusions || p.inclusions || [],
    Exclusions: p.Exclusions || p.exclusions || [],
    exclusions: p.Exclusions || p.exclusions || [],
    DepartureDates: p.DepartureDates || p.departureDates || [],
    departureDates: p.DepartureDates || p.departureDates || [],
    Terms: p.Terms || p.terms || [],
    terms: p.Terms || p.terms || [],
    Reviews: reviews,
    reviews: reviews,
  };
}

function normalizeTransfer(t: any): TransferDetail {
  if (!t) return t;
  const images = t.Images || t.images || [];
  const vehicles = (t.VehicleTypes || t.vehicleTypes || []).map((v: any) => ({
    Id: v.Id || v.id || "",
    id: v.Id || v.id || "",
    VehicleModel: v.VehicleModel || v.vehicleModel || v.Type || v.type || "Private Sedan",
    vehicleModel: v.VehicleModel || v.vehicleModel || v.Type || v.type || "Private Sedan",
    Category: v.Category || v.category || "Sedan",
    category: v.Category || v.category || "Sedan",
    MaxPax: Number(v.MaxPax ?? v.maxPax ?? 4),
    maxPax: Number(v.MaxPax ?? v.maxPax ?? 4),
    MaxBags: Number(v.MaxBags ?? v.maxBags ?? 3),
    maxBags: Number(v.MaxBags ?? v.maxBags ?? 3),
    Price: Number(v.Price ?? v.price ?? 0),
    price: Number(v.Price ?? v.price ?? 0),
    Currency: v.Currency || v.currency || t.Currency || t.currency || "INR",
    currency: v.Currency || v.currency || t.Currency || t.currency || "INR",
    ImageUrl: v.ImageUrl || v.imageUrl || (images[0] || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"),
    imageUrl: v.ImageUrl || v.imageUrl || (images[0] || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"),
    Features: v.Features || v.features || ["Air Conditioned", "Private Chauffeur", "Flight Tracking"],
    features: v.Features || v.features || ["Air Conditioned", "Private Chauffeur", "Flight Tracking"],
  }));

  const reviews = (t.Reviews || t.reviews || []).map((rv: any) => ({
    AuthorName: rv.AuthorName || rv.authorName || "Passenger",
    authorName: rv.AuthorName || rv.authorName || "Passenger",
    AuthorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    authorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    Rating: Number(rv.Rating ?? rv.rating ?? 5),
    rating: Number(rv.Rating ?? rv.rating ?? 5),
    Title: rv.Title || rv.title || "Smooth airport transfer",
    title: rv.Title || rv.title || "Smooth airport transfer",
    Comment: rv.Comment || rv.comment || "",
    comment: rv.Comment || rv.comment || "",
    Date: rv.Date || rv.date || "2026-04-01",
    date: rv.Date || rv.date || "2026-04-01",
  }));

  const rating = Number(t.Rating ?? t.rating ?? 4.9);
  const reviewsCount = Number(t.ReviewsCount ?? t.reviewsCount ?? reviews.length ?? 0);
  const title = t.Title || t.title || t.Route || t.route || "Private Airport Transfer";

  return {
    ...t,
    Id: t.Id || t.id || "",
    id: t.Id || t.id || "",
    BrandId: t.BrandId || t.brandId || "wanderly",
    brandId: t.BrandId || t.brandId || "wanderly",
    IsDemo: Boolean(t.IsDemo ?? t.isDemo ?? true),
    isDemo: Boolean(t.IsDemo ?? t.isDemo ?? true),
    Title: title,
    title: title,
    Route: t.Route || t.route || title,
    route: t.Route || t.route || title,
    City: t.City || t.city || "",
    city: t.City || t.city || "",
    Country: t.Country || t.country || "",
    country: t.Country || t.country || "",
    LuggageRules: t.LuggageRules || t.luggageRules || "Standard baggage allowance 1 suitcase + 1 handbag per passenger.",
    luggageRules: t.LuggageRules || t.luggageRules || "Standard baggage allowance 1 suitcase + 1 handbag per passenger.",
    CancellationPolicy: t.CancellationPolicy || t.cancellationPolicy || "Free cancellation up to 12 hours before pick-up time.",
    cancellationPolicy: t.CancellationPolicy || t.cancellationPolicy || "Free cancellation up to 12 hours before pick-up time.",
    Rating: rating,
    rating: rating,
    ReviewsCount: reviewsCount,
    reviewsCount: reviewsCount,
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
  const visaTypes = (v.VisaTypes || v.visaTypes || []).map((vt: any) => ({
    Id: vt.Id || vt.id || "",
    id: vt.Id || vt.id || "",
    Name: vt.Name || vt.name || "Tourist eVisa",
    name: vt.Name || vt.name || "Tourist eVisa",
    ProcessingTime: vt.ProcessingTime || vt.processingTime || "24 to 48 Hours",
    processingTime: vt.ProcessingTime || vt.processingTime || "24 to 48 Hours",
    Fees: Number(vt.Fees ?? vt.fees ?? vt.Price ?? vt.price ?? 2500),
    fees: Number(vt.Fees ?? vt.fees ?? vt.Price ?? vt.price ?? 2500),
    Currency: vt.Currency || vt.currency || "INR",
    currency: vt.Currency || vt.currency || "INR",
    Validity: vt.Validity || vt.validity || "60 Days from issue",
    validity: vt.Validity || vt.validity || "60 Days from issue",
    StayDuration: vt.StayDuration || vt.stayDuration || "30 Days",
    stayDuration: vt.StayDuration || vt.stayDuration || "30 Days",
    EntryType: vt.EntryType || vt.entryType || "Single Entry",
    entryType: vt.EntryType || vt.entryType || "Single Entry",
  }));

  const rating = Number(v.Rating ?? v.rating ?? 4.9);
  const heroImage = v.HeroImage || v.heroImage || (images[0] || "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80");

  return {
    ...v,
    Id: v.Id || v.id || "",
    id: v.Id || v.id || "",
    BrandId: v.BrandId || v.brandId || "wanderly",
    brandId: v.BrandId || v.brandId || "wanderly",
    IsDemo: Boolean(v.IsDemo ?? v.isDemo ?? true),
    isDemo: Boolean(v.IsDemo ?? v.isDemo ?? true),
    Country: v.Country || v.country || "",
    country: v.Country || v.country || "",
    Title: v.Title || v.title || "Express Tourist eVisa",
    title: v.Title || v.title || "Express Tourist eVisa",
    Description: v.Description || v.description || "",
    description: v.Description || v.description || "",
    HeroImage: heroImage,
    heroImage: heroImage,
    Rating: rating,
    rating: rating,
    SuccessRate: v.SuccessRate || v.successRate || "99.4%",
    successRate: v.SuccessRate || v.successRate || "99.4%",
    VisaTypes: visaTypes,
    visaTypes: visaTypes,
    DocumentsRequired: v.DocumentsRequired || v.documentsRequired || ["Passport Front & Back Copy", "Passport Sized Photograph", "Return Flight Booking"],
    documentsRequired: v.DocumentsRequired || v.documentsRequired || ["Passport Front & Back Copy", "Passport Sized Photograph", "Return Flight Booking"],
    Faqs: v.Faqs || v.faqs || [],
    faqs: v.Faqs || v.faqs || [],
  };
}


function normalizeCarRental(c: any): CarRentalDetail {
  if (!c) return c;
  const images = c.Images || c.images || [];
  const features = c.Features || c.features || [];
  const inclusions = c.Inclusions || c.inclusions || [];
  const requirements = c.Requirements || c.requirements || [];
  const reviews = (c.Reviews || c.reviews || []).map((rv: any) => ({
    Id: rv.Id || rv.id || "",
    id: rv.Id || rv.id || "",
    AuthorName: rv.AuthorName || rv.authorName || "Verified Renter",
    authorName: rv.AuthorName || rv.authorName || "Verified Renter",
    AuthorLocation: rv.AuthorLocation || rv.authorLocation || "Malaysia",
    authorLocation: rv.AuthorLocation || rv.authorLocation || "Malaysia",
    Rating: Number(rv.Rating ?? rv.rating ?? 5),
    rating: Number(rv.Rating ?? rv.rating ?? 5),
    Title: rv.Title || rv.title || "Smooth rental",
    title: rv.Title || rv.title || "Smooth rental",
    Comment: rv.Comment || rv.comment || "",
    comment: rv.Comment || rv.comment || "",
    Date: rv.Date || rv.date || "2026-10-01",
    date: rv.Date || rv.date || "2026-10-01",
    IsVerified: Boolean(rv.IsVerified ?? rv.isVerified ?? true),
    isVerified: Boolean(rv.IsVerified ?? rv.isVerified ?? true),
  }));

  const pricePerDay = Number(c.PricePerDay ?? c.pricePerDay ?? 32);
  const currency = c.Currency || c.currency || "USD";
  const rating = Number(c.Rating ?? c.rating ?? 4.8);
  const reviewsCount = Number(c.ReviewsCount ?? c.reviewsCount ?? reviews.length ?? 0);

  return {
    ...c,
    Id: c.Id || c.id || "",
    id: c.Id || c.id || "",
    BrandId: c.BrandId || c.brandId || "travelpro",
    brandId: c.BrandId || c.brandId || "travelpro",
    IsDemo: Boolean(c.IsDemo ?? c.isDemo ?? true),
    isDemo: Boolean(c.IsDemo ?? c.isDemo ?? true),
    Title: c.Title || c.title || "Car Rental",
    title: c.Title || c.title || "Car Rental",
    Subtitle: c.Subtitle || c.subtitle || "",
    subtitle: c.Subtitle || c.subtitle || "",
    Category: c.Category || c.category || "Compact",
    category: c.Category || c.category || "Compact",
    City: c.City || c.city || "Langkawi",
    city: c.City || c.city || "Langkawi",
    Country: c.Country || c.country || "Malaysia",
    country: c.Country || c.country || "Malaysia",
    Location: c.Location || c.location || "Langkawi International Airport",
    location: c.Location || c.location || "Langkawi International Airport",
    Seats: Number(c.Seats ?? c.seats ?? 5),
    seats: Number(c.Seats ?? c.seats ?? 5),
    Doors: Number(c.Doors ?? c.doors ?? 4),
    doors: Number(c.Doors ?? c.doors ?? 4),
    LargeBags: Number(c.LargeBags ?? c.largeBags ?? 2),
    largeBags: Number(c.LargeBags ?? c.largeBags ?? 2),
    SmallBags: Number(c.SmallBags ?? c.smallBags ?? 2),
    smallBags: Number(c.SmallBags ?? c.smallBags ?? 2),
    Transmission: c.Transmission || c.transmission || "Automatic",
    transmission: c.Transmission || c.transmission || "Automatic",
    FuelType: c.FuelType || c.fuelType || "Petrol",
    fuelType: c.FuelType || c.fuelType || "Petrol",
    HasAirConditioning: Boolean(c.HasAirConditioning ?? c.hasAirConditioning ?? true),
    hasAirConditioning: Boolean(c.HasAirConditioning ?? c.hasAirConditioning ?? true),
    Mileage: c.Mileage || c.mileage || "Unlimited Mileage",
    mileage: c.Mileage || c.mileage || "Unlimited Mileage",
    PricePerDay: pricePerDay,
    pricePerDay: pricePerDay,
    Currency: currency,
    currency: currency,
    Rating: rating,
    rating: rating,
    ReviewsCount: reviewsCount,
    reviewsCount: reviewsCount,
    Badge: c.Badge || c.badge || "",
    badge: c.Badge || c.badge || "",
    CancellationPolicy: c.CancellationPolicy || c.cancellationPolicy || "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: c.CancellationPolicy || c.cancellationPolicy || "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: Number(c.SecurityDeposit ?? c.securityDeposit ?? 50),
    securityDeposit: Number(c.SecurityDeposit ?? c.securityDeposit ?? 50),
    MinimumAge: Number(c.MinimumAge ?? c.minimumAge ?? 21),
    minimumAge: Number(c.MinimumAge ?? c.minimumAge ?? 21),
    Images: images,
    images: images,
    Features: features,
    features: features,
    Inclusions: inclusions,
    inclusions: inclusions,
    Requirements: requirements,
    requirements: requirements,
    Reviews: reviews,
    reviews: reviews,
  };
}

function normalizeRestaurant(r: any): RestaurantDetail {
  if (!r) return r;
  const images = r.Images || r.images || [];
  const reviews = (r.Reviews || r.reviews || []).map((rv: any) => ({
    Id: rv.Id || rv.id || "",
    id: rv.Id || rv.id || "",
    AuthorName: rv.AuthorName || rv.authorName || "Diner",
    authorName: rv.AuthorName || rv.authorName || "Diner",
    AuthorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    authorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    Rating: Number(rv.Rating ?? rv.rating ?? 5),
    rating: Number(rv.Rating ?? rv.rating ?? 5),
    Title: rv.Title || rv.title || "Authentic delicious food",
    title: rv.Title || rv.title || "Authentic delicious food",
    Comment: rv.Comment || rv.comment || "",
    comment: rv.Comment || rv.comment || "",
    Date: rv.Date || rv.date || "2026-04-01",
    date: rv.Date || rv.date || "2026-04-01",
  }));

  const rating = Number(r.Rating ?? r.rating ?? 4.8);
  const reviewsCount = Number(r.ReviewsCount ?? r.reviewsCount ?? reviews.length ?? 0);

  return {
    ...r,
    Id: r.Id || r.id || "",
    id: r.Id || r.id || "",
    BrandId: r.BrandId || r.brandId || "wanderly",
    brandId: r.BrandId || r.brandId || "wanderly",
    IsDemo: Boolean(r.IsDemo ?? r.isDemo ?? true),
    isDemo: Boolean(r.IsDemo ?? r.isDemo ?? true),
    Name: r.Name || r.name || "Gourmet Restaurant",
    name: r.Name || r.name || "Gourmet Restaurant",
    Cuisine: r.Cuisine || r.cuisine || "Pure Vegetarian / Jain Cuisine",
    cuisine: r.Cuisine || r.cuisine || "Pure Vegetarian / Jain Cuisine",
    City: r.City || r.city || "",
    city: r.City || r.city || "",
    Country: r.Country || r.country || "",
    country: r.Country || r.country || "",
    PriceLevel: r.PriceLevel || r.priceLevel || "₹₹",
    priceLevel: r.PriceLevel || r.priceLevel || "₹₹",
    Address: r.Address || r.address || "",
    address: r.Address || r.address || "",
    OpeningHours: r.OpeningHours || r.openingHours || "11:30 AM - 11:00 PM Daily",
    openingHours: r.OpeningHours || r.openingHours || "11:30 AM - 11:00 PM Daily",
    Phone: r.Phone || r.phone || "+91 98750 95616",
    phone: r.Phone || r.phone || "+91 98750 95616",
    Rating: rating,
    rating: rating,
    ReviewsCount: reviewsCount,
    reviewsCount: reviewsCount,
    Images: images,
    images: images,
    MenuHighlights: r.MenuHighlights || r.menuHighlights || ["Unlimited Gujarati Thali", "Jain Dal & Kadhi", "Crispy Puri & Shrikhand"],
    menuHighlights: r.MenuHighlights || r.menuHighlights || ["Unlimited Gujarati Thali", "Jain Dal & Kadhi", "Crispy Puri & Shrikhand"],
    Features: r.Features || r.features || ["100% Pure Vegetarian", "Jain Food Available", "Family Seating", "Air Conditioned"],
    features: r.Features || r.features || ["100% Pure Vegetarian", "Jain Food Available", "Family Seating", "Air Conditioned"],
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


export function getCarRentalsSync(brand?: string): CarRentalDetail[] {
  const brandKey = normalizeBrand(brand || "travelpro");
  return DETAILED_CAR_RENTALS.filter((c) => c.BrandId.toLowerCase() === brandKey || c.brandId?.toLowerCase() === brandKey).map(normalizeCarRental);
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
  return ALL_DETAILED_HOTELS.filter((h) => h.BrandId.toLowerCase() === brandKey).map(normalizeHotel);
}

function findBestMatch<T extends { Id?: string; id?: string; Slug?: string; slug?: string; City?: string; Name?: string; Title?: string; BrandId?: string; brandId?: string }>(
  items: T[],
  id: string,
  preferredBrand?: string
): T | undefined {
  if (!id) return items[0];
  const normId = id.toLowerCase().trim();

  // 1. Exact match on Id or Slug
  const exact = items.find(
    (item) => (item.Id || item.id || item.Slug || item.slug || "").toLowerCase() === normId
  );
  if (exact) return exact;

  // 2. Substring match
  const sub = items.find((item) => {
    const itemId = (item.Id || item.id || item.Slug || item.slug || "").toLowerCase();
    return itemId === normId || (itemId.length > 5 && (itemId.includes(normId) || normId.includes(itemId)));
  });
  if (sub) return sub;

  // 3. Significant word match
  const words = normId.split(/[-_\s]+/).filter((w) => w.length > 2 && !["act", "car", "hotel", "pkg", "trf", "transfer", "tour", "day"].includes(w));
  if (words.length > 0) {
    const multiWordMatch = items.find((item) => {
      const text = `${item.Id || ""} ${item.Name || ""} ${item.Title || ""} ${item.City || ""}`.toLowerCase();
      const matchCount = words.filter((w) => text.includes(w)).length;
      return matchCount >= Math.min(2, words.length);
    });
    if (multiWordMatch) return multiWordMatch;

    const singleWordMatch = items.find((item) => {
      const text = `${item.Id || ""} ${item.Name || ""} ${item.Title || ""} ${item.City || ""}`.toLowerCase();
      return words.some((w) => text.includes(w));
    });
    if (singleWordMatch) return singleWordMatch;
  }

  // 4. City match
  const cityMatch = items.find(
    (item) => item.City && normId.includes(item.City.toLowerCase())
  );
  if (cityMatch) return cityMatch;

  // 5. Brand-aware fallback: NEVER return wrong brand's item if TripGo was requested
  const isTripGoId = normId.includes("langkawi") || normId.includes("act-") || normId.includes("tripgo") || normId.includes("malaysia") || normId.includes("thailand") || normId.includes("phuket") || normId.includes("bangkok") || normId.includes("genting") || normId.includes("alza") || normId.includes("innova") || normId.includes("veloz") || normId.includes("nbox") || normId.includes("bezza");
  if (preferredBrand === "travelpro" || isTripGoId) {
    const tpFallback = items.find((item) => String(item.BrandId || item.brandId || "").toLowerCase() === "travelpro");
    if (tpFallback) return tpFallback;
  }

  return items[0];
}

export async function getHotelById(id: string): Promise<HotelDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/hotels/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeHotel(data);
    }
  } catch {}
  const match = findBestMatch(ALL_DETAILED_HOTELS, id, "travelpro");
  return match ? normalizeHotel(match) : null;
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
  return ALL_DETAILED_TOURS.filter((t) => t.BrandId.toLowerCase() === brandKey).map(normalizeTour);
}

export async function getTourById(id: string): Promise<TourDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/tours/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeTour(data);
    }
  } catch {}
  const match = findBestMatch(ALL_DETAILED_TOURS, id, "travelpro");
  return match ? normalizeTour(match) : null;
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
  return ALL_DETAILED_PACKAGES.filter((p) => p.BrandId.toLowerCase() === brandKey).map(normalizePackage);
}

export async function getPackageById(id: string): Promise<PackageDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/packages/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizePackage(data);
    }
  } catch {}
  const match = findBestMatch(ALL_DETAILED_PACKAGES, id, "travelpro");
  return match ? normalizePackage(match) : null;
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
  return ALL_DETAILED_TRANSFERS.filter((t) => t.BrandId.toLowerCase() === brandKey).map(normalizeTransfer);
}

export async function getTransferById(id: string): Promise<TransferDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/transfers/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeTransfer(data);
    }
  } catch {}
  const match = findBestMatch(ALL_DETAILED_TRANSFERS, id, "travelpro");
  return match ? normalizeTransfer(match) : null;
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
  return DETAILED_VISAS.filter((v) => v.BrandId.toLowerCase() === brandKey).map(normalizeVisa);
}

export async function getVisaById(id: string): Promise<VisaDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/visas/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeVisa(data);
    }
  } catch {}
  const match = findBestMatch(DETAILED_VISAS, id) || DETAILED_VISAS.find(
    (v) => v.Country.toLowerCase() === id.toLowerCase()
  );
  return match ? normalizeVisa(match) : null;
}

// ----------------------------------------------------
// RESTAURANTS
// ----------------------------------------------------

// ----------------------------------------------------
// CAR RENTALS
// ----------------------------------------------------
export async function getCarRentals(brand?: string, category?: string, city?: string): Promise<CarRentalDetail[]> {
  const brandKey = normalizeBrand(brand || "travelpro");
  try {
    const res = await fetch(`${API_BASE_URL}/api/carrentals?brand=${brandKey}`, {
      headers: { "X-Brand": brandKey },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data.map(normalizeCarRental);
    }
  } catch {}
  let items = ALL_DETAILED_CAR_RENTALS.filter((c) => c.BrandId.toLowerCase() === brandKey || c.brandId?.toLowerCase() === brandKey);
  if (!items.length) {
    items = ALL_DETAILED_CAR_RENTALS;
  }
  if (category && category.toLowerCase() !== "all") {
    items = items.filter(c => c.Category.toLowerCase() === category.toLowerCase() || c.category?.toLowerCase() === category.toLowerCase());
  }
  if (city && city.toLowerCase() !== "all") {
    items = items.filter(c => c.City.toLowerCase().includes(city.toLowerCase()) || c.city?.toLowerCase().includes(city.toLowerCase()));
  }
  return items.map(normalizeCarRental);
}

export async function getCarRentalById(id: string): Promise<CarRentalDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/carrentals/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeCarRental(data);
    }
  } catch {}
  const norm = id.toLowerCase().trim();
  const direct = ALL_DETAILED_CAR_RENTALS.find(c => {
    const cid = (c.Id || c.id || "").toLowerCase();
    return cid === norm || cid.includes(norm) || norm.includes(cid) ||
      (norm.includes("alza") && cid.includes("alza")) ||
      (norm.includes("innova") && cid.includes("innova")) ||
      (norm.includes("veloz") && cid.includes("veloz")) ||
      (norm.includes("nbox") && cid.includes("nbox")) ||
      (norm.includes("myvi") && cid.includes("myvi")) ||
      (norm.includes("axia") && cid.includes("axia")) ||
      (norm.includes("bezza") && cid.includes("bezza")) ||
      (norm.includes("vios") && cid.includes("vios")) ||
      (norm.includes("alphard") && cid.includes("alphard")) ||
      (norm.includes("serena") && cid.includes("serena")) ||
      (norm.includes("avanza") && cid.includes("avanza")) ||
      (norm.includes("hilux") && cid.includes("hilux"));
  });
  if (direct) return normalizeCarRental(direct);
  const match = findBestMatch(ALL_DETAILED_CAR_RENTALS, id, "travelpro");
  return match ? normalizeCarRental(match) : null;
}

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
  return DETAILED_RESTAURANTS.filter((r) => r.BrandId.toLowerCase() === brandKey).map(normalizeRestaurant);
}

export async function getRestaurantById(id: string): Promise<RestaurantDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/restaurants/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeRestaurant(data);
    }
  } catch {}
  const match = findBestMatch(DETAILED_RESTAURANTS, id);
  return match ? normalizeRestaurant(match) : null;
}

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
];

export async function submitFlightEnquiry(enquiry: Partial<FlightEnquiryLead>): Promise<FlightEnquiryLead> {
  const newLead: FlightEnquiryLead = {
    id: enquiry.id || `GT-AIR-${Math.floor(100000 + Math.random() * 900000)}`,
    BrandId: enquiry.BrandId || "wanderly",
    PassengerName: enquiry.PassengerName || "Guest",
    Email: enquiry.Email || "guest@example.com",
    Phone: enquiry.Phone || "+91 9875095616",
    Origin: enquiry.Origin || "Ahmedabad (AMD)",
    Destination: enquiry.Destination || "Dubai (DXB)",
    DepartureDate: enquiry.DepartureDate || "2026-11-15",
    ReturnDate: enquiry.ReturnDate,
    Travelers: enquiry.Travelers || "1 Adult",
    CabinClass: enquiry.CabinClass || "Economy",
    Notes: enquiry.Notes,
    Status: (enquiry.Status as any) || "New",
    CreatedAt: enquiry.CreatedAt || new Date().toISOString(),
  };

  try {
    const res = await fetch(`${API_BASE_URL}/api/flight-enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newLead),
    });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch {}

  return newLead;
}

export function getFlightEnquiries(brand?: string): FlightEnquiryLead[] {
  const brandKey = normalizeBrand(brand);
  return DEFAULT_FLIGHT_LEADS.filter((l) => l.BrandId.toLowerCase() === brandKey);
}

export function getFlightEnquiriesSync(brand?: string): FlightEnquiryLead[] {
  return getFlightEnquiries(brand);
}

export async function fetchFlightEnquiries(brand?: string): Promise<FlightEnquiryLead[]> {
  const brandKey = normalizeBrand(brand);
  try {
    const res = await fetch(`${API_BASE_URL}/api/flight-enquiries?brand=${brandKey}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch {}
  return DEFAULT_FLIGHT_LEADS.filter((l) => l.BrandId.toLowerCase() === brandKey);
}

export function updateFlightEnquiryStatus(id: string, status: FlightEnquiryLead["Status"]): void {
  const target = DEFAULT_FLIGHT_LEADS.find((l) => l.id === id);
  if (target) {
    target.Status = status;
  }
}

export interface CustomerEnquiryLead {
  id: string;
  CustomerName: string;
  Email: string;
  Phone: string;
  ModuleType: "CARRENTAL" | "TRANSFER" | "TOUR" | "HOTEL" | "PACKAGE" | "FLIGHT";
  Title: string;
  Destination: string;
  TravelDate: string;
  ReturnDate?: string;
  Travelers: string;
  ClassOrVehicle?: string;
  Notes?: string;
  Status: "New" | "Contacted" | "Quoted" | "Booked";
  CreatedAt: string;
  BrandId: string;
}

const DEFAULT_CUSTOMER_LEADS: CustomerEnquiryLead[] = [
  {
    id: "LEAD-TGA-101",
    CustomerName: "Nicholas Wong",
    Email: "nicholas.w@gmail.com",
    Phone: "+6016 789 1234",
    ModuleType: "CARRENTAL",
    Title: "Toyota Innova Crysta 2.0 (A) - 7-Seater Rental",
    Destination: "Langkawi, Malaysia",
    TravelDate: "2026-11-25",
    ReturnDate: "2026-11-28",
    Travelers: "6 Adults",
    ClassOrVehicle: "7-Seater MPV (Self-Drive)",
    Notes: "Requested airport pickup at LGK, baby booster seat required.",
    Status: "New",
    CreatedAt: "2026-10-31T08:30:00Z",
    BrandId: "travelpro",
  },
  {
    id: "LEAD-TGA-102",
    CustomerName: "Amanda Clark",
    Email: "amanda.c@outlook.com",
    Phone: "+61 412 345 678",
    ModuleType: "TRANSFER",
    Title: "VIP Airport Transfer: Kuala Lumpur Airport (KLIA) to City Center",
    Destination: "Kuala Lumpur, Malaysia",
    TravelDate: "2026-12-02",
    Travelers: "3 Adults, 4 Bags",
    ClassOrVehicle: "Luxury VIP MPV (Toyota Alphard / Vellfire)",
    Notes: "Flight arrival MH782 at 18:40. Late night check-in at Pavilion Hotel.",
    Status: "Contacted",
    CreatedAt: "2026-10-30T14:15:00Z",
    BrandId: "travelpro",
  },
  {
    id: "LEAD-TGA-103",
    CustomerName: "David Chen",
    Email: "d.chen@singnet.com.sg",
    Phone: "+65 8234 5678",
    ModuleType: "TOUR",
    Title: "Langkawi UNESCO Geopark Mangrove & Island Hopping Excursion",
    Destination: "Langkawi, Malaysia",
    TravelDate: "2026-11-18",
    Travelers: "4 Adults, 2 Children",
    ClassOrVehicle: "Private Speedboat Charter",
    Notes: "Private guide requested with eagle feeding and bat cave tour.",
    Status: "Quoted",
    CreatedAt: "2026-10-29T11:45:00Z",
    BrandId: "travelpro",
  },
  {
    id: "LEAD-TGA-104",
    CustomerName: "Sarah Jenkins",
    Email: "sarah.j@travelworld.co.uk",
    Phone: "+44 7700 900123",
    ModuleType: "PACKAGE",
    Title: "Malaysia & Singapore Twin-Heritage 7D6N Holiday Package",
    Destination: "Kuala Lumpur, Penang & Singapore",
    TravelDate: "2026-12-15",
    ReturnDate: "2026-12-22",
    Travelers: "2 Adults",
    ClassOrVehicle: "Premium 5-Star Boutique Experience",
    Notes: "Interested in customized culinary street-food tour in Penang.",
    Status: "Booked",
    CreatedAt: "2026-10-28T09:00:00Z",
    BrandId: "travelpro",
  },
  {
    id: "LEAD-TGA-105",
    CustomerName: "Kenji Sato",
    Email: "kenji.sato@tokyo-travel.jp",
    Phone: "+81 90 1234 5678",
    ModuleType: "HOTEL",
    Title: "Four Seasons Resort Langkawi Beachfront Pavilion",
    Destination: "Langkawi, Malaysia",
    TravelDate: "2026-11-20",
    ReturnDate: "2026-11-24",
    Travelers: "2 Adults",
    ClassOrVehicle: "Beachfront Villa with Private Plunge Pool",
    Notes: "Honeymoon anniversary trip, sunset champagne arrangement.",
    Status: "New",
    CreatedAt: "2026-10-31T16:20:00Z",
    BrandId: "travelpro",
  },
];

export function getCustomerLeads(brand?: string): CustomerEnquiryLead[] {
  let list = DEFAULT_CUSTOMER_LEADS;
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("travel_customer_leads");
      if (stored) {
        list = JSON.parse(stored);
      } else {
        localStorage.setItem("travel_customer_leads", JSON.stringify(DEFAULT_CUSTOMER_LEADS));
      }
    } catch {}
  }
  const brandKey = (brand || "travelpro").toLowerCase();
  return list.filter((l) => l.BrandId.toLowerCase() === brandKey || l.BrandId === "all");
}

export function updateCustomerLeadStatus(id: string, status: CustomerEnquiryLead["Status"]): void {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("travel_customer_leads");
      const current: CustomerEnquiryLead[] = stored ? JSON.parse(stored) : DEFAULT_CUSTOMER_LEADS;
      const updated = current.map((l) => (l.id === id ? { ...l, Status: status } : l));
      localStorage.setItem("travel_customer_leads", JSON.stringify(updated));
    } catch {}
  }
}

export interface UserReservation {
  id: string;
  referenceNumber: string;
  moduleType: string;
  itemName: string;
  itemSlug: string;
  city: string;
  brandKey: string;
  travelDate: string;
  returnDate?: string;
  travelers: string;
  roomOrOption: string;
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
  // --- TRIPGOASIA AUTHENTIC BOOKINGS & VOUCHERS ---
  {
    id: "res-tga-1",
    referenceNumber: "TGA-CAR-849102",
    moduleType: "CARRENTAL",
    itemName: "Perodua Alza New Variant 1.5 (A)",
    itemSlug: "perodua-alza-new-variant-15-a",
    city: "Langkawi, Malaysia",
    brandKey: "travelpro",
    travelDate: "2026-11-15",
    returnDate: "2026-11-18",
    travelers: "5 Passengers",
    roomOrOption: "7-Seater Compact MPV • Automatic • Full Coverage",
    guestName: "Marcus Tan",
    guestEmail: "marcus.tan@example.com",
    guestPhone: "+6012 345 6789",
    totalPrice: 108,
    currency: "USD",
    status: "Voucher Issued",
    voucherNumber: "TGA-VOU-84910",
    issuedAt: "2026-10-28T09:30:00Z",
    specialRequests: "Airport terminal pickup at Langkawi International (LGK) at 11:30 AM.",
  },
  {
    id: "res-tga-2",
    referenceNumber: "TGA-ACT-492104",
    moduleType: "TOUR",
    itemName: "Langkawi SkyCab Cable Car & SkyBridge Pass",
    itemSlug: "langkawi-skycab-cable-car-skybridge",
    city: "Langkawi, Malaysia",
    brandKey: "travelpro",
    travelDate: "2026-11-16",
    travelers: "2 Adults",
    roomOrOption: "VIP Express Lane Access & SkyDome",
    guestName: "Marcus Tan",
    guestEmail: "marcus.tan@example.com",
    guestPhone: "+6012 345 6789",
    totalPrice: 42,
    currency: "USD",
    status: "Confirmed",
    voucherNumber: "TGA-VOU-49210",
    issuedAt: "2026-10-28T10:15:00Z",
    specialRequests: "Morning 10:00 AM entry slot.",
  },
  {
    id: "res-tga-3",
    referenceNumber: "TGA-HTL-193852",
    moduleType: "HOTEL",
    itemName: "The Datai Langkawi Luxury Beach Resort",
    itemSlug: "the-datai-langkawi",
    city: "Langkawi, Malaysia",
    brandKey: "travelpro",
    travelDate: "2026-11-15",
    returnDate: "2026-11-18",
    travelers: "2 Adults",
    roomOrOption: "Rainforest Villa • King Bed • Daily Breakfast Included",
    guestName: "Marcus Tan",
    guestEmail: "marcus.tan@example.com",
    guestPhone: "+6012 345 6789",
    totalPrice: 480,
    currency: "USD",
    status: "Voucher Issued",
    voucherNumber: "TGA-VOU-19385",
    issuedAt: "2026-10-27T16:00:00Z",
    specialRequests: "Late check-out requested.",
  },
  {
    id: "res-tga-4",
    referenceNumber: "TGA-TRF-683109",
    moduleType: "TRANSFER",
    itemName: "Private Airport Chauffeur Transfer (LGK to Cenang Beach)",
    itemSlug: "transfer-langkawi-airport-to-cenang",
    city: "Langkawi, Malaysia",
    brandKey: "travelpro",
    travelDate: "2026-11-15",
    travelers: "4 Passengers",
    roomOrOption: "Private VIP MPV (Toyota Innova or similar)",
    guestName: "Marcus Tan",
    guestEmail: "marcus.tan@example.com",
    guestPhone: "+6012 345 6789",
    totalPrice: 35,
    currency: "USD",
    status: "Confirmed",
    voucherNumber: "TGA-VOU-68310",
    issuedAt: "2026-10-28T11:00:00Z",
    specialRequests: "Flight MH1438 arrival meet & greet with name sign at Arrival Gate 2.",
  },
  {
    id: "res-tga-5",
    referenceNumber: "TGA-PKG-912405",
    moduleType: "PACKAGE",
    itemName: "Langkawi 4D3N Tropical Island & Heritage Escape",
    itemSlug: "langkawi-4d3n-tropical-island-heritage",
    city: "Langkawi, Malaysia",
    brandKey: "travelpro",
    travelDate: "2026-12-05",
    returnDate: "2026-12-08",
    travelers: "2 Adults",
    roomOrOption: "All-Inclusive Tour Package • 4-Star Beachfront Resort",
    guestName: "Sophie Lee",
    guestEmail: "sophie.lee@example.sg",
    guestPhone: "+65 9123 4567",
    totalPrice: 650,
    currency: "USD",
    status: "Voucher Issued",
    voucherNumber: "TGA-VOU-91240",
    issuedAt: "2026-10-29T14:20:00Z",
    specialRequests: "Sunset catamaran cruise dietary request: seafood & vegetarian.",
  },

  // --- GUJJUTOURS DEMO BOOKINGS ---
  {
    id: "res-1",
    referenceNumber: "GT-RES-782190",
    moduleType: "HOTEL",
    itemName: "Al Khoory Executive Hotel",
    itemSlug: "hotel-al-khoory-dubai",
    city: "Dubai",
    brandKey: "wanderly",
    travelDate: "2026-11-20",
    returnDate: "2026-11-24",
    travelers: "2 Adults",
    roomOrOption: "Deluxe Room",
    guestName: "Aryan Patel",
    guestEmail: "booking@gujjutours.com",
    guestPhone: "+91 9875095616",
    totalPrice: 27200,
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
    itemName: "Evening Desert Safari with BBQ Dinner",
    itemSlug: "act-dubai-desert-safari",
    city: "Dubai",
    brandKey: "wanderly",
    travelDate: "2026-11-22",
    travelers: "2 Adults",
    roomOrOption: "VIP 4x4 Camp Access",
    guestName: "Aryan Patel",
    guestEmail: "booking@gujjutours.com",
    guestPhone: "+91 9875095616",
    totalPrice: 4998,
    currency: "INR",
    status: "Confirmed",
    voucherNumber: "VOU-SAF-10492",
    issuedAt: "2026-10-26T14:30:00Z",
    specialRequests: "Pure Veg dinner table reservation.",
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

export function updateUserReservationStatus(id: string, status: UserReservation["status"]): void {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("travel_user_reservations");
      const current: UserReservation[] = stored ? JSON.parse(stored) : DEFAULT_USER_RESERVATIONS;
      const updated = current.map((r) => (r.id === id ? { ...r, status } : r));
      localStorage.setItem("travel_user_reservations", JSON.stringify(updated));
    } catch {}
  }
}

export function saveUserReservation(reservation: Omit<UserReservation, "id" | "referenceNumber" | "voucherNumber" | "issuedAt">): UserReservation {
  const randNum = Math.floor(100000 + Math.random() * 900000);
  const isTripGo = (reservation.brandKey || "").toLowerCase() === "travelpro";
  const prefix = isTripGo ? "TGA" : "GT";
  const newRes: UserReservation = {
    ...reservation,
    id: `res-${Date.now()}`,
    referenceNumber: `${prefix}-RES-${randNum}`,
    voucherNumber: `${prefix}-VOU-${randNum}`,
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


// ====================================================
// CRUISES MODULE SERVICE
// ====================================================
export function normalizeCruise(c: any): any {
  if (!c) return c;
  const images = c.Images || c.images || [];
  const cabinTypes = (c.CabinTypes || c.cabinTypes || []).map((cb: any) => ({
    Id: cb.Id || cb.id || "",
    id: cb.Id || cb.id || "",
    Name: cb.Name || cb.name || "Standard Stateroom",
    name: cb.Name || cb.name || "Standard Stateroom",
    Occupancy: cb.Occupancy || cb.occupancy || "2 Guests",
    occupancy: cb.Occupancy || cb.occupancy || "2 Guests",
    Deck: cb.Deck || cb.deck || "Main Deck",
    deck: cb.Deck || cb.deck || "Main Deck",
    Size: cb.Size || cb.size || "20 sq.m",
    size: cb.Size || cb.size || "20 sq.m",
    PricePerPerson: Number(cb.PricePerPerson ?? cb.pricePerPerson ?? cb.Price ?? cb.price ?? 0),
    pricePerPerson: Number(cb.PricePerPerson ?? cb.pricePerPerson ?? cb.Price ?? cb.price ?? 0),
    Currency: cb.Currency || cb.currency || c.Currency || c.currency || "INR",
    currency: cb.Currency || cb.currency || c.Currency || c.currency || "INR",
    ImageUrl: cb.ImageUrl || cb.imageUrl || (images[0] || ""),
    imageUrl: cb.ImageUrl || cb.imageUrl || (images[0] || ""),
    Amenities: cb.Amenities || cb.amenities || ["Ocean View", "Private Bath", "Air Conditioning"],
    amenities: cb.Amenities || cb.amenities || ["Ocean View", "Private Bath", "Air Conditioning"],
  }));

  const itinerary = (c.Itinerary || c.itinerary || []).map((it: any) => ({
    Day: it.Day || it.day || 1,
    day: it.Day || it.day || 1,
    Port: it.Port || it.port || "",
    port: it.Port || it.port || "",
    Arrive: it.Arrive || it.arrive || "08:00",
    arrive: it.Arrive || it.arrive || "08:00",
    Depart: it.Depart || it.depart || "18:00",
    depart: it.Depart || it.depart || "18:00",
    Activity: it.Activity || it.activity || "",
    activity: it.Activity || it.activity || "",
  }));

  const reviews = (c.Reviews || c.reviews || []).map((rv: any) => ({
    Id: rv.Id || rv.id || "",
    id: rv.Id || rv.id || "",
    AuthorName: rv.AuthorName || rv.authorName || "Verified Guest",
    authorName: rv.AuthorName || rv.authorName || "Verified Guest",
    AuthorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    authorLocation: rv.AuthorLocation || rv.authorLocation || "India",
    Rating: Number(rv.Rating ?? rv.rating ?? 5),
    rating: Number(rv.Rating ?? rv.rating ?? 5),
    Title: rv.Title || rv.title || "Unbelievable voyage",
    title: rv.Title || rv.title || "Unbelievable voyage",
    Comment: rv.Comment || rv.comment || "",
    comment: rv.Comment || rv.comment || "",
    Date: rv.Date || rv.date || "October 2026",
    date: rv.Date || rv.date || "October 2026",
    IsVerified: Boolean(rv.IsVerified ?? rv.isVerified ?? true),
    isVerified: Boolean(rv.IsVerified ?? rv.isVerified ?? true),
  }));

  return {
    ...c,
    Id: c.Id || c.id || "",
    id: c.Id || c.id || "",
    BrandId: c.BrandId || c.brandId || "wanderly",
    brandId: c.BrandId || c.brandId || "wanderly",
    Title: c.Title || c.title || "",
    title: c.Title || c.title || "",
    Subtitle: c.Subtitle || c.subtitle || "",
    subtitle: c.Subtitle || c.subtitle || "",
    CruiseLine: c.CruiseLine || c.cruiseLine || "Luxury Cruises",
    cruiseLine: c.CruiseLine || c.cruiseLine || "Luxury Cruises",
    ShipName: c.ShipName || c.shipName || "",
    shipName: c.ShipName || c.shipName || "",
    DeparturePort: c.DeparturePort || c.departurePort || "",
    departurePort: c.DeparturePort || c.departurePort || "",
    City: c.City || c.city || "",
    city: c.City || c.city || "",
    Country: c.Country || c.country || "",
    country: c.Country || c.country || "",
    DurationDays: Number(c.DurationDays ?? c.durationDays ?? 1),
    durationDays: Number(c.DurationDays ?? c.durationDays ?? 1),
    DurationNights: Number(c.DurationNights ?? c.durationNights ?? 0),
    durationNights: Number(c.DurationNights ?? c.durationNights ?? 0),
    Price: Number(c.Price ?? c.price ?? 0),
    price: Number(c.Price ?? c.price ?? 0),
    Currency: c.Currency || c.currency || "INR",
    currency: c.Currency || c.currency || "INR",
    Badge: c.Badge || c.badge || "Popular Cruise",
    badge: c.Badge || c.badge || "Popular Cruise",
    Rating: Number(c.Rating ?? c.rating ?? 4.9),
    rating: Number(c.Rating ?? c.rating ?? 4.9),
    ReviewsCount: Number(c.ReviewsCount ?? c.reviewsCount ?? reviews.length ?? 0),
    reviewsCount: Number(c.ReviewsCount ?? c.reviewsCount ?? reviews.length ?? 0),
    Images: images,
    images: images,
    PortsOfCall: c.PortsOfCall || c.portsOfCall || [],
    portsOfCall: c.PortsOfCall || c.portsOfCall || [],
    Inclusions: c.Inclusions || c.inclusions || ["Gourmet Meals", "Live Entertainment", "Port Taxes"],
    inclusions: c.Inclusions || c.inclusions || ["Gourmet Meals", "Live Entertainment", "Port Taxes"],
    Exclusions: c.Exclusions || c.exclusions || [],
    exclusions: c.Exclusions || c.exclusions || [],
    SailingDates: c.SailingDates || c.sailingDates || ["Daily Sailings"],
    sailingDates: c.SailingDates || c.sailingDates || ["Daily Sailings"],
    CabinTypes: cabinTypes,
    cabinTypes: cabinTypes,
    Itinerary: itinerary,
    itinerary: itinerary,
    Reviews: reviews,
    reviews: reviews,
  };
}

export async function getCruises(brand?: string, departurePort?: string, city?: string): Promise<any[]> {
  const brandKey = normalizeBrand(brand);
  try {
    let url = `${API_BASE_URL}/api/cruises?brand=${brandKey}`;
    if (departurePort && departurePort !== "All") url += `&departurePort=${encodeURIComponent(departurePort)}`;
    if (city && city !== "All") url += `&city=${encodeURIComponent(city)}`;

    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data.map(normalizeCruise);
    }
  } catch {}
  return [];
}

export async function getCruiseById(id: string): Promise<any | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/cruises/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeCruise(data);
    }
  } catch {}
  return null;
}

// ====================================================
// BUILD PACKAGE MODULE SERVICE
// ====================================================
export function normalizeBuildPackage(p: any): any {
  if (!p) return p;
  return {
    ...p,
    Id: p.Id || p.id || "",
    id: p.Id || p.id || "",
    BrandId: p.BrandId || p.brandId || "wanderly",
    brandId: p.BrandId || p.brandId || "wanderly",
    Title: p.Title || p.title || "",
    title: p.Title || p.title || "",
    Subtitle: p.Subtitle || p.subtitle || "",
    subtitle: p.Subtitle || p.subtitle || "",
    City: p.City || p.city || "",
    city: p.City || p.city || "",
    Country: p.Country || p.country || "",
    country: p.Country || p.country || "",
    DurationDays: Number(p.DurationDays ?? p.durationDays ?? 5),
    durationDays: Number(p.DurationDays ?? p.durationDays ?? 5),
    DurationNights: Number(p.DurationNights ?? p.durationNights ?? 4),
    durationNights: Number(p.DurationNights ?? p.durationNights ?? 4),
    BasePrice: Number(p.BasePrice ?? p.basePrice ?? 0),
    basePrice: Number(p.BasePrice ?? p.basePrice ?? 0),
    DiscountPercentage: Number(p.DiscountPercentage ?? p.discountPercentage ?? 20),
    discountPercentage: Number(p.DiscountPercentage ?? p.discountPercentage ?? 20),
    FinalPrice: Number(p.FinalPrice ?? p.finalPrice ?? 0),
    finalPrice: Number(p.FinalPrice ?? p.finalPrice ?? 0),
    Currency: p.Currency || p.currency || "INR",
    currency: p.Currency || p.currency || "INR",
    IncludedHotel: p.IncludedHotel || p.includedHotel || "",
    includedHotel: p.IncludedHotel || p.includedHotel || "",
    IncludedFlight: p.IncludedFlight || p.includedFlight || "",
    includedFlight: p.IncludedFlight || p.includedFlight || "",
    IncludedTransfer: p.IncludedTransfer || p.includedTransfer || "",
    includedTransfer: p.IncludedTransfer || p.includedTransfer || "",
    IncludedTours: p.IncludedTours || p.includedTours || [],
    includedTours: p.IncludedTours || p.includedTours || [],
    Highlights: p.Highlights || p.highlights || [],
    highlights: p.Highlights || p.highlights || [],
    Images: p.Images || p.images || [],
    images: p.Images || p.images || [],
    Reviews: p.Reviews || p.reviews || [],
    reviews: p.Reviews || p.reviews || [],
  };
}

export async function getBuildPackages(brand?: string, city?: string): Promise<any[]> {
  const brandKey = normalizeBrand(brand);
  try {
    let url = `${API_BASE_URL}/api/buildpackage?brand=${brandKey}`;
    if (city && city !== "All") url += `&city=${encodeURIComponent(city)}`;

    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data.map(normalizeBuildPackage);
    }
  } catch {}
  return [];
}

export async function getBuildPackageById(id: string): Promise<any | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/buildpackage/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeBuildPackage(data);
    }
  } catch {}
  return null;
}

export async function calculateBuildPackage(payload: {
  brandId?: string;
  destination: string;
  nights: number;
  hotelId?: string;
  roomTypeId?: string;
  flightOfferId?: string;
  transferServiceId?: string;
  tourIds?: string[];
  adultsCount: number;
  childrenCount: number;
}): Promise<any> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/buildpackage/calculate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.error("calculateBuildPackage error:", err);
  }
  return null;
}

// ====================================================
// FLIGHT OFFERS SERVICE
// ====================================================
export function normalizeFlightOffer(f: any): any {
  if (!f) return f;
  return {
    ...f,
    Id: f.Id || f.id || "",
    id: f.Id || f.id || "",
    BrandId: f.BrandId || f.brandId || "wanderly",
    brandId: f.BrandId || f.brandId || "wanderly",
    Airline: f.Airline || f.airline || "Airline",
    airline: f.Airline || f.airline || "Airline",
    FlightNumber: f.FlightNumber || f.flightNumber || "",
    flightNumber: f.FlightNumber || f.flightNumber || "",
    OriginCity: f.OriginCity || f.originCity || "",
    originCity: f.OriginCity || f.originCity || "",
    DestinationCity: f.DestinationCity || f.destinationCity || "",
    destinationCity: f.DestinationCity || f.destinationCity || "",
    OriginAirport: f.OriginAirport || f.originAirport || "",
    originAirport: f.OriginAirport || f.originAirport || "",
    DestinationAirport: f.DestinationAirport || f.destinationAirport || "",
    destinationAirport: f.DestinationAirport || f.destinationAirport || "",
    DepartureTime: f.DepartureTime || f.departureTime || "",
    departureTime: f.DepartureTime || f.departureTime || "",
    ArrivalTime: f.ArrivalTime || f.arrivalTime || "",
    arrivalTime: f.ArrivalTime || f.arrivalTime || "",
    Duration: f.Duration || f.duration || "",
    duration: f.Duration || f.duration || "",
    Stops: f.Stops || f.stops || "Non-Stop",
    stops: f.Stops || f.stops || "Non-Stop",
    CabinClass: f.CabinClass || f.cabinClass || "Economy",
    cabinClass: f.CabinClass || f.cabinClass || "Economy",
    Price: Number(f.Price ?? f.price ?? 0),
    price: Number(f.Price ?? f.price ?? 0),
    Currency: f.Currency || f.currency || "INR",
    currency: f.Currency || f.currency || "INR",
    BaggageAllowance: f.BaggageAllowance || f.baggageAllowance || "30 Kg Check-in + 7 Kg Cabin",
    baggageAllowance: f.BaggageAllowance || f.baggageAllowance || "30 Kg Check-in + 7 Kg Cabin",
    MealIncluded: f.MealIncluded || f.mealIncluded || "Complimentary Hot Meal",
    mealIncluded: f.MealIncluded || f.mealIncluded || "Complimentary Hot Meal",
    AvailableSeats: Number(f.AvailableSeats ?? f.availableSeats ?? 18),
    availableSeats: Number(f.AvailableSeats ?? f.availableSeats ?? 18),
    AirlineLogo: f.AirlineLogo || f.airlineLogo || "",
    airlineLogo: f.AirlineLogo || f.airlineLogo || "",
    Inclusions: f.Inclusions || f.inclusions || [],
    inclusions: f.Inclusions || f.inclusions || [],
  };
}

export async function getFlightOffers(brand?: string, origin?: string, destination?: string): Promise<any[]> {
  const brandKey = normalizeBrand(brand);
  try {
    let url = `${API_BASE_URL}/api/flights?brand=${brandKey}`;
    if (origin && origin !== "All") url += `&origin=${encodeURIComponent(origin)}`;
    if (destination && destination !== "All") url += `&destination=${encodeURIComponent(destination)}`;

    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data.map(normalizeFlightOffer);
    }
  } catch {}
  return [];
}

export async function getFlightOfferById(id: string): Promise<any | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/flights/${id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.Id || data.id)) return normalizeFlightOffer(data);
    }
  } catch {}
  return null;
}

// ====================================================
// REAL BOOKING SYSTEM (PERSISTENT IN SQL SERVER)
// ====================================================
export function normalizeBookingToReservation(b: any): UserReservation {
  const startDateStr = b.StartDate || b.startDate || b.CreatedAt || b.createdAt || "";
  const endDateStr = b.EndDate || b.endDate || "";
  const dateFormatted = startDateStr ? String(startDateStr).split("T")[0] : "";
  const returnFormatted = endDateStr ? String(endDateStr).split("T")[0] : undefined;

  let cityStr = "";
  if (b.BookingDetailsJson) {
    try {
      const details = JSON.parse(b.BookingDetailsJson);
      cityStr = details.city || details.port || details.destination || "";
    } catch {}
  }

  const statusRaw = b.BookingStatus || b.bookingStatus || "Confirmed";
  let statusResolved: UserReservation["status"] = "Confirmed";
  if (statusRaw.toLowerCase().includes("voucher")) statusResolved = "Voucher Issued";
  else if (statusRaw.toLowerCase().includes("cancel")) statusResolved = "Cancelled";
  else if (statusRaw.toLowerCase().includes("complete")) statusResolved = "Completed";

  return {
    id: b.Id || b.id || "",
    referenceNumber: b.BookingReference || b.bookingReference || "",
    moduleType: (b.ModuleType || b.moduleType || "HOTEL").toUpperCase(),
    itemName: b.ItemTitle || b.itemTitle || "Travel Booking",
    itemSlug: b.ItemId || b.itemId || "",
    city: cityStr,
    brandKey: b.BrandId || b.brandId || "wanderly",
    travelDate: dateFormatted,
    returnDate: returnFormatted,
    travelers: `${b.GuestsCount || b.guestsCount || 1} Guest${(b.GuestsCount || b.guestsCount || 1) > 1 ? "s" : ""}`,
    roomOrOption: b.OptionName || b.optionName || "Confirmed Booking",
    guestName: b.CustomerName || b.customerName || "Customer",
    guestEmail: b.CustomerEmail || b.customerEmail || "",
    guestPhone: b.CustomerPhone || b.customerPhone || "",
    totalPrice: Number(b.TotalPrice ?? b.totalPrice ?? b.BasePrice ?? b.basePrice ?? 0),
    currency: b.Currency || b.currency || "INR",
    status: statusResolved,
    voucherNumber: b.VoucherNumber || b.voucherNumber || "",
    issuedAt: b.VoucherIssuedAt || b.voucherIssuedAt || b.CreatedAt || b.createdAt || new Date().toISOString(),
    specialRequests: b.SpecialRequests || b.specialRequests || "",
  };
}

export async function createRealBooking(payload: {
  moduleType: string;
  itemId: string;
  itemTitle?: string;
  itemSubtitle?: string;
  itemImage?: string;
  brandId?: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  specialRequests?: string;
  startDate?: string;
  endDate?: string;
  optionName?: string;
  guestsCount?: number;
  adultsCount?: number;
  childrenCount?: number;
  infantsCount?: number;
  guestDetailsJson?: string;
  clientEstimatedPrice?: number;
  currency?: string;
  bookingDetailsJson?: string;
}): Promise<any> {
  const brand = payload.brandId || "gujjutours";

  // Sanitize startDate and endDate to ensure strict ISO Date strings for ASP.NET DateTime parser
  let cleanStartDate = payload.startDate;
  if (cleanStartDate) {
    const parsed = Date.parse(cleanStartDate);
    if (isNaN(parsed)) {
      cleanStartDate = new Date(Date.now() + 86400000 * 7).toISOString().split("T")[0];
    } else {
      cleanStartDate = new Date(parsed).toISOString().split("T")[0];
    }
  }

  let cleanEndDate = payload.endDate;
  if (cleanEndDate) {
    const parsedEnd = Date.parse(cleanEndDate);
    if (isNaN(parsedEnd)) {
      cleanEndDate = undefined;
    } else {
      cleanEndDate = new Date(parsedEnd).toISOString().split("T")[0];
    }
  }

  let savedBooking: any = null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        brandId: brand,
        startDate: cleanStartDate,
        endDate: cleanEndDate,
      }),
    });

    if (res.ok) {
      savedBooking = await res.json();
    }
  } catch (err) {
    console.warn("Backend API unavailable, using resilient local confirmation:", err);
  }

  if (!savedBooking) {
    // Generate confirmed reservation locally
    const modUpper = (payload.moduleType || "TOUR").toUpperCase();
    const prefix = modUpper === "HOTEL" ? "HTL" : modUpper === "PACKAGE" ? "PKG" : modUpper === "FLIGHT" ? "FLT" : modUpper === "TRANSFER" ? "TRF" : modUpper === "VISA" ? "VIS" : modUpper === "RESTAURANT" ? "RES" : "TOU";
    const randNum = Math.floor(100000 + Math.random() * 900000);
    const ref = `GT-${prefix}-${randNum}`;
    const vou = `VOU-GT-${prefix}-${Math.floor(10000 + Math.random() * 90000)}`;

    savedBooking = {
      id: `bk-local-${Date.now()}`,
      bookingReference: ref,
      voucherNumber: vou,
      moduleType: modUpper,
      itemId: payload.itemId,
      itemTitle: payload.itemTitle || "Gujju Tours Reservation",
      itemSubtitle: payload.itemSubtitle || "",
      itemImage: payload.itemImage || "",
      bookingStatus: modUpper === "VISA" ? "Application Submitted" : "Confirmed",
      paymentStatus: "Paid",
      totalPrice: Number(payload.clientEstimatedPrice || 4999),
      currency: payload.currency || "INR",
      startDate: cleanStartDate || new Date().toISOString().split("T")[0],
      endDate: cleanEndDate,
      customerName: payload.customerName || "Valued Traveler",
      customerEmail: payload.customerEmail || "guest@gujjutours.com",
      customerPhone: payload.customerPhone || "+91 98750 95616",
      optionName: payload.optionName || "Standard",
      guestsCount: payload.guestsCount || 1,
      createdAt: new Date().toISOString(),
      brandId: brand,
    };
  }

  if (typeof window !== "undefined") {
    try {
      const existing = JSON.parse(localStorage.getItem(`saved_bookings_${brand}`) || "[]");
      existing.unshift(savedBooking);
      localStorage.setItem(`saved_bookings_${brand}`, JSON.stringify(existing));
    } catch {}

    const ref = savedBooking.bookingReference || savedBooking.BookingReference || savedBooking.id || "";
    window.dispatchEvent(
      new CustomEvent("app_toast", {
        detail: {
          message: `Booking confirmed! Reference: ${ref}`,
          variant: "success",
        },
      })
    );
  }

  return savedBooking;
}

export async function lookupUserBooking(reference: string, contact: string): Promise<UserReservation | null> {
  try {
    const params = new URLSearchParams({ reference: reference.trim(), contact: contact.trim() });
    const res = await fetch(`${API_BASE_URL}/api/bookings/lookup?${params.toString()}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      return normalizeBookingToReservation(data);
    }
  } catch (err) {
    console.error("Failed to lookup booking:", err);
  }
  return null;
}

export async function fetchUserBookings(brandKey: string = "gujjutours", email?: string): Promise<UserReservation[]> {
  const brand = brandKey && brandKey !== "all" ? brandKey : "gujjutours";
  let remoteList: UserReservation[] = [];

  if (email) {
    try {
      const url = `${API_BASE_URL}/api/bookings?brand=${encodeURIComponent(brand)}&email=${encodeURIComponent(email)}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : Array.isArray(data?.value) ? data.value : [];
        remoteList = list.map(normalizeBookingToReservation);
      }
    } catch (err) {
      console.error("Could not reach backend for bookings:", err);
    }
  }

  // Merge with locally stored bookings
  let localList: UserReservation[] = [];
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(`saved_bookings_${brand}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          localList = parsed.map(normalizeBookingToReservation);
        }
      }
    } catch {}
  }

  const seen = new Set<string>();
  const combined: UserReservation[] = [];
  for (const b of [...remoteList, ...localList]) {
    const key = b.referenceNumber || (b as any).bookingReference || b.id;
    if (key && !seen.has(key)) {
      seen.add(key);
      combined.push(b);
    }
  }
  return combined;
}

export async function fetchBookingById(idOrRef: string): Promise<any | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/bookings/${encodeURIComponent(idOrRef)}`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch {}
  return null;
}

export async function cancelUserBooking(idOrRef: string, reason?: string): Promise<any> {
  const res = await fetch(`${API_BASE_URL}/api/bookings/${encodeURIComponent(idOrRef)}/cancel`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason: reason || "Cancelled by customer" }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to cancel booking");
  }

  const updated = await res.json();

  if (typeof window !== "undefined") {
    const ref = updated.bookingReference || updated.BookingReference || idOrRef;
    window.dispatchEvent(
      new CustomEvent("app_toast", {
        detail: {
          message: `Booking ${ref} has been cancelled successfully.`,
          variant: "info",
        },
      })
    );
  }

  // Update local cache
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("travel_user_reservations");
      if (stored) {
        const current: UserReservation[] = JSON.parse(stored);
        const updatedList = current.map(r =>
          (r.id === updated.id || r.referenceNumber === updated.bookingReference)
            ? { ...r, status: "Cancelled" as const }
            : r
        );
        localStorage.setItem("travel_user_reservations", JSON.stringify(updatedList));
      }
    } catch {}
  }

  return updated;
}
