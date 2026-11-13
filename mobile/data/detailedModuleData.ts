export interface ModuleReview {
  Id?: string;
  AuthorName: string;
  AuthorLocation: string;
  Rating: number;
  Title: string;
  Comment: string;
  Date: string;
  IsVerified?: boolean;
}

export interface FaqItem {
  Question: string;
  Answer: string;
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

export interface TransferVehicle {
  Id?: string;
  VehicleModel?: string;
  VehicleType?: string;
  Name?: string;
  name?: string;
  Category: string;
  MaxPax?: number;
  MaxBags?: number;
  Capacity?: string | number;
  Luggage?: string | number;
  Price: number;
  Currency: string;
  ImageUrl: string;
  Features?: string[];
}

export interface TransferDetail {
  Id: string;
  Slug?: string;
  BrandId: string;
  IsDemo: boolean;
  Title: string;
  Subtitle?: string;
  Route: string;
  Origin?: string;
  Destination?: string;
  Duration?: string;
  City: string;
  Country: string;
  Badge?: string;
  LuggageRules: string;
  CancellationPolicy: string;
  Rating: number;
  ReviewsCount: number;
  Images: string[];
  Highlights?: string[];
  Inclusions?: string[];
  Exclusions?: string[];
  VehicleTypes: TransferVehicle[];
  Reviews: ModuleReview[];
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
