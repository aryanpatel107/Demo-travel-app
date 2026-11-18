export interface ModuleReview {
  Id?: string;
  id?: string;
  AuthorName?: string;
  authorName?: string;
  AuthorLocation?: string;
  authorLocation?: string;
  Rating: number;
  rating?: number;
  Title?: string;
  title?: string;
  Comment?: string;
  comment?: string;
  Date?: string;
  date?: string;
  IsVerified?: boolean;
  isVerified?: boolean;
}

export interface FaqItem {
  Question?: string;
  question?: string;
  Answer?: string;
  answer?: string;
}

export interface RoomType {
  Id?: string;
  Name: string;
  Occupancy: string;
  Bedding: string;
  Size: string;
  PricePerNight: number;
  Currency: string;
  CancellationRule: string;
  Amenities?: string[];
  ImageUrl: string;
}

export interface HotelDetail {
  Id: string;
  Slug?: string;
  id?: string;
  BrandId: string;
  IsDemo: boolean;
  Name: string;
  City: string;
  Country: string;
  StarRating: string;
  PropertyCategory: string;
  Description: string;
  Address: string;
  Latitude: number;
  Longitude: number;
  CheckInTime: string;
  CheckOutTime: string;
  PriceFrom: number;
  Currency: string;
  Rating: number;
  ReviewsCount: number;
  Badge: string;
  Images: string[];
  Amenities: string[];
  Policies: string[];
  RoomTypes: RoomType[];
  Reviews: ModuleReview[];
}

export interface TourItineraryItem {
  TimeSlot: string;
  Title: string;
  Description: string;
}

export interface TourDetail {
  Id: string;
  Slug?: string;
  id?: string;
  BrandId: string;
  IsDemo: boolean;
  Title: string;
  Subtitle: string;
  City: string;
  Country: string;
  Duration: string;
  Price: number;
  Currency: string;
  Category: string;
  Rating: number;
  ReviewsCount: number;
  MeetingPoint: string;
  CancellationPolicy: string;
  Images: string[];
  Highlights: string[];
  Itinerary: TourItineraryItem[];
  Inclusions: string[];
  Exclusions: string[];
  Faqs?: FaqItem[];
  Reviews: ModuleReview[];
}

export interface DayItinerary {
  Day: number;
  Title: string;
  Description: string;
  Meals?: string;
  Hotel?: string;
}

export interface PackageDetail {
  Id: string;
  Slug?: string;
  id?: string;
  BrandId: string;
  IsDemo: boolean;
  Title: string;
  Subtitle: string;
  Duration?: string;
  DurationDays: number;
  DurationNights: number;
  Price: number;
  Currency: string;
  Badge: string;
  Theme?: string;
  Rating: number;
  ReviewsCount: number;
  Destinations: string[];
  Images: string[];
  Highlights?: string[];
  HotelsIncluded: string[];
  HotelCategory?: string;
  MealPlan?: string;
  DayWiseItinerary: DayItinerary[];
  Itinerary?: DayItinerary[] | any[];
  Inclusions: string[];
  Exclusions: string[];
  DepartureDates: string[];
  Terms: string[];
  Reviews: ModuleReview[];
}

export interface TransferLocation {
  name: string;
  city: string;
  code?: string;
  Name?: string;
  City?: string;
  Code?: string;
}

export interface TransferVehicle {
  Id?: string;
  id?: string;
  VehicleModel?: string;
  vehicleModel?: string;
  VehicleType?: string;
  vehicleType?: string;
  Name?: string;
  name?: string;
  Category: string;
  category?: string;
  MaxPax?: number;
  maxPax?: number;
  MaxBags?: number;
  maxBags?: number;
  Capacity?: string | number;
  Luggage?: string | number;
  seats?: number;
  bags?: number;
  Price: number;
  price?: number;
  Currency: string;
  currency?: string;
  ImageUrl: string;
  imageUrl?: string;
  Features?: string[];
  features?: string[];
}

export interface TransferDetail {
  Id: string;
  id?: string;
  Slug?: string;
  slug?: string;
  BrandId: string;
  brandId?: string;
  IsDemo: boolean;
  isDemo?: boolean;
  Title: string;
  title?: string;
  Subtitle?: string;
  subtitle?: string;
  Route: string;
  route?: string;
  TransferType?: "AIRPORT" | "INTERCITY";
  transferType?: "AIRPORT" | "INTERCITY";
  Type?: "AIRPORT" | "INTERCITY";
  type?: "AIRPORT" | "INTERCITY";
  From?: TransferLocation;
  from?: TransferLocation;
  To?: TransferLocation;
  to?: TransferLocation;
  Distance?: string;
  distance?: string;
  Duration?: string;
  duration?: string;
  Price?: number;
  price?: number;
  Currency?: string;
  currency?: string;
  Origin?: string;
  origin?: string;
  Destination?: string;
  destination?: string;
  City: string;
  city?: string;
  Country: string;
  country?: string;
  Badge?: string | null;
  badge?: string | null;
  MeetAndGreet?: boolean;
  meetAndGreet?: boolean;
  FlightTracking?: boolean;
  flightTracking?: boolean;
  FreeWaitingMinutes?: number;
  freeWaitingMinutes?: number;
  TollsIncluded?: boolean;
  tollsIncluded?: boolean;
  DriverLanguages?: string[];
  driverLanguages?: string[];
  Inclusions?: string[];
  inclusions?: string[];
  Exclusions?: string[];
  exclusions?: string[];
  LuggageRules: string;
  luggageRules?: string;
  CancellationPolicy: string;
  cancellationPolicy?: string;
  Rating: number;
  rating?: number;
  ReviewsCount: number;
  reviewsCount?: number;
  Images: string[];
  images?: string[];
  Highlights?: string[];
  highlights?: string[];
  VehicleTypes: TransferVehicle[];
  vehicleTypes?: TransferVehicle[];
  VehicleOptions?: TransferVehicle[];
  vehicleOptions?: TransferVehicle[];
  Faqs?: FaqItem[];
  faqs?: FaqItem[];
  Reviews: ModuleReview[];
  reviews?: ModuleReview[];
}

export interface VisaTypeDetail {
  Id?: string;
  Name: string;
  ProcessingTime: string;
  Fees: number;
  Currency: string;
  Validity: string;
  StayDuration: string;
  EntryType: string;
}

export interface VisaDetail {
  Id: string;
  Slug?: string;
  id?: string;
  BrandId: string;
  IsDemo: boolean;
  Country: string;
  Title: string;
  Description: string;
  HeroImage: string;
  Rating: number;
  SuccessRate: number;
  VisaTypes: VisaTypeDetail[];
  DocumentsRequired: string[];
  Faqs: FaqItem[];
}

export interface CarRentalDetail {
  Id: string;
  Slug?: string;
  id?: string;
  BrandId: string;
  brandId?: string;
  IsDemo: boolean;
  isDemo?: boolean;
  Title: string;
  title?: string;
  Name?: string;
  name?: string;
  Subtitle?: string;
  subtitle?: string;
  Category: string;
  category?: string;
  City: string;
  city?: string;
  Country: string;
  country?: string;
  Location?: string;
  location?: string;
  Seats: number;
  seats?: number;
  Doors: number;
  doors?: number;
  LargeBags?: number;
  largeBags?: number;
  SmallBags?: number;
  smallBags?: number;
  LuggageCapacity?: string;
  Transmission: string;
  transmission?: string;
  FuelType: string;
  fuelType?: string;
  HasAirConditioning?: boolean;
  hasAirConditioning?: boolean;
  AirConditioned?: boolean;
  Mileage?: string;
  mileage?: string;
  PricePerDay?: number;
  pricePerDay?: number;
  DailyPrice?: number;
  Currency: string;
  currency?: string;
  Rating: number;
  rating?: number;
  ReviewsCount: number;
  reviewsCount?: number;
  Badge?: string;
  badge?: string;
  PickupLocations?: string[];
  CancellationPolicy?: string;
  cancellationPolicy?: string;
  SecurityDeposit?: number;
  securityDeposit?: number;
  MinimumAge?: number;
  minimumAge?: number;
  Images: string[];
  images?: string[];
  Features: string[];
  features?: string[];
  Inclusions: string[];
  inclusions?: string[];
  IncludedInsurance?: string[];
  OptionalExtras?: { Name: string; PricePerDay: number }[];
  RentalTerms?: string[];
  Requirements?: string[];
  requirements?: string[];
  Reviews: ModuleReview[];
  reviews?: ModuleReview[];
}

export interface RestaurantDetail {
  Id: string;
  Slug?: string;
  id?: string;
  BrandId: string;
  IsDemo: boolean;
  Name: string;
  Cuisine: string;
  City: string;
  Country: string;
  PriceLevel: string;
  Address: string;
  OpeningHours: string;
  Phone: string;
  Rating: number;
  ReviewsCount: number;
  Images: string[];
  MenuHighlights: string[];
  Features: string[];
  Reviews: ModuleReview[];
}
