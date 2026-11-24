/**
 * Module Home Types
 * Generated from backend API contract: GET /api/module-home/{module}
 */

export interface SearchFieldOption {
  label: string;
  value: string;
}

export type SearchFieldType =
  | "autocomplete"
  | "select"
  | "date"
  | "dateRange"
  | "time"
  | "occupancy"
  | "nationality"
  | "radio"
  | "checkbox"
  | "chips"
  | "swap";

export interface SearchField {
  key: string;
  name?: string;
  type: SearchFieldType;
  label: string;
  placeholder?: string | null;
  required?: boolean;
  dataSource?: string | null;
  optionsJson?: string | null;
  options?: SearchFieldOption[] | null;
  defaultRule?: string | null;
  minRule?: string | null;
  group?: string | null;
  order?: number;
  swapWith?: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rules?: Record<string, any> | null;
  rulesJson?: string | null;
}

export interface ModuleHomeHero {
  title: string;
  subtitle: string;
  badge?: string | null;
  module?: string;
}

export interface ModuleHomeSearch {
  actionUrl: string;
  fields: SearchField[];
  submitLabel?: string | null;
}

export interface ModuleHomeSection {
  id: string;
  module: string;
  type: string;
  title: string;
  subtitle?: string | null;
  order: number;
  theme?: "plain" | "tinted" | null;
  cardType: string;
  dataSourceEndpoint?: string;
  dataSource: string;
  dataSourceParams?: string | null;
  expandBy?: string | null;
  expandTop?: number | null;
  expandTitleTemplate?: string | null;
  minItems?: number;
  viewAllHref?: string | null;
  filterEndpoint?: string | null;
  isActive: boolean;
}

export interface ModuleFeatureCard {
  id: string;
  module: string;
  icon: string;
  title: string;
  text: string;
  colorToken?: string | null;
  order: number;
}

export interface ModuleLink {
  id: string;
  label: string;
  href: string;
  order: number;
}

export interface ModuleLinkGroup {
  id: string;
  module: string;
  groupTitle?: string;
  title?: string;
  order: number;
  links: ModuleLink[];
}

export interface ModuleBanner {
  id: string;
  module: string;
  imageUrl: string;
  title: string;
  href: string;
  order: number;
  ctaText?: string;
}

export interface ModuleHomeLayout {
  module: string;
  hero: ModuleHomeHero;
  search: ModuleHomeSearch;
  sections: ModuleHomeSection[];
  featureCards: ModuleFeatureCard[];
  linkGroups: ModuleLinkGroup[];
  banners: ModuleBanner[];
}

/* -------------------------------------------------------------------------- */
/* Dynamic Item Shapes for Card Components                                    */
/* -------------------------------------------------------------------------- */

export interface HotelItem {
  id: string;
  name?: string;
  title?: string;
  city?: string;
  country?: string;
  address?: string;
  starRating?: number | string;
  reviewRating?: number;
  reviewsCount?: number;
  pricePerNight?: number;
  price?: number;
  currency?: string;
  priceUnit?: string;
  badge?: string | null;
  images?: string[];
  amenities?: string[];
  dataIssues?: string[];
}

export interface TourItem {
  id: string;
  title: string;
  subtitle?: string;
  city?: string;
  country?: string;
  duration?: string;
  price?: number;
  currency?: string;
  priceUnit?: string;
  rating?: number;
  reviewsCount?: number;
  cancellationPolicy?: string;
  images?: string[];
  category?: string;
  dataIssues?: string[];
}

export interface VehicleItem {
  id: string;
  name?: string;
  title?: string;
  type?: string;
  category?: string;
  passengerCapacity?: number;
  luggageCapacity?: number;
  seats?: number;
  luggage?: number;
  ac?: boolean;
  price?: number;
  startingPrice?: number;
  minimumFare?: number;
  baseRatePerKm?: number;
  currency?: string;
  priceUnit?: string;
  images?: string[];
  image?: string;
  imageUrl?: string;
  features?: string[];
  dataIssues?: string[];
}

export interface RestaurantItem {
  id: string;
  name: string;
  title?: string;
  address?: string;
  cuisine?: string;
  city?: string;
  country?: string;
  price?: number;
  currency?: string;
  priceUnit?: string;
  rating?: number;
  reviewsCount?: number;
  isVeg?: boolean;
  isJainAvailable?: boolean;
  images?: string[];
  dataIssues?: string[];
}

export interface PackageItem {
  id: string;
  title: string;
  subtitle?: string;
  durationDays?: number;
  durationNights?: number;
  price?: number;
  currency?: string;
  priceUnit?: string;
  badge?: string | null;
  rating?: number;
  reviewsCount?: number;
  images?: string[];
  destinations?: string[];
  dataIssues?: string[];
}

export interface VisaItem {
  id: string;
  country?: string;
  countryName?: string;
  title?: string;
  processingTime?: string;
  entryType?: string;
  validity?: string;
  price?: number;
  currency?: string;
  priceUnit?: string;
  flagEmoji?: string;
  badge?: string | null;
  visaTypesCount?: number;
  visaTypes?: unknown[];
  dataIssues?: string[];
}

export interface FlightItem {
  id: string;
  brandId?: string;
  isDemo?: boolean;
  airline: string;
  flightNumber: string;
  originCity: string;
  destinationCity: string;
  originAirport?: string;
  destinationAirport?: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops?: string;
  cabinClass?: string;
  price: number;
  currency?: string;
  priceUnit?: string;
  baggageAllowance?: string;
  mealIncluded?: string;
  availableSeats?: number;
  airlineLogo?: string;
  inclusions?: string[];
  dataIssues?: string[];
}

export interface RouteItem {
  id: string;
  title?: string;
  route?: string;
  origin?: string;
  originCity?: string;
  destination?: string;
  destinationCity?: string;
  from?: string;
  to?: string;
  city?: string;
  country?: string;
  airline?: string;
  vehicleType?: string;
  pickupLocation?: string;
  dropoffLocation?: string;
  distance?: string;
  distanceKm?: number;
  duration?: string;
  durationMinutes?: number;
  price?: number;
  currency?: string;
  priceUnit?: string;
  stops?: string | number;
  flightTracking?: boolean;
  freeCancellation?: boolean;
  meetAndGreet?: boolean;
  tollsIncluded?: boolean;
  freeWaitingMinutes?: number;
  images?: string[];
  vehicleTypes?: Array<{
    id?: string;
    vehicleModel?: string;
    category?: string;
    maxPax?: number;
    maxBags?: number;
    price?: number;
    currency?: string;
    priceUnit?: string;
  }>;
  dataIssues?: string[];
}
