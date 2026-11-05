/**
 * Complete, verified demo datasets for GujjuTours (wanderly) and TripGoAsia (travelpro).
 * Direct parity with backend SQLite database and real GujjuTours structure.
 */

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

export const DETAILED_HOTELS: HotelDetail[] = [
  {
    "Id": "hotel-al-khoory-dubai",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Al Khoory Executive Hotel",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "StarRating": "4★",
    "PropertyCategory": "Hotel",
    "Description": "Modern executive hotel located on Al Wasl Road, directly opposite the Iranian Hospital. Offers quick access to Dubai World Trade Centre, Downtown Dubai, and Jumeirah Beach. Renowned for warm hospitality and dedicated Pure Veg & Jain breakfast assistance upon request.",
    "Address": "Al Wasl Road, Opposite Iranian Hospital, Al Badaa, Dubai",
    "Latitude": 25.2285,
    "Longitude": 55.2678,
    "CheckInTime": "14:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 6800,
    "Currency": "INR",
    "Rating": 4.8,
    "ReviewsCount": 310,
    "Badge": "Great Value",
    "Images": [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Free High-Speed Wi-Fi",
      "Pure Veg & Jain Meal Support",
      "Rooftop Swimming Pool",
      "Fitness Centre & Sauna",
      "Airport Shuttle Service",
      "24/7 Front Desk"
    ],
    "Policies": [
      "Valid passport required at check-in",
      "Tourism Dirham fee payable directly at the hotel",
      "Non-smoking rooms available"
    ],
    "RoomTypes": [
      {
        "Id": "al-khoory-deluxe",
        "Name": "Deluxe Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King or 2 Twin Beds",
        "Size": "32 sq.m",
        "PricePerNight": 6800,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 48 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
        "Amenities": [
          "City View",
          "Ensuite Marble Bath",
          "Minibar",
          "LED TV"
        ]
      },
      {
        "Id": "al-khoory-executive",
        "Name": "Executive Suite",
        "Occupancy": "2 Adults, 2 Children",
        "Bedding": "1 Super King Bed + Sofa Bed",
        "Size": "52 sq.m",
        "PricePerNight": 10500,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 48 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
        "Amenities": [
          "Living Room Area",
          "Espresso Machine",
          "Club Lounge Access"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Chirag Patel",
        "AuthorLocation": "Ahmedabad, India",
        "Rating": 5,
        "Title": "Exceptional staff and Jain meal care",
        "Comment": "We stayed for 4 nights during our Dubai holiday. The hotel prepared warm Jain breakfast for our family every morning. Truly appreciated!",
        "Date": "October 2026"
      },
      {
        "AuthorName": "Neha Shah",
        "AuthorLocation": "Surat, India",
        "Rating": 4.8,
        "Title": "Very clean and central location",
        "Comment": "Taxis are easily available outside, and Dubai Mall is just 10 minutes away. Rooms are spacious and clean.",
        "Date": "September 2026"
      }
    ]
  },
  {
    "Id": "hotel-intercon-marina",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "InterContinental Dubai Marina",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "StarRating": "5★",
    "PropertyCategory": "5-Star Luxury",
    "Description": "A landmark luxury destination situated in the heart of Dubai Marina. Features sweeping marina and yacht harbour panoramas, award-winning dining, an outdoor infinity pool, and seamless access to JBR The Beach.",
    "Address": "King Salman Bin Abdulaziz Al Saud St, Dubai Marina, Dubai",
    "Latitude": 25.0784,
    "Longitude": 55.1328,
    "CheckInTime": "15:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 18500,
    "Currency": "INR",
    "Rating": 4.9,
    "ReviewsCount": 520,
    "Badge": "5-Star Luxury",
    "Images": [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Outdoor Heated Infinity Pool",
      "Luxury Marina View Spa",
      "Valet Parking Included",
      "Special Diet Menus On Request",
      "Club Lounge Access",
      "High-Speed Wi-Fi"
    ],
    "Policies": [
      "Deposit required at check-in",
      "Children under 12 stay free when using existing bedding"
    ],
    "RoomTypes": [
      {
        "Id": "intercon-classic-marina",
        "Name": "Classic Marina View Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "45 sq.m",
        "PricePerNight": 18500,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 72 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
        "Amenities": [
          "Private Balcony",
          "Marina Canal View",
          "Deep Soaking Tub"
        ]
      },
      {
        "Id": "intercon-one-bedroom",
        "Name": "One-Bedroom Marina Residence",
        "Occupancy": "3 Adults or 2 Adults + 2 Children",
        "Bedding": "1 King Bed + Living Area",
        "Size": "75 sq.m",
        "PricePerNight": 27500,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 72 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
        "Amenities": [
          "Fully Equipped Kitchenette",
          "Washing Machine",
          "Panoramic Balcony"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Bhavin Mehta",
        "AuthorLocation": "Mumbai, India",
        "Rating": 5,
        "Title": "Unbeatable views of Dubai Marina",
        "Comment": "Stunning infinity pool looking right over the yachts. Walkable to Marina Mall and JBR beach. 10/10 service.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-nh-palm",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "NH Collection Dubai The Palm",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "StarRating": "5★",
    "PropertyCategory": "Resort",
    "Description": "Perched on Palm Jumeirah with private beach access and an iconic 50-metre rooftop infinity pool overlooking Dubai Marina skyline and Ain Dubai. Chic rooms and apartments with family-friendly dining.",
    "Address": "Plot no. 220, Palm Jumeirah, Dubai",
    "Latitude": 25.1124,
    "Longitude": 55.139,
    "CheckInTime": "15:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 22000,
    "Currency": "INR",
    "Rating": 4.9,
    "ReviewsCount": 410,
    "Badge": "Top Pick",
    "Images": [
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Rooftop Skyline Infinity Pool",
      "Private Beach Club Access",
      "Kids Club with Activities",
      "Multi-Cuisine Dining Options",
      "Complimentary Valet"
    ],
    "Policies": [
      "Photo ID & Credit card required at check-in"
    ],
    "RoomTypes": [
      {
        "Id": "nh-premium-sea",
        "Name": "Premium Sea View Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "40 sq.m",
        "PricePerNight": 22000,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 48 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Pooja Vora",
        "AuthorLocation": "Rajkot, India",
        "Rating": 5,
        "Title": "The rooftop pool is breathtaking",
        "Comment": "Sunset from the rooftop infinity pool was the highlight of our Dubai trip. Very hospitable staff.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-millennium-mirdif",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Millennium Place Mirdif",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "StarRating": "4★",
    "PropertyCategory": "Hotel",
    "Description": "A vibrant lifestyle hotel located within Mirdif Hills Avenue, facing Mushrif Park. Conveniently connected to Dubai International Airport (DXB) and family recreational parks.",
    "Address": "79th Street, Mirdif Hills Avenue, Dubai",
    "Latitude": 25.215,
    "Longitude": 55.421,
    "CheckInTime": "14:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 7400,
    "Currency": "INR",
    "Rating": 4.8,
    "ReviewsCount": 280,
    "Badge": "Family Friendly",
    "Images": [
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Outdoor Swimming Pool",
      "Fitness Centre",
      "Spa & Wellness",
      "Free Underground Parking",
      "Business Facilities"
    ],
    "Policies": [
      "Pets not allowed",
      "Government photo ID required"
    ],
    "RoomTypes": [
      {
        "Id": "millennium-superior",
        "Name": "Superior Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "34 sq.m",
        "PricePerNight": 7400,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 24 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Kunal Doshi",
        "AuthorLocation": "Vadodara, India",
        "Rating": 4.8,
        "Title": "Peaceful stay near Mushrif park",
        "Comment": "Great value for money, spotless rooms, and quiet atmosphere away from downtown traffic.",
        "Date": "September 2026"
      }
    ]
  },
  {
    "Id": "hotel-millennium-marina",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Millennium Place Marina",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "StarRating": "4★",
    "PropertyCategory": "Hotel",
    "Description": "Steps from the DMCC Metro Station and Dubai Marina Promenade. Features stylish contemporary guest rooms, a sunny pool terrace, and quick access to marina dining and yacht cruises.",
    "Address": "Al Marsa Street, Dubai Marina, Dubai",
    "Latitude": 25.071,
    "Longitude": 55.1415,
    "CheckInTime": "14:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 9800,
    "Currency": "INR",
    "Rating": 4.8,
    "ReviewsCount": 390,
    "Badge": "Metro Connected",
    "Images": [
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "2-Minute Walk to Metro",
      "Outdoor Pool & Sun Deck",
      "24/7 Gym",
      "Coffee Shop & Lounge",
      "Tour Concierge Desk"
    ],
    "Policies": [
      "Free Wi-Fi throughout hotel",
      "Luggage storage available before check-in"
    ],
    "RoomTypes": [
      {
        "Id": "mp-marina-superior",
        "Name": "Superior Marina Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King or 2 Single Beds",
        "Size": "33 sq.m",
        "PricePerNight": 9800,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 48 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Ramesh Joshi",
        "AuthorLocation": "Mumbai, India",
        "Rating": 4.9,
        "Title": "Best location for getting around Dubai",
        "Comment": "Being right next to DMCC metro made traveling to Burj Khalifa and Gold Souk effortless. Excellent staff.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-taj-maldives",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Taj Exotica Resort & Spa",
    "City": "Maldives",
    "Country": "Maldives",
    "StarRating": "5★",
    "PropertyCategory": "Villa",
    "Description": "Luxury private overwater and beach villas spread along one of the largest natural lagoons in the Maldives. Offers personalized butler service, Jiva Grande Spa, and pure vegetarian & Jain gourmet culinary options.",
    "Address": "Emboodhu Finolhu, South Male Atoll, Maldives",
    "Latitude": 4.116,
    "Longitude": 73.533,
    "CheckInTime": "15:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 64000,
    "Currency": "INR",
    "Rating": 5,
    "ReviewsCount": 610,
    "Badge": "Luxury Overwater",
    "Images": [
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Private Lagoon Plunge Pool",
      "Speedboat Transfer (15 Mins from MLE)",
      "Award-Winning Jiva Spa",
      "PADI Dive Centre",
      "Jain Chef Consultation"
    ],
    "Policies": [
      "Combined speedboat transfer mandatory",
      "Green tax included in rates"
    ],
    "RoomTypes": [
      {
        "Id": "taj-lagoon-villa",
        "Name": "Lagoon Villa with Plunge Pool",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "71 sq.m",
        "PricePerNight": 64000,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 7 days before arrival",
        "ImageUrl": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Harsh & Riya Parikh",
        "AuthorLocation": "Ahmedabad, India",
        "Rating": 5,
        "Title": "Pure paradise with outstanding Indian food",
        "Comment": "Chef prepared authentic vegetarian Indian dinners every single night. The turquoise lagoon is unreal.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-leela-goa",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "The Leela Goa Resort",
    "City": "Goa",
    "Country": "India",
    "StarRating": "5★",
    "PropertyCategory": "Resort",
    "Description": "A 75-acre pristine coastal sanctuary blending Portuguese architectural heritage with Vijayanagara palace splendour. Features Mobor Beach access, private lagoons, and a 12-hole golf course.",
    "Address": "Mobor Beach, Cavelossim, South Goa, India",
    "Latitude": 15.158,
    "Longitude": 73.945,
    "CheckInTime": "14:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 24500,
    "Currency": "INR",
    "Rating": 4.9,
    "ReviewsCount": 440,
    "Badge": "Beachfront Oasis",
    "Images": [
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Private Mobor Beach",
      "12-Hole Par 3 Golf Course",
      "Ayurvedic Wellness Spa",
      "Free-form Swimming Pools",
      "Dedicated Veg Dining Pavilion"
    ],
    "Policies": [
      "Government ID mandatory for all guests",
      "Valet parking complimentary"
    ],
    "RoomTypes": [
      {
        "Id": "leela-lagoon-room",
        "Name": "Lagoon Terrace Room",
        "Occupancy": "2 Adults, 1 Child",
        "Bedding": "1 King Bed",
        "Size": "54 sq.m",
        "PricePerNight": 24500,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 48 hrs before arrival",
        "ImageUrl": "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Sanjay Trivedi",
        "AuthorLocation": "Mumbai, India",
        "Rating": 4.9,
        "Title": "Peaceful luxury away from North Goa crowds",
        "Comment": "Immaculate greenery, direct beach access, and delicious vegetarian Gujarati & North Indian breakfast spread.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-lalit-grand-srinagar",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "The Lalit Grand Palace Srinagar",
    "City": "Kashmir",
    "Country": "India",
    "StarRating": "5★",
    "PropertyCategory": "Heritage Hotel",
    "Description": "A historic royal palace overlooking Dal Lake, designed by the Maharaja of Jammu and Kashmir. Encircled by the Himalayas and century-old Chinar trees with regal suites and traditional Kashmiri warmth.",
    "Address": "Gupkar Road, Dal Lake, Srinagar, Kashmir, India",
    "Latitude": 34.075,
    "Longitude": 74.845,
    "CheckInTime": "14:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 28000,
    "Currency": "INR",
    "Rating": 4.9,
    "ReviewsCount": 370,
    "Badge": "Royal Heritage",
    "Images": [
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Dal Lake Panoramic Views",
      "Heated Indoor Swimming Pool",
      "Historic Chinar Lawns",
      "Rejuve The Spa",
      "Custom Veg & Jain Wazwan"
    ],
    "Policies": [
      "Valid photo ID required",
      "Airport transfer available upon request"
    ],
    "RoomTypes": [
      {
        "Id": "lalit-palace-deluxe",
        "Name": "Palace Deluxe Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "42 sq.m",
        "PricePerNight": 28000,
        "Currency": "INR",
        "CancellationRule": "Free cancellation up to 5 days before arrival",
        "ImageUrl": "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Vikram Modi",
        "AuthorLocation": "Surat, India",
        "Rating": 5,
        "Title": "Felt like royalty in Srinagar",
        "Comment": "Sitting under the Chinar trees drinking Kahwa tea facing Dal Lake is an experience our family will never forget.",
        "Date": "September 2026"
      }
    ]
  },
  {
    "Id": "hotel-ayana-bali",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "AYANA Resort & Spa Bali",
    "City": "Bali",
    "Country": "Indonesia",
    "StarRating": "5★",
    "PropertyCategory": "Resort",
    "Description": "A cliff-top sanctuary perched 35 metres above Jimbaran Bay. Home to the world-famous Rock Bar, a 1.3-kilometre secluded coastline, 14 swimming pools, and traditional Balinese luxury villas.",
    "Address": "Karang Mas Estate, Jalan Karang Mas Sejahtera, Jimbaran, Bali, Indonesia",
    "Latitude": -8.7845,
    "Longitude": 115.1584,
    "CheckInTime": "15:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 295,
    "Currency": "USD",
    "Rating": 4.9,
    "ReviewsCount": 890,
    "Badge": "Iconic Clifftop",
    "Images": [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Priority Rock Bar Sunset Access",
      "Thalassotherapy Seawater Pool",
      "Kubu Beach Private Incline",
      "14 Pools & 26 Restaurants",
      "Complimentary Resort Tram"
    ],
    "Policies": [
      "Smart casual dress code at Rock Bar",
      "Passport valid 6 months required"
    ],
    "RoomTypes": [
      {
        "Id": "ayana-ocean-room",
        "Name": "Ocean View Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "48 sq.m",
        "PricePerNight": 295,
        "Currency": "USD",
        "CancellationRule": "Free cancellation up to 72 hrs before arrival",
        "ImageUrl": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "David Kim",
        "AuthorLocation": "Singapore",
        "Rating": 5,
        "Title": "Best sunset spot in all of Asia",
        "Comment": "Rock Bar at AYANA is world class. The cliffside ocean pool and Balinese hospitality made our vacation unforgettable.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-banyan-bangkok",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Banyan Tree Bangkok",
    "City": "Bangkok",
    "Country": "Thailand",
    "StarRating": "5★",
    "PropertyCategory": "Hotel",
    "Description": "An urban sanctuary in Bangkok's central business district on Sathon Road. Famous for its 61st-floor Vertigo open-air rooftop dining and Moon Bar offering 360-degree cityscape vistas.",
    "Address": "21/100 South Sathon Road, Thung Maha Mek, Sathon, Bangkok, Thailand",
    "Latitude": 13.7235,
    "Longitude": 100.5395,
    "CheckInTime": "14:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 175,
    "Currency": "USD",
    "Rating": 4.8,
    "ReviewsCount": 650,
    "Badge": "Rooftop Landmark",
    "Images": [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Vertigo & Moon Bar Rooftop",
      "Holistic Banyan Tree Spa",
      "Outdoor Skyline Swimming Pool",
      "Free Shuttle to BTS Sala Daeng",
      "Executive Club Lounge"
    ],
    "Policies": [
      "Deposit required at check-in",
      "Smart dress code for rooftop venues"
    ],
    "RoomTypes": [
      {
        "Id": "banyan-horizon-room",
        "Name": "Horizon City View Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "45 sq.m",
        "PricePerNight": 175,
        "Currency": "USD",
        "CancellationRule": "Free cancellation up to 48 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Marcus Weber",
        "AuthorLocation": "Sydney, Australia",
        "Rating": 4.9,
        "Title": "Incredible service and rooftop dinner",
        "Comment": "Dining at Vertigo on the 61st floor is a must in Bangkok. The spa treatments are extraordinary.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-marinabay-sands",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Marina Bay Sands Singapore",
    "City": "Singapore",
    "Country": "Singapore",
    "StarRating": "5★",
    "PropertyCategory": "5-Star Luxury",
    "Description": "The iconic integrated resort of Singapore. Features the world's largest rooftop infinity pool on the 57th floor Sands SkyPark, a direct indoor canal mall, and top celebrity chef restaurants.",
    "Address": "10 Bayfront Avenue, Marina Bay, Singapore",
    "Latitude": 1.2834,
    "Longitude": 103.8607,
    "CheckInTime": "15:00",
    "CheckOutTime": "11:00",
    "PriceFrom": 420,
    "Currency": "USD",
    "Rating": 5,
    "ReviewsCount": 1420,
    "Badge": "World Icon",
    "Images": [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "57th Floor SkyPark Infinity Pool",
      "Direct Access to The Shoppes & Gardens by the Bay",
      "ArtScience Museum Access",
      "Over 45 Dining Venues",
      "Banyan Tree Spa"
    ],
    "Policies": [
      "Rooftop pool restricted to registered hotel guests only"
    ],
    "RoomTypes": [
      {
        "Id": "mbs-deluxe-garden",
        "Name": "Deluxe Gardens View Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "39 sq.m",
        "PricePerNight": 420,
        "Currency": "USD",
        "CancellationRule": "Free cancellation up to 4 days before arrival",
        "ImageUrl": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Elena Rostova",
        "AuthorLocation": "London, UK",
        "Rating": 5,
        "Title": "Rooftop infinity pool is legendary",
        "Comment": "Swimming above the clouds at sunset looking over the Singapore financial district was the highlight of our Asia tour.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-keio-tokyo",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Keio Plaza Hotel Tokyo",
    "City": "Tokyo",
    "Country": "Japan",
    "StarRating": "5★",
    "PropertyCategory": "Hotel",
    "Description": "A prestigious skyscraper hotel in Shinjuku, minutes from Shinjuku Station. Offers peaceful Japanese hospitality, traditional tea ceremonies, and direct limousine bus transfers to Narita and Haneda airports.",
    "Address": "2-2-1 Nishi-Shinjuku, Shinjuku-ku, Tokyo, Japan",
    "Latitude": 35.6895,
    "Longitude": 139.6917,
    "CheckInTime": "15:00",
    "CheckOutTime": "11:00",
    "PriceFrom": 240,
    "Currency": "USD",
    "Rating": 4.9,
    "ReviewsCount": 760,
    "Badge": "Shinjuku Central",
    "Images": [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "5-Minute Walk to Shinjuku Station",
      "Airport Limousine Bus Stop",
      "Authentic Sado Tea Room",
      "Sky Panorama Lounge",
      "High-Speed Japanese Bidet Suites"
    ],
    "Policies": [
      "Tokyo Metropolitan accommodation tax applies"
    ],
    "RoomTypes": [
      {
        "Id": "keio-superior-room",
        "Name": "Superior Twin Room",
        "Occupancy": "2 Adults",
        "Bedding": "2 Twin Beds",
        "Size": "33 sq.m",
        "PricePerNight": 240,
        "Currency": "USD",
        "CancellationRule": "Free cancellation up to 48 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Jason Lee",
        "AuthorLocation": "California, USA",
        "Rating": 5,
        "Title": "Best hotel base for exploring Tokyo",
        "Comment": "Shinjuku Station connects to everywhere in Japan. The staff spoke fluent English and helped book our Shinkansen bullet train tickets.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-katathani-phuket",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Katathani Phuket Beach Resort",
    "City": "Phuket",
    "Country": "Thailand",
    "StarRating": "5★",
    "PropertyCategory": "Resort",
    "Description": "A tranquil beachfront retreat resting along 850 metres of Kata Noi Beach. Features 6 pools, 6 beach restaurants, a holistic health spa, and tropical oceanfront coconut groves.",
    "Address": "14 Kata Noi Road, Karon, Muang, Phuket, Thailand",
    "Latitude": 7.802,
    "Longitude": 98.298,
    "CheckInTime": "14:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 165,
    "Currency": "USD",
    "Rating": 4.8,
    "ReviewsCount": 490,
    "Badge": "Direct Beachfront",
    "Images": [
      "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Direct Kata Noi Beach Access",
      "6 Swimming Pools & Kids Splash Pool",
      "Tew Son Spa",
      "Seaside Sunset Dining",
      "Dive & Snorkel Centre"
    ],
    "Policies": [
      "Non-smoking inside rooms"
    ],
    "RoomTypes": [
      {
        "Id": "kata-deluxe-pool",
        "Name": "Deluxe Pool View Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "45 sq.m",
        "PricePerNight": 165,
        "Currency": "USD",
        "CancellationRule": "Free cancellation up to 48 hrs before arrival",
        "ImageUrl": "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Sophie Turner",
        "AuthorLocation": "Melbourne, Australia",
        "Rating": 4.9,
        "Title": "Peaceful paradise in Kata Noi",
        "Comment": "Kata Noi is so much nicer and quieter than Patong. Stepping from our room straight onto golden sands was heaven.",
        "Date": "September 2026"
      }
    ]
  },
  {
    "Id": "hotel-intercon-danang",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "InterContinental Danang Sun Peninsula Resort",
    "City": "Da Nang",
    "Country": "Vietnam",
    "StarRating": "5★",
    "PropertyCategory": "Resort",
    "Description": "A masterpiece designed by architect Bill Bensley, nestled on Monkey Mountain overlooking a private bay. Four levels—Heaven, Sky, Earth, and Coast—connected by a funicular tram.",
    "Address": "Bai Bac, Son Tra Peninsula, Da Nang, Vietnam",
    "Latitude": 16.1215,
    "Longitude": 108.3125,
    "CheckInTime": "15:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 380,
    "Currency": "USD",
    "Rating": 5,
    "ReviewsCount": 430,
    "Badge": "Architectural Marvel",
    "Images": [
      "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Private Sun Peninsula Bay",
      "Nam Tram Hillside Cable Car",
      "HARNN Heritage Spa",
      "La Maison 1888 Michelin Dining",
      "Infinity Ocean Pool"
    ],
    "Policies": [
      "Deposit required at check-in"
    ],
    "RoomTypes": [
      {
        "Id": "danang-resort-classic",
        "Name": "Classic Ocean View Terrace",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "70 sq.m",
        "PricePerNight": 380,
        "Currency": "USD",
        "CancellationRule": "Free cancellation up to 7 days before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Claire Dubois",
        "AuthorLocation": "Paris, France",
        "Rating": 5,
        "Title": "The most breathtaking resort in Southeast Asia",
        "Comment": "Everything from the funicular down to the beach to the wild red-shanked douc monkeys in the trees is magical.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-soneva-fushi",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Soneva Fushi Maldives",
    "City": "Maldives",
    "Country": "Maldives",
    "StarRating": "5★",
    "PropertyCategory": "Villa",
    "Description": "The pioneering eco-luxury sanctuary in the Baa Atoll UNESCO Biosphere Reserve. Expansive jungle villas and water reserves with water slides directly into the Indian Ocean lagoon.",
    "Address": "Kunfunadhoo Island, Baa Atoll, Maldives",
    "Latitude": 5.112,
    "Longitude": 73.078,
    "CheckInTime": "15:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 850,
    "Currency": "USD",
    "Rating": 5,
    "ReviewsCount": 380,
    "Badge": "Eco Luxury",
    "Images": [
      "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Private Lagoon Waterslide",
      "24/7 Dedicated Barefoot Guardian Butler",
      "Astronomical Observatory",
      "Open-Air Cinema Paradiso",
      "Complimentary Chocolate & Ice Cream Rooms"
    ],
    "Policies": [
      "Seaplane transfer arranged by resort from Male"
    ],
    "RoomTypes": [
      {
        "Id": "soneva-water-retreat",
        "Name": "1-Bedroom Water Retreat with Slide",
        "Occupancy": "2 Adults, 2 Children",
        "Bedding": "1 King Bed + Kids Daybed",
        "Size": "585 sq.m",
        "PricePerNight": 850,
        "Currency": "USD",
        "CancellationRule": "Free cancellation up to 14 days before arrival",
        "ImageUrl": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Alexander Wright",
        "AuthorLocation": "London, UK",
        "Rating": 5,
        "Title": "Unrivaled barefoot luxury",
        "Comment": "Sliding from your private sundeck into crystal clear water with manta rays swimming below is an absolute dream.",
        "Date": "October 2026"
      }
    ]
  },
  {
    "Id": "hotel-shangri-la-bangkok",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Shangri-La Bangkok Riverside",
    "City": "Bangkok",
    "Country": "Thailand",
    "StarRating": "5★",
    "PropertyCategory": "Hotel",
    "Description": "A magnificent riverfront sanctuary beside the Chao Phraya River with adjacent access to the Saphan Taksin BTS Skytrain and Sathorn central pier for river cruising.",
    "Address": "89 Soi Wat Suan Plu, Bangrak, Bangkok, Thailand",
    "Latitude": 13.7198,
    "Longitude": 100.5147,
    "CheckInTime": "14:00",
    "CheckOutTime": "12:00",
    "PriceFrom": 190,
    "Currency": "USD",
    "Rating": 4.9,
    "ReviewsCount": 780,
    "Badge": "Riverfront Classic",
    "Images": [
      "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
    ],
    "Amenities": [
      "Direct Chao Phraya River Views",
      "Two Freeform Swimming Pools",
      "CHI The Spa",
      "Direct Skytrain Access",
      "Horizon River Cruise Dinner"
    ],
    "Policies": [
      "Passport check required at front desk"
    ],
    "RoomTypes": [
      {
        "Id": "shangri-deluxe-river",
        "Name": "Deluxe River View Room",
        "Occupancy": "2 Adults",
        "Bedding": "1 King Bed",
        "Size": "44 sq.m",
        "PricePerNight": 190,
        "Currency": "USD",
        "CancellationRule": "Free cancellation up to 48 hrs before check-in",
        "ImageUrl": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80"
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Lucas Tan",
        "AuthorLocation": "Singapore",
        "Rating": 4.9,
        "Title": "Peaceful river view in busy Bangkok",
        "Comment": "Taking the hotel's complimentary shuttle boat to ICONSIAM was super convenient. Breakfast on the riverside terrace was great.",
        "Date": "September 2026"
      }
    ]
  }
];
export const DETAILED_TOURS: TourDetail[] = [
  {
    "Id": "act-dubai-desert-safari",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Premium Evening Desert Safari with BBQ Dinner",
    "Subtitle": "Dune bashing, camel ride, Tanoura show & 100% Pure Veg / Jain meal counter",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "Duration": "6 Hours",
    "Price": 2499,
    "Currency": "INR",
    "Category": "Desert Safari",
    "Rating": 4.9,
    "ReviewsCount": 420,
    "MeetingPoint": "Pick-up from your Dubai hotel in 4x4 Land Cruiser",
    "CancellationPolicy": "Free cancellation up to 24 hours prior to safari pickup time.",
    "Images": [
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Thrilling 4x4 dune bashing in red Lahbab desert",
      "Sunset photography atop golden desert dunes",
      "Camel ride and traditional henna tattooing",
      "Live Tanoura dance and fire acrobatics show",
      "Dedicated Pure Veg & Jain buffet catering counter"
    ],
    "Itinerary": [
      {
        "TimeSlot": "15:00 - 15:30",
        "Title": "Hotel Pick-up",
        "Description": "Pick-up in luxury 4x4 air-conditioned vehicle from your hotel."
      },
      {
        "TimeSlot": "16:15 - 17:15",
        "Title": "Red Dune Bashing & Sandboarding",
        "Description": "Adrenaline-pumping desert driving and sandboarding down slopes."
      },
      {
        "TimeSlot": "17:30 - 18:00",
        "Title": "Sunset Photo Stop & Camel Riding",
        "Description": "Capture photos with desert falcons and short camel ride."
      },
      {
        "TimeSlot": "18:30 - 21:00",
        "Title": "Bedouin Camp & BBQ Dinner",
        "Description": "Buffet dinner with vegetarian/Jain cuisine and live cultural shows."
      },
      {
        "TimeSlot": "21:30 - 22:00",
        "Title": "Hotel Return",
        "Description": "Comfortable drop-off back at your hotel."
      }
    ],
    "Inclusions": [
      "Hotel pickup and drop-off in 4x4",
      "Dune bashing (30 mins)",
      "Unlimited soft drinks and mineral water",
      "Buffet dinner with veg/Jain counters",
      "Cultural dance performances"
    ],
    "Exclusions": [
      "Quad biking / Dune buggy (optional rental)",
      "Alcoholic beverages"
    ],
    "Reviews": [
      {
        "AuthorName": "Pratik Doshi",
        "AuthorLocation": "Surat, India",
        "Rating": 5,
        "Title": "Best Jain meal arrangements in Dubai",
        "Comment": "The driver was courteous and the Jain food at the camp was fresh and warm.",
        "Date": "October 2026",
        "IsVerified": true
      },
      {
        "AuthorName": "Bhavin Shah",
        "AuthorLocation": "Rajkot, India",
        "Rating": 4.8,
        "Title": "Great experience for senior parents",
        "Comment": "Family loved the sunset photos and comfortable 4x4 ride.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-burj-khalifa",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Burj Khalifa: At the Top (Levels 124 & 125)",
    "Subtitle": "World's fastest double-deck elevator & 360-degree views of Dubai skyline",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "Duration": "2 Hours",
    "Price": 3850,
    "Currency": "INR",
    "Category": "City Landmark",
    "Rating": 4.9,
    "ReviewsCount": 890,
    "MeetingPoint": "Dubai Mall Ground Floor, At the Top Ticket Counter",
    "CancellationPolicy": "Free cancellation up to 48 hours in advance.",
    "Images": [
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Ride the high-speed elevator at 10 metres per second",
      "Panoramic views of Arabian Gulf and Dubai desert",
      "High-powered optical telescopes on outdoor observation terrace",
      "Interactive digital floor animation of Dubai's history"
    ],
    "Itinerary": [
      {
        "TimeSlot": "Flexible",
        "Title": "Arrival at Dubai Mall Lower Ground",
        "Description": "Present digital mobile voucher at At the Top ticketing entrance."
      },
      {
        "TimeSlot": "Ascent",
        "Title": "High-Speed Elevator",
        "Description": "Experience the fastest elevator ride with multi-media projection."
      },
      {
        "TimeSlot": "Observation",
        "Title": "Levels 124 & 125 Sightseeing",
        "Description": "Enjoy unobstructed 360-degree open-air city viewing."
      }
    ],
    "Inclusions": [
      "Admission ticket to Levels 124 and 125",
      "Access to high-powered observation telescopes",
      "Complimentary Wi-Fi on viewing decks"
    ],
    "Exclusions": [
      "Level 148 Sky lounge access",
      "Hotel transfers"
    ],
    "Reviews": [
      {
        "AuthorName": "Ketan Parikh",
        "AuthorLocation": "Vadodara, India",
        "Rating": 5,
        "Title": "Spectacular sight from 450 meters up",
        "Comment": "Visited during golden hour. Simply breathtaking.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-goa-catamaran",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Luxury Catamaran Cruise & Dolphin Safari",
    "Subtitle": "Scenic coastal sail along Panaji waters with dolphin sightings and music",
    "City": "Goa",
    "Country": "India",
    "Duration": "3 Hours",
    "Price": 1850,
    "Currency": "INR",
    "Category": "Boat Cruise",
    "Rating": 4.8,
    "ReviewsCount": 240,
    "MeetingPoint": "Captain of Ports Jetty, Panaji, Goa",
    "CancellationPolicy": "Free cancellation up to 24 hours before sail.",
    "Images": [
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Cruising past historic Aguada Fort and Miramar beach",
      "High probability wild dolphin watching in Mandovi bay",
      "Snacks, fresh coconut water, and Goan music on board",
      "Safe catamaran with certified life guards"
    ],
    "Itinerary": [
      {
        "TimeSlot": "09:30",
        "Title": "Boarding at Panaji Jetty",
        "Description": "Welcome drinks and safety briefing by marine crew."
      },
      {
        "TimeSlot": "10:00 - 11:30",
        "Title": "Dolphin Spotting & Coastal Sailing",
        "Description": "Cruising into the Arabian sea where dolphins congregate."
      },
      {
        "TimeSlot": "12:00",
        "Title": "Return to Jetty",
        "Description": "Disembarkation with memories and group photos."
      }
    ],
    "Inclusions": [
      "3-Hour Catamaran sail",
      "Life jackets and safety equipment",
      "Light vegetarian snacks and bottled water"
    ],
    "Exclusions": [
      "Personal watersports (jet ski)",
      "Hotel pickup"
    ],
    "Reviews": [
      {
        "AuthorName": "Deepa Mehta",
        "AuthorLocation": "Mumbai, India",
        "Rating": 4.9,
        "Title": "Saw 6 dolphins close to our boat!",
        "Comment": "Kids loved the music and safe catamaran design.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-udaipur-boat",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Royal Lake Pichola Private Boat Tour & Jagmandir Island",
    "Subtitle": "Glide past the City Palace, Taj Lake Palace, and explore historical Jagmandir",
    "City": "Udaipur",
    "Country": "India",
    "Duration": "2 Hours",
    "Price": 1600,
    "Currency": "INR",
    "Category": "Heritage Excursion",
    "Rating": 4.9,
    "ReviewsCount": 310,
    "MeetingPoint": "Rameshwar Ghat Jetty, City Palace, Udaipur",
    "CancellationPolicy": "Free cancellation up to 24 hours prior to cruise.",
    "Images": [
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Private boat with royal cushions and shaded canopy",
      "Close-up views of City Palace marble facades from water",
      "30-minute stopover at Jagmandir Island Palace",
      "Live commentary on Mewar royal history by certified local guide"
    ],
    "Itinerary": [
      {
        "TimeSlot": "16:30",
        "Title": "Boarding at Rameshwar Ghat",
        "Description": "Life jacket fitting and boarding private royal boat."
      },
      {
        "TimeSlot": "17:00",
        "Title": "Lake Pichola Cruising",
        "Description": "Scenic gliding around Taj Lake Palace during sunset."
      },
      {
        "TimeSlot": "17:45",
        "Title": "Jagmandir Island Visit",
        "Description": "Walk the garden courtyards and marble elephant pavilions."
      },
      {
        "TimeSlot": "18:30",
        "Title": "Return Docking",
        "Description": "Drop-off at City Palace ghat."
      }
    ],
    "Inclusions": [
      "Private boat charter",
      "Jagmandir Island admission fee",
      "Life jackets and professional boat captain"
    ],
    "Exclusions": [
      "City Palace monument entry ticket",
      "Personal photography permits"
    ],
    "Reviews": [
      {
        "AuthorName": "Hitesh Vora",
        "AuthorLocation": "Ahmedabad, India",
        "Rating": 5,
        "Title": "Udaipur is truly the Venice of the East",
        "Comment": "The sunset boat ride was the highlight of our Rajasthan holiday.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "tour-dubai-marina-dhow-cruise",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Dubai Marina Luxury Glass Dhow Cruise & Jain Buffet",
    "Subtitle": "Illuminated evening cruise through Dubai Marina, JBR, and Ain Dubai with live Tanoura",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "Duration": "2 Hours",
    "Price": 1999,
    "Currency": "INR",
    "Category": "Dinner Cruise",
    "Rating": 4.8,
    "ReviewsCount": 390,
    "MeetingPoint": "Dubai Marina Promenade, Pier 7 Yacht Club boarding counter",
    "CancellationPolicy": "Free cancellation up to 12 hours prior to sailing.",
    "Images": [
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Gliding through illuminated Dubai Marina skyline and Ain Dubai",
      "Live Egyptian Tanoura dance and international ambient music",
      "Dedicated Pure Veg & Jain buffet catering counter",
      "Open-air upper deck panoramic photography terrace"
    ],
    "Itinerary": [
      {
        "TimeSlot": "20:00 - 20:30",
        "Title": "Boarding & Welcome Drinks",
        "Description": "Welcome Arabic coffee, dates, and chilled fruit juices."
      },
      {
        "TimeSlot": "20:30 - 22:00",
        "Title": "Marina Scenic Sail & Dinner",
        "Description": "Buffet dining with live entertainment while sailing past Bluewaters Island."
      },
      {
        "TimeSlot": "22:00 - 22:30",
        "Title": "Return to Marina Pier",
        "Description": "Disembarkation with souvenir photos and driver pickup."
      }
    ],
    "Inclusions": [
      "2-hour cruising experience",
      "Buffet dinner with vegetarian/Jain counters",
      "Live Tanoura dance performance",
      "Complimentary mineral water and soft drinks"
    ],
    "Exclusions": [
      "Alcoholic beverages",
      "Personal souvenir purchases"
    ],
    "Reviews": [
      {
        "AuthorName": "Manish Somani",
        "AuthorLocation": "Surat, India",
        "Rating": 4.9,
        "Title": "Clean boat and pure vegetarian food",
        "Comment": "Family had a wonderful relaxing evening on the water.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "tour-kerala-alleppey-houseboat",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Alleppey Backwaters Private Houseboat Day Cruise & Sadhya",
    "Subtitle": "Glide along emerald canals, paddy fields, and tranquil lagoons with fresh vegetarian lunch",
    "City": "Alleppey",
    "Country": "India",
    "Duration": "5 Hours",
    "Price": 3200,
    "Currency": "INR",
    "Category": "Backwater Cruise",
    "Rating": 4.9,
    "ReviewsCount": 280,
    "MeetingPoint": "Finishing Point Jetty, Punnamada, Alleppey",
    "CancellationPolicy": "Free cancellation up to 24 hours prior to departure.",
    "Images": [
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Private traditional Kettuvallam wooden houseboat with crew",
      "Scenic cruise through Vembanad Lake and narrow palm-lined canals",
      "Authentic Kerala vegetarian Sadhya served on fresh banana leaf",
      "Village walk stopover to observe coir making and village life"
    ],
    "Itinerary": [
      {
        "TimeSlot": "11:00",
        "Title": "Boarding & Welcome Coconut Water",
        "Description": "Boarding at Punnamada jetty with tender coconut water."
      },
      {
        "TimeSlot": "11:30 - 13:30",
        "Title": "Backwater Scenic Cruise",
        "Description": "Sailing through open lake and countryside channels."
      },
      {
        "TimeSlot": "13:30 - 14:30",
        "Title": "Traditional Kerala Lunch",
        "Description": "Freshly prepared vegetarian meal by onboard chef."
      },
      {
        "TimeSlot": "14:30 - 16:00",
        "Title": "Canal Village Stop & Return",
        "Description": "Short village stroll and return sail to jetty."
      }
    ],
    "Inclusions": [
      "Exclusive private houseboat for your group",
      "Onboard chef and captain",
      "Traditional Kerala vegetarian lunch and afternoon tea",
      "All fuel and entry permits"
    ],
    "Exclusions": [
      "Transfers to Alleppey jetty",
      "Ayurvedic massage add-ons"
    ],
    "Reviews": [
      {
        "AuthorName": "Rashmi Shah",
        "AuthorLocation": "Ahmedabad, India",
        "Rating": 5,
        "Title": "Absolute peace and tranquility",
        "Comment": "The houseboat crew made sure food had no onion or garlic upon our request.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-bali-nusa-penida",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Nusa Penida Island Speedboat Day Tour & Kelingking Cliff",
    "Subtitle": "T-Rex cliff photography, Broken Beach, Angel's Billabong & Crystal Bay snorkel",
    "City": "Bali",
    "Country": "Indonesia",
    "Duration": "9 Hours",
    "Price": 65,
    "Currency": "USD",
    "Category": "Island Adventure",
    "Rating": 4.9,
    "ReviewsCount": 540,
    "MeetingPoint": "Sanur Harbour Pier 2 or pick-up from Seminyak / Ubud hotel",
    "CancellationPolicy": "Free cancellation up to 24 hours before tour start.",
    "Images": [
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "High-speed return speedboat cruise between Sanur and Nusa Penida",
      "Iconic views of Kelingking 'T-Rex' coastal cliff",
      "Natural infinity pool at Angel's Billabong and Broken Beach rock arch",
      "Snorkeling in Crystal Bay with tropical reef fish and sea turtles"
    ],
    "Itinerary": [
      {
        "TimeSlot": "06:30 - 07:00",
        "Title": "Hotel Pickup",
        "Description": "Transfer to Sanur Harbour in comfortable private van."
      },
      {
        "TimeSlot": "07:30 - 08:15",
        "Title": "Speedboat Crossing",
        "Description": "Scenic boat ride across Badung strait to Nusa Penida."
      },
      {
        "TimeSlot": "09:00 - 12:30",
        "Title": "Kelingking Beach & Broken Beach",
        "Description": "Sightseeing with local private driver and photographer."
      },
      {
        "TimeSlot": "13:00 - 15:30",
        "Title": "Lunch & Crystal Bay Snorkel",
        "Description": "Balinese lunch and reef snorkeling."
      },
      {
        "TimeSlot": "16:30 - 17:30",
        "Title": "Return Speedboat & Hotel Drop-off",
        "Description": "Return to mainland Bali and hotel transfer."
      }
    ],
    "Inclusions": [
      "Return speedboat tickets",
      "Private island transport with air-conditioning",
      "Snorkel gear and life jacket",
      "Buffet lunch with vegetarian options",
      "All island conservation fees"
    ],
    "Exclusions": [
      "Personal alcoholic drinks",
      "Gratuities for local guide"
    ],
    "Reviews": [
      {
        "AuthorName": "David Reynolds",
        "AuthorLocation": "Melbourne, Australia",
        "Rating": 5,
        "Title": "Spectacular viewpoints and smooth logistics",
        "Comment": "Guide took awesome photos at Kelingking cliff.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-bangkok-cruise",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Chao Phraya Princess Luxury Buffet Dinner Cruise",
    "Subtitle": "Glide past illuminated Wat Arun and the Grand Palace with live jazz band",
    "City": "Bangkok",
    "Country": "Thailand",
    "Duration": "2.5 Hours",
    "Price": 42,
    "Currency": "USD",
    "Category": "River Cruise",
    "Rating": 4.8,
    "ReviewsCount": 410,
    "MeetingPoint": "ICONSIAM Pier 4, Charoen Nakhon Rd, Bangkok",
    "CancellationPolicy": "Free cancellation up to 24 hours prior to cruise.",
    "Images": [
      "https://images.unsplash.com/photo-1563492065599-3520f775eeed?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Panoramic views of Wat Arun Temple of Dawn and Rama VIII Bridge lit up",
      "Sumptuous international and authentic Thai buffet dinner with seafood and veg options",
      "Live professional saxophonist and pop jazz singer on board",
      "Open-air upper deck with cooling river breeze"
    ],
    "Itinerary": [
      {
        "TimeSlot": "19:00",
        "Title": "Check-in at ICONSIAM",
        "Description": "Present e-ticket at cruise check-in counter at Pier 4."
      },
      {
        "TimeSlot": "19:30",
        "Title": "Boarding & Welcome Cocktail",
        "Description": "Boarding with welcome drink and escort to reserved table."
      },
      {
        "TimeSlot": "19:45 - 21:45",
        "Title": "Dinner Cruise",
        "Description": "Sailing past royal temples and bridges with live music."
      },
      {
        "TimeSlot": "21:45",
        "Title": "Disembarkation at ICONSIAM",
        "Description": "Docking and return to shore."
      }
    ],
    "Inclusions": [
      "2-Hour Chao Phraya cruise",
      "International & Thai buffet dinner",
      "Welcome fruit mocktail",
      "Live musical performances"
    ],
    "Exclusions": [
      "Hotel pickup and drop-off",
      "Bar drinks (beer, wine)"
    ],
    "Reviews": [
      {
        "AuthorName": "Sophie Martin",
        "AuthorLocation": "Paris, France",
        "Rating": 4.9,
        "Title": "Magical evening seeing Bangkok temples lit up",
        "Comment": "The food variety was excellent and live music made it memorable.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-singapore-night-safari",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Singapore Night Safari Tram Adventure & Animal Presentation",
    "Subtitle": "World's first nocturnal wildlife park with multi-sensory guided tram ride",
    "City": "Singapore",
    "Country": "Singapore",
    "Duration": "3.5 Hours",
    "Price": 55,
    "Currency": "USD",
    "Category": "Wildlife & Nature",
    "Rating": 4.8,
    "ReviewsCount": 670,
    "MeetingPoint": "Mandai Wildlife Reserve, 80 Mandai Lake Rd, Singapore",
    "CancellationPolicy": "Free cancellation up to 48 hours before reserved timeslot.",
    "Images": [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "40-minute open-sided tram ride through 6 geographical night zones",
      "Observe over 900 nocturnal animals in natural rainforest habitats",
      "Creatures of the Night interactive educational presentation",
      "Walk the atmospheric fishing cat and leopard walking trails"
    ],
    "Itinerary": [
      {
        "TimeSlot": "19:15",
        "Title": "Arrival at Mandai Reserve",
        "Description": "Scan mobile barcode directly at park turnstiles."
      },
      {
        "TimeSlot": "19:45 - 20:30",
        "Title": "Night Tram Ride",
        "Description": "Narrated tram ride through Himalayan foothills and Asian riverine forest."
      },
      {
        "TimeSlot": "21:00 - 21:30",
        "Title": "Creatures of the Night Show",
        "Description": "Live demonstration highlighting natural talents of otters, civets, and owls."
      },
      {
        "TimeSlot": "21:30 - 22:30",
        "Title": "Night Walking Trails",
        "Description": "Self-guided walk on illuminated rainforest boardwalks."
      }
    ],
    "Inclusions": [
      "Admission ticket to Night Safari",
      "Unlimited guided tram rides",
      "Access to Creatures of the Night show"
    ],
    "Exclusions": [
      "Hotel pickup and drop-off",
      "Food and retail merchandise"
    ],
    "Reviews": [
      {
        "AuthorName": "Kenji Tanaka",
        "AuthorLocation": "Tokyo, Japan",
        "Rating": 4.8,
        "Title": "Remarkable preservation and animal care",
        "Comment": "A must-visit for wildlife lovers in Singapore.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-tokyo-mt-fuji",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Mount Fuji 5th Station & Lake Kawaguchi Sightseeing Day Trip",
    "Subtitle": "Panoramic mountain vistas, Oshino Hakkai spring ponds & Oishi Park views",
    "City": "Tokyo",
    "Country": "Japan",
    "Duration": "10 Hours",
    "Price": 95,
    "Currency": "USD",
    "Category": "Mountain Scenic",
    "Rating": 4.9,
    "ReviewsCount": 480,
    "MeetingPoint": "Shinjuku Station West Exit, Mode Gakuen Cocoon Tower",
    "CancellationPolicy": "Free cancellation up to 24 hours prior to departure.",
    "Images": [
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Ascend Mount Fuji 5th Station at 2,300 meters above sea level",
      "Pure spring water ponds of UNESCO heritage Oshino Hakkai village",
      "Seasonal flower fields and Fuji reflection at Oishi Park Lake Kawaguchi",
      "Comfortable luxury coach with onboard Wi-Fi and bilingual guide"
    ],
    "Itinerary": [
      {
        "TimeSlot": "08:00",
        "Title": "Departure from Shinjuku",
        "Description": "Boarding luxury touring coach in central Tokyo."
      },
      {
        "TimeSlot": "10:30 - 11:30",
        "Title": "Fuji Subaru Line 5th Station",
        "Description": "Walk the volcanic shrines and cloud-level souvenir shops."
      },
      {
        "TimeSlot": "12:15 - 13:45",
        "Title": "Oshino Hakkai Village & Lunch",
        "Description": "Sample spring water and traditional Japanese soba/udon."
      },
      {
        "TimeSlot": "14:15 - 15:30",
        "Title": "Lake Kawaguchi & Oishi Park",
        "Description": "Stunning lakeside photo stop facing the snow-capped peak."
      },
      {
        "TimeSlot": "18:30",
        "Title": "Return to Shinjuku",
        "Description": "Drop-off at Shinjuku Station."
      }
    ],
    "Inclusions": [
      "Round-trip luxury bus transport from Tokyo",
      "English and Japanese speaking tour guide",
      "Mount Fuji toll road fees",
      "Bottled Japanese green tea"
    ],
    "Exclusions": [
      "Lunch expenses",
      "Personal purchases"
    ],
    "Reviews": [
      {
        "AuthorName": "Liam O'Connor",
        "AuthorLocation": "Dublin, Ireland",
        "Rating": 5,
        "Title": "Perfect weather and crystal clear views of Fuji",
        "Comment": "Guide Ken was knowledgeable and kept the tour running on time.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "tour-phuket-phi-phi-maya-catamaran",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Phi Phi Islands & Maya Bay Luxury Speed Catamaran with Snorkel",
    "Subtitle": "Explore Maya Bay, Pileh Lagoon, Monkey Beach & Bamboo Island with naturalist guide",
    "City": "Phuket",
    "Country": "Thailand",
    "Duration": "8 Hours",
    "Price": 78,
    "Currency": "USD",
    "Category": "Island Excursion",
    "Rating": 4.9,
    "ReviewsCount": 460,
    "MeetingPoint": "Royal Phuket Marina Pier 3 or direct hotel lobby pick-up",
    "CancellationPolicy": "Free cancellation up to 24 hours before tour start.",
    "Images": [
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Cruising on twin-hull high speed catamaran with shaded lounge",
      "Step onto powdery white sands of Maya Bay ('The Beach')",
      "Swim in emerald waters of Pileh Lagoon surrounded by limestone cliffs",
      "Reef snorkeling with parrotfish, clownfish, and sea turtles at Bamboo Island"
    ],
    "Itinerary": [
      {
        "TimeSlot": "07:30 - 08:00",
        "Title": "Hotel Pickup",
        "Description": "Transfer to Royal Phuket Marina lounge with morning snacks."
      },
      {
        "TimeSlot": "09:00 - 12:00",
        "Title": "Maya Bay & Pileh Lagoon",
        "Description": "Scenic cruising, swimming, and iconic beach photography."
      },
      {
        "TimeSlot": "12:30 - 13:30",
        "Title": "Beachside Buffet Lunch",
        "Description": "Fresh Thai and international buffet at Phi Phi Don."
      },
      {
        "TimeSlot": "14:00 - 15:30",
        "Title": "Bamboo Island Snorkeling",
        "Description": "Crystal clear water snorkeling and sunbathing."
      },
      {
        "TimeSlot": "17:00",
        "Title": "Return to Marina",
        "Description": "Drop-off back at your Phuket resort."
      }
    ],
    "Inclusions": [
      "Return hotel transfers",
      "National park entry fees ($12 value included)",
      "Quality snorkel gear and clean mouthpiece",
      "Lunch buffet and fresh tropical fruits"
    ],
    "Exclusions": [
      "Fins rental ($3 optional)",
      "Alcoholic drinks"
    ],
    "Reviews": [
      {
        "AuthorName": "Emma Watson",
        "AuthorLocation": "London, UK",
        "Rating": 5,
        "Title": "Pileh lagoon was paradise on earth",
        "Comment": "Catamaran was smooth and didn't cause any seasickness.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "tour-danang-ba-na-golden-bridge",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Ba Na Hills Cable Car & Golden Giant Hands Bridge Private Tour",
    "Subtitle": "World-record cable car ride, French Village, Fantasy Park, and sunrise views from the Golden Bridge",
    "City": "Da Nang",
    "Country": "Vietnam",
    "Duration": "7 Hours",
    "Price": 68,
    "Currency": "USD",
    "Category": "Mountain Scenic",
    "Rating": 4.8,
    "ReviewsCount": 310,
    "MeetingPoint": "Pick-up from Da Nang city centre or Hoi An hotels",
    "CancellationPolicy": "Free cancellation up to 24 hours prior to tour.",
    "Images": [
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Walk along the 150m-long Golden Bridge held by colossal stone hands",
      "Ride the Guinness World Record longest single-wire cable car system",
      "Explore the romantic French Village and Debay 1923 Wine Cellar",
      "Linh Ung Pagoda and panoramic coastal views of Da Nang bay"
    ],
    "Itinerary": [
      {
        "TimeSlot": "08:00",
        "Title": "Hotel Pickup",
        "Description": "Private air-conditioned car pickup from Da Nang or Hoi An."
      },
      {
        "TimeSlot": "09:00 - 10:30",
        "Title": "Cable Car & Golden Bridge",
        "Description": "Gliding above mountain waterfalls to the Golden Bridge."
      },
      {
        "TimeSlot": "11:00 - 13:00",
        "Title": "French Village & Buffet Lunch",
        "Description": "Lunch at Arapang Restaurant and exploring castle squares."
      },
      {
        "TimeSlot": "13:30 - 15:00",
        "Title": "Linh Ung Pagoda & Flower Gardens",
        "Description": "Visiting 27m high Buddha statue and Le Jardin D'Amour."
      },
      {
        "TimeSlot": "16:00",
        "Title": "Return Transfer",
        "Description": "Comfortable drive back to hotel."
      }
    ],
    "Inclusions": [
      "Private round-trip hotel transfer",
      "All cable car and Ba Na Hills admission tickets",
      "International buffet lunch",
      "English-speaking private tour guide"
    ],
    "Exclusions": [
      "Wax museum admission ($4 optional)",
      "Personal souvenirs"
    ],
    "Reviews": [
      {
        "AuthorName": "Mark Evans",
        "AuthorLocation": "Sydney, Australia",
        "Rating": 4.9,
        "Title": "The bridge looks even better in person",
        "Comment": "Cable car ride over the cloud forest was unforgettable.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
{
  "Id": "tour-dubai-grand",
  "BrandId": "wanderly",
  "IsDemo": true,
  "Title": "Dubai Luxury Skyline & Desert Safari Tour",
  "Subtitle": "Iconic Dubai city architecture, evening red dune safari, BBQ dinner & Jain hospitality",
  "City": "Dubai",
  "Country": "United Arab Emirates",
  "Duration": "2 Days / 1 Night",
  "Price": 34999,
  "Currency": "INR",
  "Category": "Signature Combo Tour",
  "Rating": 4.9,
  "ReviewsCount": 428,
  "MeetingPoint": "Pick-up from major Dubai Downtown & Marina hotels",
  "CancellationPolicy": "Free cancellation up to 48 hours before commencement.",
  "Images": [
    "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80"
  ],
  "Highlights": [
    "Full Dubai skyline sightseeing tour including Burj Khalifa photo stop",
    "Thrilling 4x4 Land Cruiser desert dune bashing & sandboarding",
    "Traditional welcome with Arabic coffee, dates, and henna painting",
    "Live Tanoura and fire dance performances under starry desert sky",
    "100% vegetarian & Jain buffet catering managed by Gujarati culinary team"
  ],
  "Itinerary": [
    {
      "TimeSlot": "Day 1 Morning",
      "Title": "City Highlights & Modern Marvels",
      "Description": "Visit Dubai Frame, Marina Promenade, and Palm Jumeirah."
    },
    {
      "TimeSlot": "Day 1 Afternoon",
      "Title": "Red Dune Safari Pickup",
      "Description": "Luxury 4x4 pickup for desert dune drive and camp festivities."
    },
    {
      "TimeSlot": "Day 2 Morning",
      "Title": "Old Dubai & Gold Souk Walk",
      "Description": "Abra boat ride across Dubai Creek and spice market exploration."
    }
  ],
  "Inclusions": [
    "Private AC transport",
    "Dune safari & BBQ dinner",
    "Guide assistance",
    "Jain meal options"
  ],
  "Exclusions": [
    "Personal shopping expenses",
    "Quad biking optional add-on",
    "Gratuities"
  ],
  "Faqs": [
    {
      "Question": "Is Jain food guaranteed?",
      "Answer": "Yes, our camp has a dedicated Pure Veg & Jain catering counter."
    },
    {
      "Question": "Is hotel pick-up provided?",
      "Answer": "Yes, pick-up is included from all Dubai hotels."
    }
  ],
  "Reviews": [
    {
      "AuthorName": "Bhavik Shah",
      "AuthorLocation": "Ahmedabad",
      "Rating": 5,
      "Title": "Outstanding Dubai Experience",
      "Comment": "Superbly organized safari with proper warm Jain food in the desert! Highly recommended.",
      "Date": "2026-03-12"
    }
  ]
},
{
  "Id": "tour-maldives-paradise",
  "BrandId": "wanderly",
  "IsDemo": true,
  "Title": "Maldives Overwater Paradise & Lagoon Tour",
  "Subtitle": "Catamaran coral reef snorkeling, dolphin cruise, sandbank picnic & crystal waters",
  "City": "Male",
  "Country": "Maldives",
  "Duration": "Full Day (8 Hours)",
  "Price": 68500,
  "Currency": "INR",
  "Category": "Lagoon & Cruise",
  "Rating": 5,
  "ReviewsCount": 310,
  "MeetingPoint": "Speedboat Jetty at Velana International Airport, Male",
  "CancellationPolicy": "Free cancellation up to 72 hours prior to scheduled departure.",
  "Images": [
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
  ],
  "Highlights": [
    "Speedboat cruise through turquoise South Male Atoll lagoons",
    "Guided snorkeling over live coral gardens with sea turtles and stingrays",
    "Exclusive sandbank stop for tropical fruit and vegetarian lunch picnic",
    "Sunset dolphin cruise with high probability pod sightings",
    "High quality snorkeling gear and life vests provided"
  ],
  "Itinerary": [
    {
      "TimeSlot": "09:00 - 10:00",
      "Title": "Speedboat Departure",
      "Description": "Scenic cruise past atolls to private lagoon."
    },
    {
      "TimeSlot": "10:30 - 13:00",
      "Title": "Coral Reef Snorkeling",
      "Description": "Explore vibrant coral gardens with marine guide."
    },
    {
      "TimeSlot": "13:30 - 15:30",
      "Title": "Sandbank Lunch Picnic",
      "Description": "Relax on pristine white sandbank with fresh packed lunch."
    },
    {
      "TimeSlot": "16:00 - 17:30",
      "Title": "Sunset Dolphin Safari",
      "Description": "Watch spinner dolphins in their natural habitat."
    }
  ],
  "Inclusions": [
    "Roundtrip speedboat transfers",
    "Snorkeling equipment",
    "Vegetarian picnic lunch",
    "Dolphin cruise"
  ],
  "Exclusions": [
    "Scuba diving gear",
    "Souvenir underwater photography",
    "Personal tipping"
  ],
  "Faqs": [
    {
      "Question": "Is this suitable for non-swimmers?",
      "Answer": "Yes, our certified lifeguards guide non-swimmers with flotation gear."
    }
  ],
  "Reviews": [
    {
      "AuthorName": "Meera & Ketan Patel",
      "AuthorLocation": "Surat",
      "Rating": 5,
      "Title": "Magical day in the lagoon",
      "Comment": "We saw dozens of dolphins and the water was crystal clear. Unforgettable!",
      "Date": "2026-02-18"
    }
  ]
},
{
  "Id": "tour-kashmir-paradise",
  "BrandId": "wanderly",
  "IsDemo": true,
  "Title": "Kashmir Paradise Valley & Dal Lake Shikara Tour",
  "Subtitle": "Heritage Shikara ride, Nishat & Shalimar Mughal gardens, Hazratbal & Kahwa tea tasting",
  "City": "Srinagar",
  "Country": "India",
  "Duration": "Full Day (7 Hours)",
  "Price": 22999,
  "Currency": "INR",
  "Category": "Heritage & Scenic",
  "Rating": 4.8,
  "ReviewsCount": 524,
  "MeetingPoint": "Dal Lake Ghat No. 7 / Hotel pick-up in Srinagar",
  "CancellationPolicy": "Free cancellation up to 24 hours prior to tour start.",
  "Images": [
    "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
  ],
  "Highlights": [
    "2-Hour private heritage Shikara cruise on serene Dal Lake",
    "Floating post office, vegetable market, and lotus gardens",
    "Guided walk through historic Nishat Bagh & Shalimar Garden",
    "Traditional Kashmiri saffron Kahwa tasting with almonds",
    "Panoramic views of snow-dusted Zabarwan mountain ranges"
  ],
  "Itinerary": [
    {
      "TimeSlot": "09:30 - 11:30",
      "Title": "Dal Lake Shikara Experience",
      "Description": "Gliding on tranquil waters with views of houseboats."
    },
    {
      "TimeSlot": "12:00 - 14:00",
      "Title": "Mughal Terraced Gardens",
      "Description": "Stroll amidst Chinar trees and tiered fountains."
    },
    {
      "TimeSlot": "14:30 - 16:30",
      "Title": "Old Srinagar Crafts & Tea",
      "Description": "Visit local walnut wood and pashmina weavers."
    }
  ],
  "Inclusions": [
    "Private AC vehicle",
    "2-hour Shikara ride",
    "Garden entry fees",
    "Kashmiri Kahwa tea"
  ],
  "Exclusions": [
    "Meals other than tea",
    "Shopping purchases",
    "Driver tips"
  ],
  "Faqs": [
    {
      "Question": "Is this suitable for senior citizens?",
      "Answer": "Yes, relaxed pace with comfortable Shikara seating and easy garden paths."
    }
  ],
  "Reviews": [
    {
      "AuthorName": "Rameshchandra Mehta",
      "AuthorLocation": "Vadodara",
      "Rating": 5,
      "Title": "Pure bliss in Kashmir",
      "Comment": "The Shikara ride in early morning was heaven on earth. Our guide was very courteous.",
      "Date": "2026-04-05"
    }
  ]
},
{
  "Id": "tour-santorini-aegean",
  "BrandId": "wanderly",
  "IsDemo": true,
  "Title": "Santorini Aegean Sunset & Caldera Cruise Tour",
  "Subtitle": "Catamaran sailing past Red Beach, volcanic hot springs, Oia cliffside sunset & Greek dinner",
  "City": "Santorini",
  "Country": "Greece",
  "Duration": "Full Day (8 Hours)",
  "Price": 74999,
  "Currency": "INR",
  "Category": "Catamaran Cruise",
  "Rating": 4.9,
  "ReviewsCount": 388,
  "MeetingPoint": "Ammoudi Bay / Hotel transfer across Santorini",
  "CancellationPolicy": "Free cancellation up to 72 hours before sailing.",
  "Images": [
    "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
  ],
  "Highlights": [
    "Luxury catamaran sailing across the Aegean Caldera waters",
    "Swimming in geothermal volcanic hot springs at Nea Kameni",
    "Scenic views of Red Beach and White Beach cliffs",
    "Freshly prepared Mediterranean vegetarian barbecue onboard",
    "Spectacular Oia sunset view from the sea with chilled refreshments"
  ],
  "Itinerary": [
    {
      "TimeSlot": "13:30 - 14:30",
      "Title": "Hotel Transfer & Embarkation",
      "Description": "Board catamaran at Ammoudi Bay."
    },
    {
      "TimeSlot": "15:00 - 17:30",
      "Title": "Caldera & Hot Springs Swim",
      "Description": "Sail inside the flooded volcanic crater."
    },
    {
      "TimeSlot": "18:00 - 20:00",
      "Title": "Dinner & World-Famous Oia Sunset",
      "Description": "Onboard dinner followed by sunset photography."
    }
  ],
  "Inclusions": [
    "Hotel transfers",
    "Catamaran cruise",
    "Vegetarian BBQ lunch/dinner",
    "Beverages & wine"
  ],
  "Exclusions": [
    "Towels (please bring your own)",
    "Personal expenses"
  ],
  "Faqs": [
    {
      "Question": "Are vegetarian meals available?",
      "Answer": "Yes, Greek salads, stuffed vine leaves, pasta, and grilled vegetables."
    }
  ],
  "Reviews": [
    {
      "AuthorName": "Pooja Vora",
      "AuthorLocation": "Mumbai",
      "Rating": 5,
      "Title": "Best sunset of my life",
      "Comment": "Viewing the sunset over Oia from the catamaran deck was absolutely magical.",
      "Date": "2026-05-14"
    }
  ]
},
{
  "Id": "act-singapore-gardens",
  "BrandId": "wanderly",
  "IsDemo": true,
  "Title": "Gardens by the Bay & Flower Dome Flora Fantasia",
  "Subtitle": "Supertree Grove, Cloud Forest indoor waterfall, Floral Fantasy & illuminated Garden Rhapsody",
  "City": "Singapore",
  "Country": "Singapore",
  "Duration": "4 Hours",
  "Price": 1850,
  "Currency": "INR",
  "Category": "Botanical & Landmark",
  "Rating": 4.9,
  "ReviewsCount": 612,
  "MeetingPoint": "Gardens by the Bay Main Visitor Centre, Singapore",
  "CancellationPolicy": "Free cancellation up to 24 hours prior to visit.",
  "Images": [
    "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1506351421178-63b52a2d15c2?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1200&q=80"
  ],
  "Highlights": [
    "Direct entry tickets to cooled conservatories Flower Dome and Cloud Forest",
    "Witness the world's tallest indoor waterfall cascading 35 meters",
    "Stroll the elevated aerial walkways with views of Marina Bay Sands",
    "Evening Supertree Grove synchronized music and light show"
  ],
  "Itinerary": [
    {
      "TimeSlot": "15:00 - 17:00",
      "Title": "Cloud Forest & Waterfall",
      "Description": "Walk mist-shrouded mountain boardwalks."
    },
    {
      "TimeSlot": "17:15 - 19:00",
      "Title": "Flower Dome Gardens",
      "Description": "Explore seasonal global floral displays."
    },
    {
      "TimeSlot": "19:45 - 20:15",
      "Title": "Garden Rhapsody Light Show",
      "Description": "Spectacular evening lighting of Supertrees."
    }
  ],
  "Inclusions": [
    "Flower Dome ticket",
    "Cloud Forest ticket",
    "Supertree light show access"
  ],
  "Exclusions": [
    "OCBC Skyway bridge ticket",
    "Personal transport"
  ],
  "Faqs": [
    {
      "Question": "Is this wheelchair accessible?",
      "Answer": "Yes, 100% barrier-free walkways and elevators throughout."
    }
  ],
  "Reviews": [
    {
      "AuthorName": "Anand Parekh",
      "AuthorLocation": "Rajkot",
      "Rating": 5,
      "Title": "Architecture meets nature",
      "Comment": "Incredible indoor waterfall and cool climate inside the domes. Kids loved it!",
      "Date": "2026-03-29"
    }
  ]
},
{
  "Id": "act-singapore-sentosa",
  "BrandId": "wanderly",
  "IsDemo": true,
  "Title": "Sentosa Island Cable Car & Universal Studios VIP Pass",
  "Subtitle": "Mount Faber scenic cable car ride, full-day Universal Studios rides & S.E.A. Aquarium",
  "City": "Singapore",
  "Country": "Singapore",
  "Duration": "Full Day (8 Hours)",
  "Price": 4200,
  "Currency": "INR",
  "Category": "Theme Park & Cable Car",
  "Rating": 4.9,
  "ReviewsCount": 480,
  "MeetingPoint": "Mount Faber Cable Car Station / Resort World Sentosa",
  "CancellationPolicy": "Free cancellation up to 24 hours prior to booking.",
  "Images": [
    "https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1506351421178-63b52a2d15c2?auto=format&fit=crop&w=1200&q=80"
  ],
  "Highlights": [
    "Panoramic cable car roundtrip between Mount Faber and Sentosa Island",
    "Full day admission to Universal Studios Singapore with world-class coasters",
    "Access to Transformers The Ride, Battlestar Galactica, and Jurassic Park",
    "Vegetarian Indian meals easily accessible inside the theme park"
  ],
  "Itinerary": [
    {
      "TimeSlot": "10:00 - 10:30",
      "Title": "Scenic Cable Car Crossing",
      "Description": "Soar over Singapore Harbour to Sentosa."
    },
    {
      "TimeSlot": "10:45 - 18:00",
      "Title": "Universal Studios Attractions",
      "Description": "Enjoy 6 themed zones and movie shows."
    }
  ],
  "Inclusions": [
    "Cable Car sky pass",
    "Universal Studios 1-day pass"
  ],
  "Exclusions": [
    "Express queue pass add-on",
    "Food & beverage"
  ],
  "Faqs": [
    {
      "Question": "Is Indian food available in Universal Studios?",
      "Answer": "Yes, Goldilocks and Oasis Spice Cafe serve certified halal and veg options."
    }
  ],
  "Reviews": [
    {
      "AuthorName": "Deepak Doshi",
      "AuthorLocation": "Mumbai",
      "Rating": 5,
      "Title": "Thrilling day for family",
      "Comment": "Cable car views were stunning and Universal Studios rides were top notch.",
      "Date": "2026-02-24"
    }
  ]
},
{
  "Id": "act-bali-ubud-swing",
  "BrandId": "wanderly",
  "IsDemo": true,
  "Title": "Ubud Scenic Jungle Swing & Tegalalang Rice Terraces",
  "Subtitle": "Iconic high jungle swing, UNESCO rice terrace walk, Sacred Monkey Forest & coffee tasting",
  "City": "Bali",
  "Country": "Indonesia",
  "Duration": "5 Hours",
  "Price": 1650,
  "Currency": "INR",
  "Category": "Scenic & Adventure",
  "Rating": 4.9,
  "ReviewsCount": 390,
  "MeetingPoint": "Ubud Palace / Hotel pickup across South Bali and Ubud",
  "CancellationPolicy": "Free cancellation up to 24 hours prior to excursion.",
  "Images": [
    "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80"
  ],
  "Highlights": [
    "Fly over palm trees on the famous Ubud jungle swings with safety harnesses",
    "Trek along ancient Subak irrigation canals of Tegalalang Rice Terraces",
    "Playful photo stops at bird nests and floral arches overlooking valleys",
    "Tasting of 10 herbal teas and traditional Luwak coffee plantation tour"
  ],
  "Itinerary": [
    {
      "TimeSlot": "09:00 - 11:00",
      "Title": "Jungle Swing & Valley Photo Ops",
      "Description": "Safety briefing and swing adventures."
    },
    {
      "TimeSlot": "11:30 - 13:00",
      "Title": "Tegalalang Rice Terraces Walk",
      "Description": "Scenic trek amidst stepped green paddy fields."
    },
    {
      "TimeSlot": "13:30 - 14:30",
      "Title": "Spice Garden & Coffee Tasting",
      "Description": "Sip herbal teas and learn Balinese roasting."
    }
  ],
  "Inclusions": [
    "Jungle swing passes",
    "Rice terrace admission",
    "Tea & coffee tasting flight",
    "Safety equipment"
  ],
  "Exclusions": [
    "Flying dress rental (optional for photography)",
    "Personal lunch"
  ],
  "Faqs": [
    {
      "Question": "Is the swing safe?",
      "Answer": "Yes, equipped with dual steel cables, safety harnesses, and trained marshals."
    }
  ],
  "Reviews": [
    {
      "AuthorName": "Ritu Trivedi",
      "AuthorLocation": "Vadodara",
      "Rating": 5,
      "Title": "Instagram dream come true",
      "Comment": "Breathtaking photos on the swing over the canyon! Highly recommended.",
      "Date": "2026-03-04"
    }
  ]
},
{
  "Id": "act-bali-water-sports",
  "BrandId": "wanderly",
  "IsDemo": true,
  "Title": "Tanjung Benoa Watersports, Parasailing & Jet Ski Package",
  "Subtitle": "Single parasailing, tandem jet ski with instructor, banana boat ride & turtle island boat",
  "City": "Bali",
  "Country": "Indonesia",
  "Duration": "4 Hours",
  "Price": 2200,
  "Currency": "INR",
  "Category": "Watersports & Beach",
  "Rating": 4.8,
  "ReviewsCount": 295,
  "MeetingPoint": "Tanjung Benoa Beach Water Sports Centre, Nusa Dua, Bali",
  "CancellationPolicy": "Free cancellation up to 24 hours prior to activity.",
  "Images": [
    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80"
  ],
  "Highlights": [
    "High altitude parasailing adventure over azure Benoa coastline",
    "Wave-cutting jet ski ride guided by experienced safety captains",
    "Bouncing banana boat ride through tropical turquoise waters",
    "Shower facilities, lockers, and lifejackets fully provided"
  ],
  "Itinerary": [
    {
      "TimeSlot": "09:30 - 10:00",
      "Title": "Arrival & Equipment Fitting",
      "Description": "Locker assignment and safety briefing."
    },
    {
      "TimeSlot": "10:15 - 12:30",
      "Title": "3-Activity Watersports Circuit",
      "Description": "Parasailing, Jet Ski, and Banana Boat."
    }
  ],
  "Inclusions": [
    "Parasailing ride",
    "Jet Ski with captain",
    "Banana Boat ride",
    "Locker and shower"
  ],
  "Exclusions": [
    "Underwater sea walker (available as on-site upgrade)",
    "Towels"
  ],
  "Faqs": [
    {
      "Question": "Is swimming required?",
      "Answer": "No, US Coast Guard approved life jackets are mandatory and guides accompany you."
    }
  ],
  "Reviews": [
    {
      "AuthorName": "Harshil Sanghvi",
      "AuthorLocation": "Surat",
      "Rating": 5,
      "Title": "Super thrilling watersports!",
      "Comment": "Parasailing was so smooth and the view of Bali coastline was unforgettable.",
      "Date": "2026-04-18"
    }
  ]
  },
  {
    "Id": "act-langkawi-mangrove",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Mangrove Tour Langkawi - Explore Kilim Geoforest Park by Boat",
    "Subtitle": "UNESCO Geopark cave discoveries, eagle watching & bat sanctuary",
    "City": "Langkawi",
    "Country": "Malaysia",
    "Duration": "4 Hours",
    "Price": 35,
    "Currency": "USD",
    "Category": "Nature & Wildlife",
    "Rating": 4.9,
    "ReviewsCount": 520,
    "MeetingPoint": "Kilim River Tourism Jetty or Hotel Lobby Pickup",
    "CancellationPolicy": "Free cancellation up to 24 hours prior to departure.",
    "Images": [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Scenic cruise through ancient limestone canals of Kilim Karst Geoforest",
      "Watch wild Brahminy kites and white-bellied sea eagles diving for food",
      "Explore Gua Kelawar (Bat Cave) and walk along the elevated wooden boardwalk",
      "Visit a floating fish farm with stingray feeding and lunch"
    ],
    "Itinerary": [
      {
        "TimeSlot": "09:00 AM",
        "Title": "Hotel Departure & Kilim Jetty Embarkation",
        "Description": "Board your covered speedboat at the Kilim River Jetty and enter the mangrove estuary."
      },
      {
        "TimeSlot": "10:00 AM",
        "Title": "Bat Cave & Crocodile Cave Exploration",
        "Description": "Walk with flashlights through millions-year-old stalactites and slumbering fruit bats."
      },
      {
        "TimeSlot": "11:15 AM",
        "Title": "Eagle Watching & Open Sea Canal",
        "Description": "Spectacular views of eagles swooping over the calm emerald waters."
      },
      {
        "TimeSlot": "12:30 PM",
        "Title": "Floating Fish Farm & Return Transfer",
        "Description": "Hands-on marine life experience followed by scenic cruise back to jetty."
      }
    ],
    "Inclusions": [
      "Experienced local licensed boatman and guide",
      "Life jackets and safety equipment",
      "Bat cave flashlight usage and entrance fee",
      "Bottled drinking water"
    ],
    "Exclusions": [
      "Gratuities for boat crew",
      "Personal meals & snacks at floating restaurant"
    ],
    "Reviews": [
      {
        "AuthorName": "Liam O'Connor",
        "AuthorLocation": "Dublin, Ireland",
        "Rating": 5,
        "Title": "Highlight of Langkawi!",
        "Comment": "Seeing dozens of eagles swoop right over the boat was unforgettable. Very professional.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-langkawi-atv",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "ATV Adventure Ride Langkawi - Jungle & Waterfall Trails",
    "Subtitle": "Exciting off-road ride across rainforests, paddy fields & hidden streams",
    "City": "Langkawi",
    "Country": "Malaysia",
    "Duration": "2 Hours",
    "Price": 52,
    "Currency": "USD",
    "Category": "Adventure",
    "Rating": 4.8,
    "ReviewsCount": 340,
    "MeetingPoint": "Langkawi Adventure Park Basecamp",
    "CancellationPolicy": "Free cancellation up to 12 hours before ride.",
    "Images": [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "High-torque 4x4 automatic quad bike suitable for beginners and experts",
      "Cross shallow river streams, dense jungle dirt trails, and rubber plantations",
      "Refreshing swim stop at a private jungle waterfall pool",
      "Safety briefing and helmet gear included"
    ],
    "Itinerary": [
      {
        "TimeSlot": "Slot 1: 10:00 AM / Slot 2: 02:30 PM",
        "Title": "Safety Briefing & Test Circuit",
        "Description": "Get fitted with helmet, goggles, and learn throttle / brake control on practice track."
      },
      {
        "TimeSlot": "Track Ride",
        "Title": "Rainforest Ascent & Water Crossing",
        "Description": "Follow your guide through muddy turns, paddy fields, and mountain foothills."
      }
    ],
    "Inclusions": [
      "ATV 4x4 automatic rental & fuel",
      "Safety helmet and eye protection",
      "Experienced marshal escort",
      "Cold bottled water"
    ],
    "Exclusions": [
      "Hotel roundtrip transfers (available for small surcharge)",
      "Bandana / mud mask (available for purchase)"
    ],
    "Reviews": []
  },
  {
    "Id": "act-kl-bird-park",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "KL Bird Park Admission Ticket with One Way Transfer",
    "Subtitle": "World's largest free-flight walk-in aviary in Lake Gardens",
    "City": "Kuala Lumpur",
    "Country": "Malaysia",
    "Duration": "3 Hours",
    "Price": 25,
    "Currency": "USD",
    "Category": "Family & Nature",
    "Rating": 4.7,
    "ReviewsCount": 410,
    "MeetingPoint": "Hotel Lobby Pickup in KLCC or Bukit Bintang",
    "CancellationPolicy": "Non-refundable e-ticket once issued.",
    "Images": [
      "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Over 20 acres of lush free-flight netting enclosing 3,000 birds",
      "Flamingos, peacocks, hornbills, and macaws roaming freely along walking paths",
      "Daily bird educational shows at the amphitheater",
      "Convenient one-way morning transfer included"
    ],
    "Itinerary": [
      {
        "TimeSlot": "09:30 AM",
        "Title": "Hotel Pickup",
        "Description": "Air-conditioned transfer from your downtown Kuala Lumpur hotel to the Lake Gardens entrance."
      },
      {
        "TimeSlot": "10:00 AM - 01:00 PM",
        "Title": "Self-Guided Walk-In Aviary Exploration",
        "Description": "Walk through Zone 1 to Zone 4, feed the lories at World of Parrots, and watch the 12:30 PM Bird Show."
      }
    ],
    "Inclusions": [
      "Direct entry skip-the-line e-ticket",
      "One-way hotel pickup in city center"
    ],
    "Exclusions": [
      "Return transfer",
      "Bird food packets for interactive feeding"
    ],
    "Reviews": []
  },
  {
    "Id": "act-genting-snow-world",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Snow World Theme Park Ticket in Genting Highlands",
    "Subtitle": "Sub-zero winter wonderland at 6,000 ft above sea level",
    "City": "Genting Highlands",
    "Country": "Malaysia",
    "Duration": "2 Hours",
    "Price": 20,
    "Currency": "USD",
    "Category": "Theme Park",
    "Rating": 4.7,
    "ReviewsCount": 290,
    "MeetingPoint": "Level 2, SkyAvenue Mall, Resorts World Genting",
    "CancellationPolicy": "Free reschedule up to 24 hours prior.",
    "Images": [
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "-5°C sub-zero indoor European alpine village",
      "Exciting toboggan snow slide and snow play castle",
      "Winter jacket and boots included free of charge with every ticket",
      "Located inside the vibrant SkyAvenue shopping & dining hub"
    ],
    "Itinerary": [
      {
        "TimeSlot": "Session Entry",
        "Title": "Thermal Gearing & Entry",
        "Description": "Collect your sanitized winter jacket and snow boots at the locker area before entering the airlock."
      },
      {
        "TimeSlot": "Alpine Village Play",
        "Title": "Toboggan Rides & Photo Village",
        "Description": "Experience authentic falling snow, ice slide runs, and European chalets."
      }
    ],
    "Inclusions": [
      "Admission ticket for designated session",
      "Rental of warm jacket and snow boots"
    ],
    "Exclusions": [
      "Gloves & beanie (available at retail counter)",
      "Locker rental"
    ],
    "Reviews": []
  },
{
    "Id": "act-langkawi-cable-car",
    "Slug": "act-langkawi-cable-car",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Langkawi SkyCab Cable Car & SkyBridge VIP Express",
    "Subtitle": "Ride the steepest cable car in the world up Mt. Machinchang with SkyDome, SkyRex & 3D Art Museum",
    "City": "Langkawi",
    "Country": "Malaysia",
    "Duration": "4 Hours",
    "Price": 22,
    "Currency": "USD",
    "Category": "Sightseeing & Observation",
    "Rating": 4.9,
    "ReviewsCount": 680,
    "MeetingPoint": "Panorama Langkawi, Teluk Burau, Langkawi",
    "CancellationPolicy": "Free cancellation up to 24 hours in advance for a full refund.",
    "Images": [
      "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Ascend 708 meters above sea level to the Top Station of Mount Machinchang",
      "Walk the curved curved pedestrian cable-stayed SkyBridge over ancient jungle canopies",
      "Includes entry to SkyDome 360-degree cinema, SkyRex 4D simulator & 3D Interactive Art Museum",
      "Breathtaking 360° views across the Andaman Sea and Southern Thailand islands"
    ],
    "Itinerary": [
      {
        "TimeSlot": "09:30 AM",
        "Title": "Arrival at Oriental Village & Fast-Track Ticket Check",
        "Description": "Present your TripGoAsia mobile voucher at the VIP counter at Oriental Village."
      },
      {
        "TimeSlot": "10:00 AM",
        "Title": "SkyCab Gondola Ascent to Middle & Top Stations",
        "Description": "Soar over 550-million-year-old rainforest trees on the world's steepest gradient cable car."
      },
      {
        "TimeSlot": "11:00 AM",
        "Title": "SkyBridge Walk & Panoramic Observation Decks",
        "Description": "Walk on the suspension bridge suspended between two mountain peaks with glass viewing portals."
      },
      {
        "TimeSlot": "12:30 PM",
        "Title": "SkyDome, SkyRex & 3D Art Gallery Exploration",
        "Description": "Immerse in interactive photo illusions and 4D dinosaur ride before returning down."
      }
    ],
    "Inclusions": [
      "Standard SkyCab Gondola return ticket",
      "SkyBridge entry ticket",
      "SkyDome admission",
      "SkyRex 4D simulator experience",
      "3D Interactive Art Museum admission",
      "All government and local tourist taxes"
    ],
    "Exclusions": [
      "Glass Bottom or VIP Gondola surcharge (optional upgrade on site)",
      "Hotel roundtrip transfers (can be added as add-on)",
      "Food and beverage"
    ],
    "Faqs": [
      {
        "Question": "What is the best time of day to ride the SkyCab?",
        "Answer": "Morning (9:30 AM to 11:30 AM) offers the clearest weather and visibility across to Thailand before afternoon tropical clouds form."
      },
      {
        "Question": "Is the SkyBridge suitable for children and seniors?",
        "Answer": "Yes, access via the SkyGlide inclined elevator makes reaching the bridge accessible for all age groups."
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Darren Teo",
        "AuthorLocation": "Singapore",
        "Rating": 5,
        "Title": "Unbeatable views and zero queue with voucher",
        "Comment": "Redeeming our TripGoAsia tickets was completely painless. The view from the SkyBridge was breathtaking.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-langkawi-sunset-cruise",
    "Slug": "act-langkawi-sunset-cruise",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Langkawi Sunset Dinner Cruise with Saltwater Jacuzzi Net",
    "Subtitle": "Sail into the Andaman sunset with open-bar drinks, BBQ seafood buffet, music & seawater spa netting",
    "City": "Langkawi",
    "Country": "Malaysia",
    "Duration": "3.5 Hours",
    "Price": 48,
    "Currency": "USD",
    "Category": "Sunset Cruise & Dining",
    "Rating": 4.9,
    "ReviewsCount": 510,
    "MeetingPoint": "Resorts World Langkawi Marina, Tanjung Malie",
    "CancellationPolicy": "Free cancellation up to 24 hours prior to departure.",
    "Images": [
      "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Romantic 3.5-hour sunset sail past Langkawi's 99 limestone islands",
      "Soak in the famous Saltwater Jacuzzi Net trailing gently behind the catamaran",
      "Sumptuous BBQ dinner buffet featuring fresh satay, grilled prawns, fish & tropical fruit",
      "Complimentary free-flow beer, wine, cocktails, juices and soft drinks throughout the cruise"
    ],
    "Itinerary": [
      {
        "TimeSlot": "04:30 PM",
        "Title": "Marina Boarding & Welcome Tropical Cocktail",
        "Description": "Embark at Resorts World Marina with safety briefing and welcome cocktail."
      },
      {
        "TimeSlot": "05:15 PM",
        "Title": "Island Cruising & Saltwater Jacuzzi Net Session",
        "Description": "Jump into the ocean spa net with a cold drink as the yacht glides through the calm sea."
      },
      {
        "TimeSlot": "06:30 PM",
        "Title": "Sunset BBQ Seafood Buffet & Music",
        "Description": "Feast on gourmet BBQ dishes as the sun sets over the Andaman horizon."
      },
      {
        "TimeSlot": "08:00 PM",
        "Title": "Return Docking at Marina",
        "Description": "Disembark under the starry night sky with unforgettable memories."
      }
    ],
    "Inclusions": [
      "3.5-hour catamaran yacht cruise",
      "Barbecue dinner buffet (halal and vegetarian options)",
      "Free-flow open bar (beer, wine, cocktails, juices, soft drinks)",
      "Saltwater Jacuzzi Net experience & life vests",
      "Onboard music and sound system",
      "Hotel pickup/dropoff in Cenang & Tengah areas"
    ],
    "Exclusions": [
      "Towels (please bring your own beach towel)",
      "Transfers outside Cenang/Kuah zones"
    ],
    "Faqs": [
      {
        "Question": "What should I wear?",
        "Answer": "Swimwear under light casual clothes, flip-flops, and bring a change of dry clothes and sunglasses."
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Chloe & Sam",
        "AuthorLocation": "London, UK",
        "Rating": 5,
        "Title": "The highlight of our Malaysia holiday",
        "Comment": "Floating in the jacuzzi net with a drink watching the orange sun dip behind the islands was pure magic.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-langkawi-island-hopping",
    "Slug": "act-langkawi-island-hopping",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Langkawi Island Hopping Speedboat Tour & Pregnant Maiden Lake",
    "Subtitle": "Speedboat adventure to Dayang Bunting Marble Lake, Singa Besar wild eagle watching & Beras Basah beach",
    "City": "Langkawi",
    "Country": "Malaysia",
    "Duration": "4 Hours",
    "Price": 16,
    "Currency": "USD",
    "Category": "Island Tour & Boat Safari",
    "Rating": 4.8,
    "ReviewsCount": 740,
    "MeetingPoint": "Teluk Baru Jetty, Pantai Tengah, Langkawi",
    "CancellationPolicy": "Free cancellation up to 24 hours before tour start.",
    "Images": [
      "https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "Speedboat cruise across the turquoise southern archipelago of Langkawi",
      "Swim in the mythical freshwater lake on Pulau Dayang Bunting (Lake of the Pregnant Maiden)",
      "Witness majestic Brahminy Kite and White-Bellied Sea Eagles swooping for food at Singa Besar",
      "Relax on the powdery white sand and snorkel at Pulau Beras Basah"
    ],
    "Itinerary": [
      {
        "TimeSlot": "09:00 AM",
        "Title": "Jetty Departure & Island Speedboat Ride",
        "Description": "Board your motorized speedboat at Teluk Baru Jetty."
      },
      {
        "TimeSlot": "09:30 AM",
        "Title": "Pulau Dayang Bunting (Lake of the Pregnant Maiden)",
        "Description": "Walk through the rainforest boardwalk to swim and paddle boat in the scenic freshwater lake."
      },
      {
        "TimeSlot": "11:00 AM",
        "Title": "Pulau Singa Besar Eagle Watching",
        "Description": "Watch dozens of wild eagles dive and feast alongside your boat."
      },
      {
        "TimeSlot": "11:45 AM",
        "Title": "Pulau Beras Basah Beach Relaxation",
        "Description": "Swim in crystal clear shallow waters and unwind under shaded palm trees."
      },
      {
        "TimeSlot": "01:00 PM",
        "Title": "Return to Teluk Baru Jetty",
        "Description": "Speedboat ride back to mainland Langkawi."
      }
    ],
    "Inclusions": [
      "Roundtrip speedboat transfers",
      "Life jackets for all passengers",
      "English-speaking boat captain",
      "Eagle feeding boat stop",
      "Pulau Beras Basah beach stop"
    ],
    "Exclusions": [
      "Dayang Bunting Geoforest Park conservation fee (RM 5 locals / RM 10 foreigners)",
      "Paddle boat and solar boat rentals at the lake",
      "Meals and refreshments"
    ],
    "Faqs": [
      {
        "Question": "Are there monkeys on the islands?",
        "Answer": "Yes, macaque monkeys live on Dayang Bunting. Please keep all snacks and food items inside zipped backpacks."
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Faris Harun",
        "AuthorLocation": "Penang, Malaysia",
        "Rating": 5,
        "Title": "Incredible value and beautiful islands",
        "Comment": "Eagle watching was spectacular! The lake is super peaceful and the water refreshing.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "act-langkawi-underwater-world",
    "Slug": "act-langkawi-underwater-world",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Underwater World Langkawi & Marine Life Sanctuary",
    "Subtitle": "Walk through a 15-meter giant glass tunnel surrounded by sharks, stingrays, giant turtles & Rockhopper penguins",
    "City": "Langkawi",
    "Country": "Malaysia",
    "Duration": "2.5 Hours",
    "Price": 14,
    "Currency": "USD",
    "Category": "Aquarium & Marine Life",
    "Rating": 4.7,
    "ReviewsCount": 420,
    "MeetingPoint": "Pantai Cenang, Mukim Kedawang, Langkawi",
    "CancellationPolicy": "Instant booking. Free cancellation up to 24 hours before visit.",
    "Images": [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582967788606-a171c1080cb0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"
    ],
    "Highlights": [
      "One of the largest marine and freshwater aquaria in Southeast Asia spanning 6 acres",
      "Walk beneath giant sharks and giant groupers in the 15-meter oceanarium glass tunnel",
      "Watch playful Rockhopper & African penguins swim and dive during daily feeding sessions",
      "Explore Tropical Rainforest, Temperate, and Sub-Antarctic ecosystems under one roof"
    ],
    "Itinerary": [
      {
        "TimeSlot": "Anytime (10:00 AM - 06:00 PM)",
        "Title": "Direct Turnstile Entry with TripGoAsia QR Voucher",
        "Description": "Skip ticket lines and proceed directly into the main exhibition hall."
      },
      {
        "TimeSlot": "11:15 AM / 02:45 PM",
        "Title": "Penguin & Marine Life Feeding Presentation",
        "Description": "Watch marine biologists feed the colony of adorable Rockhopper penguins."
      },
      {
        "TimeSlot": "Flexible",
        "Title": "Tunnel Oceanarium & Coral Reef Exploration",
        "Description": "Marvel at 4,000+ aquatic creatures from across the world."
      }
    ],
    "Inclusions": [
      "Full day admission ticket to Underwater World Langkawi",
      "Access to all exhibits (Sub-Antarctic, Temperate, Tropical Rainforest)",
      "Daily feeding session presentations",
      "All service charges and entrance taxes"
    ],
    "Exclusions": [
      "Hotel transfers (located right along Pantai Cenang main road, easy walking)",
      "Souvenirs and cafe purchases"
    ],
    "Faqs": [
      {
        "Question": "Is it indoor and air-conditioned?",
        "Answer": "Yes, 100% fully air-conditioned and ideal for rainy days or escaping midday heat."
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Nadia Al-Mansoor",
        "AuthorLocation": "Dubai, UAE",
        "Rating": 5,
        "Title": "Kids loved the penguins!",
        "Comment": "Super convenient location right in Pantai Cenang. The tunnel walk is fantastic and penguin feeding was so fun.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  }
];

export const DETAILED_PACKAGES: PackageDetail[] = [
  {
    "Id": "pkg-dubai-grand-delight",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Dubai Grand Delight: Stays, Desert Safari & Burj Khalifa",
    "Subtitle": "5 Days / 4 Nights luxury holiday with private transfers, 4-Star stay, and Pure Veg & Jain dining care",
    "DurationDays": 5,
    "DurationNights": 4,
    "Price": 34999,
    "Currency": "INR",
    "Badge": "Bestseller",
    "Rating": 4.9,
    "ReviewsCount": 310,
    "Destinations": [
      "Dubai",
      "Abu Dhabi"
    ],
    "HotelsIncluded": [
      "Al Khoory Executive Hotel Dubai (4 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrival in Dubai & Marina Dhow Cruise",
        "Description": "Private transfer from Dubai International Airport (DXB). Check-in and evening luxury glass boat dinner cruise.",
        "Meals": "Dinner (Pure Veg / Jain Buffet)",
        "Hotel": "Al Khoory Executive Hotel"
      },
      {
        "Day": 2,
        "Title": "Dubai Half-Day City Tour & Burj Khalifa At the Top",
        "Description": "Visit Dubai Frame, Jumeirah Mosque, and ascending Burj Khalifa 124th floor during sunset with Dubai Fountain show.",
        "Meals": "Breakfast",
        "Hotel": "Al Khoory Executive Hotel"
      },
      {
        "Day": 3,
        "Title": "Red Dune Evening Desert Safari with BBQ Dinner",
        "Description": "Morning leisure for gold souk shopping. 15:00 4x4 Land Cruiser pickup for thrilling dune bashing and cultural shows.",
        "Meals": "Breakfast, Dinner (Jain BBQ Buffet)",
        "Hotel": "Al Khoory Executive Hotel"
      },
      {
        "Day": 4,
        "Title": "Abu Dhabi Day Tour: Grand Mosque & BAPS Hindu Mandir",
        "Description": "Full-day excursion visiting Sheikh Zayed Grand Mosque, Louvre Abu Dhabi photo stop, and new BAPS Hindu Mandir.",
        "Meals": "Breakfast, Lunch (Pure Veg)",
        "Hotel": "Al Khoory Executive Hotel"
      },
      {
        "Day": 5,
        "Title": "Souvenir Shopping & Airport Departure",
        "Description": "Breakfast at hotel, free time at Meena Bazaar or Mall of the Emirates, private transfer to DXB airport.",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "4 Nights in 4-Star Al Khoory Executive Hotel",
      "Daily breakfast with Jain options",
      "Dubai Airport private return transfers in Toyota Previa",
      "Burj Khalifa 124/125th floor tickets",
      "4x4 Desert safari with BBQ dinner",
      "Abu Dhabi full day tour with guide",
      "All UAE VAT & Tourism Dirham fees"
    ],
    "Exclusions": [
      "International airfare",
      "Personal shopping expenses"
    ],
    "DepartureDates": [
      "Every Friday & Sunday throughout 2026"
    ],
    "Terms": [
      "Free cancellation up to 7 days before departure",
      "Passports must have 6 months validity from date of travel"
    ],
    "Reviews": [
      {
        "AuthorName": "Sanjay Kothari",
        "AuthorLocation": "Surat, India",
        "Rating": 5,
        "Title": "Flawless arrangements by GujjuTours team",
        "Comment": "Pure vegetarian food was readily available everywhere, and our driver was always on time.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-kashmir-paradise",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam Family Holiday",
    "Subtitle": "6 Days / 5 Nights luxury Dal Lake houseboat, Gondola cable car ride & saffron valley trail",
    "DurationDays": 6,
    "DurationNights": 5,
    "Price": 26500,
    "Currency": "INR",
    "Badge": "Nature Scenic",
    "Rating": 4.9,
    "ReviewsCount": 240,
    "Destinations": [
      "Srinagar",
      "Gulmarg",
      "Pahalgam"
    ],
    "HotelsIncluded": [
      "WelcomHeritage Gurkha Houseboat Dal Lake (1 Night)",
      "The Vintage Gulmarg (2 Nights)",
      "Pine N Peak Pahalgam (2 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrival Srinagar & Shikara Ride on Dal Lake",
        "Description": "Pick-up from Srinagar airport, check-in to heritage cedarwood houseboat. 1-hour sunset Shikara ride.",
        "Meals": "Dinner (Pure Veg Kashmiri Dum Aloo)",
        "Hotel": "Gurkha Houseboat Srinagar"
      },
      {
        "Day": 2,
        "Title": "Srinagar Mughal Gardens to Gulmarg Meadow of Flowers",
        "Description": "Visit Shalimar and Nishat Bagh, drive to Gulmarg through apple orchards and pine slopes.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "The Vintage Gulmarg"
      },
      {
        "Day": 3,
        "Title": "Gulmarg Gondola Ride Phase 1 & 2 (Apharwat Peak)",
        "Description": "Ascend to 13,780 ft on world's second-highest cable car. Snow activities and photography.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "The Vintage Gulmarg"
      },
      {
        "Day": 4,
        "Title": "Gulmarg to Pahalgam Valley of Shepherds",
        "Description": "Scenic drive via Pampore saffron fields and Awantipora ruins to Lidder River valley.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "Pine N Peak Pahalgam"
      },
      {
        "Day": 5,
        "Title": "Betaab Valley, Aru Valley & Baisaran 'Mini Switzerland'",
        "Description": "Pony trek and local sightseeing through pine meadows with snow-capped mountain backdrop.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "Pine N Peak Pahalgam"
      },
      {
        "Day": 6,
        "Title": "Pahalgam to Srinagar Airport Departure",
        "Description": "Drive back to Srinagar airport with stop for authentic dry fruits and Kashmiri kahwa.",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "5 Nights luxury accommodation",
      "Daily breakfast and dinner (100% vegetarian / Jain friendly)",
      "Private Innova Crysta for all 6 days",
      "Gondola Phase 1 & 2 tickets included",
      "1-Hour Shikara ride on Dal Lake"
    ],
    "Exclusions": [
      "Pony riding charges in Baisaran",
      "Chain vehicle charges in winter if required"
    ],
    "DepartureDates": [
      "Every Monday & Saturday"
    ],
    "Terms": [
      "Free cancellation up to 10 days before tour start",
      "Thermal clothing recommended from October to March"
    ],
    "Reviews": [
      {
        "AuthorName": "Nilesh Gandhi",
        "AuthorLocation": "Ahmedabad, India",
        "Rating": 5,
        "Title": "A dream holiday for my family",
        "Comment": "Gulmarg snow was incredible, and food was customized to our Gujarati tastes.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-kerala-backwaters-serenity",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Kerala Backwaters & Hill Serenity: Munnar, Thekkady & Alleppey",
    "Subtitle": "5 Days / 4 Nights tea plantation walks, wildlife sanctuary, and luxury houseboat stay with Jain meals",
    "DurationDays": 5,
    "DurationNights": 4,
    "Price": 22999,
    "Currency": "INR",
    "Badge": "Nature Escape",
    "Rating": 4.9,
    "ReviewsCount": 220,
    "Destinations": [
      "Munnar",
      "Thekkady",
      "Alleppey",
      "Kochi"
    ],
    "HotelsIncluded": [
      "Fragrant Nature Munnar (2 Nights)",
      "Elephant Court Thekkady (1 Night)",
      "Lakes & Lagoons Houseboat Alleppey (1 Night)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Cochin to Munnar: Waterfalls & Tea Hills",
        "Description": "Pick-up from Cochin Airport. Stop at Cheeyappara waterfalls and drive into rolling mist-covered tea slopes.",
        "Meals": "Dinner",
        "Hotel": "Fragrant Nature Munnar"
      },
      {
        "Day": 2,
        "Title": "Munnar Sightseeing: Eravikulam & Tea Museum",
        "Description": "Spot endangered Nilgiri Tahr at Eravikulam National Park and explore KDHP tea factory history.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "Fragrant Nature Munnar"
      },
      {
        "Day": 3,
        "Title": "Munnar to Thekkady Spice Plantations",
        "Description": "Scenic drive through Western Ghats. Evening spice plantation tour and Kathakali cultural show.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "Elephant Court Thekkady"
      },
      {
        "Day": 4,
        "Title": "Thekkady to Alleppey Houseboat Check-in",
        "Description": "Boarding private luxury houseboat in Alleppey. Sailing along emerald backwaters and palm channels.",
        "Meals": "Breakfast, Lunch, Dinner (Fresh Kerala Sadhya)",
        "Hotel": "Lakes & Lagoons Houseboat"
      },
      {
        "Day": 5,
        "Title": "Alleppey to Cochin Airport Drop-off",
        "Description": "Morning cruise and disembarkation after breakfast. Transfer to Cochin Airport with Kochi Fort stroll.",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "4 Nights stays including private 1-bedroom AC houseboat",
      "Daily breakfast & dinner + full board on houseboat",
      "Dedicated AC private sedan for all transfers & sightseeing",
      "All state road taxes, parking, and driver allowances"
    ],
    "Exclusions": [
      "Spice plantation entry ticket (₹150)",
      "Ayurvedic spa treatments"
    ],
    "DepartureDates": [
      "Daily departures throughout 2026"
    ],
    "Terms": [
      "Free cancellation up to 7 days prior to arrival",
      "No hidden charges"
    ],
    "Reviews": [
      {
        "AuthorName": "Bhavna Zaveri",
        "AuthorLocation": "Rajkot, India",
        "Rating": 5,
        "Title": "Wonderful green Kerala experience",
        "Comment": "Houseboat cook prepared very tasty Jain meals for our family.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-royal-rajasthan",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Royal Rajasthan Heritage: Jaipur, Jodhpur & Udaipur Palace Trail",
    "Subtitle": "6 Days / 5 Nights royal palace suites, sunset camel ride, and authentic Rajasthani vegetarian hospitality",
    "DurationDays": 6,
    "DurationNights": 5,
    "Price": 28500,
    "Currency": "INR",
    "Badge": "Heritage Classic",
    "Rating": 4.9,
    "ReviewsCount": 195,
    "Destinations": [
      "Jaipur",
      "Jodhpur",
      "Udaipur"
    ],
    "HotelsIncluded": [
      "ITC Rajputana Jaipur (2 Nights)",
      "Ajit Bhawan Palace Jodhpur (1 Night)",
      "The Oberoi Udaivilas (2 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrival Jaipur: The Pink City",
        "Description": "Welcome to Jaipur. Check-in to palace hotel. Evening visit to Birla Temple and Chokhi Dhani vegetarian cultural village.",
        "Meals": "Dinner (Rajasthani Thali)",
        "Hotel": "ITC Rajputana Jaipur"
      },
      {
        "Day": 2,
        "Title": "Amer Fort & Jaipur Royal Palaces",
        "Description": "Morning jeep ride to Amer Fort, photo stop at Hawa Mahal, and guided tour of City Palace & Jantar Mantar.",
        "Meals": "Breakfast",
        "Hotel": "ITC Rajputana Jaipur"
      },
      {
        "Day": 3,
        "Title": "Jaipur to Jodhpur via Pushkar Brahma Temple",
        "Description": "Drive to the Blue City with stop at holy Pushkar Lake and only Brahma Temple in India. Sunset view of Mehrangarh.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "Ajit Bhawan Jodhpur"
      },
      {
        "Day": 4,
        "Title": "Mehrangarh Fort to Udaipur City of Lakes",
        "Description": "Explore Mehrangarh Fort and Jaswant Thada, drive to Udaipur via intricate marble Ranakpur Jain Temple.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "The Oberoi Udaivilas"
      },
      {
        "Day": 5,
        "Title": "Udaipur City Palace & Lake Pichola Boat Cruise",
        "Description": "Visit City Palace museum, Saheliyon Ki Bari, and sunset royal boat ride on Lake Pichola.",
        "Meals": "Breakfast",
        "Hotel": "The Oberoi Udaivilas"
      },
      {
        "Day": 6,
        "Title": "Udaipur Airport Departure",
        "Description": "Breakfast at hotel and private transfer to Maharana Pratap Airport (UDR).",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "5 Nights heritage palace hotel stays",
      "Daily breakfast and 3 royal dinners",
      "Private chauffeur-driven Innova Crysta throughout",
      "Lake Pichola boat cruise tickets",
      "Certified English/Hindi monument guides"
    ],
    "Exclusions": [
      "Monument camera fees",
      "Personal shopping"
    ],
    "DepartureDates": [
      "Every Thursday and Saturday"
    ],
    "Terms": [
      "Free cancellation up to 10 days before travel",
      "Full refund guaranteed"
    ],
    "Reviews": [
      {
        "AuthorName": "Vikram Sanghavi",
        "AuthorLocation": "Mumbai, India",
        "Rating": 5,
        "Title": "Outstanding palaces and seamless service",
        "Comment": "Ranakpur Jain temple stop was breathtaking.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-singapore-malaysia-twin",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Singapore & Kuala Lumpur Family Explorer",
    "Subtitle": "6 Days / 5 Nights Universal Studios, Gardens by the Bay, Genting Cable Car, and Indian vegetarian dining",
    "DurationDays": 6,
    "DurationNights": 5,
    "Price": 52999,
    "Currency": "INR",
    "Badge": "Family Favorite",
    "Rating": 4.8,
    "ReviewsCount": 275,
    "Destinations": [
      "Singapore",
      "Kuala Lumpur",
      "Genting Highlands"
    ],
    "HotelsIncluded": [
      "Orchard Hotel Singapore (3 Nights)",
      "EQ Kuala Lumpur (2 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrival Singapore & Night Safari",
        "Description": "Arrival at Changi Airport. Evening tram ride and Creatures of the Night show at Night Safari.",
        "Meals": "Dinner (Indian Veg)",
        "Hotel": "Orchard Hotel Singapore"
      },
      {
        "Day": 2,
        "Title": "Universal Studios Sentosa Island",
        "Description": "Full day thrilling rides at Universal Studios including Transformers 3D and Battlestar Galactica.",
        "Meals": "Breakfast",
        "Hotel": "Orchard Hotel Singapore"
      },
      {
        "Day": 3,
        "Title": "Gardens by the Bay & Marina Bay Sands SkyPark",
        "Description": "Visit Flower Dome, Cloud Forest waterfall, and 57th floor Marina Bay observation deck.",
        "Meals": "Breakfast",
        "Hotel": "Orchard Hotel Singapore"
      },
      {
        "Day": 4,
        "Title": "Singapore to Kuala Lumpur & Petronas Towers",
        "Description": "Luxury executive coach transfer to Kuala Lumpur. Evening photo stop at illuminated Petronas Twin Towers.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "EQ Kuala Lumpur"
      },
      {
        "Day": 5,
        "Title": "Batu Caves & Genting Highlands Cable Car",
        "Description": "Climb Lord Murugan steps at Batu Caves and ride Awana SkyWay glass-floor gondola into Genting.",
        "Meals": "Breakfast",
        "Hotel": "EQ Kuala Lumpur"
      },
      {
        "Day": 6,
        "Title": "KLIA Airport Departure",
        "Description": "Breakfast at hotel and private transfer to Kuala Lumpur International Airport.",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "3 Nights 4-Star Singapore + 2 Nights 5-Star KL",
      "Daily breakfast + 2 Indian dinners",
      "Universal Studios 1-Day Pass",
      "Night Safari admission & tram",
      "Gardens by the Bay conservatories tickets",
      "Inter-city executive coach transfer"
    ],
    "Exclusions": [
      "Malaysia tourism tax (MYR 10/night)",
      "Air tickets"
    ],
    "DepartureDates": [
      "Every Wednesday & Sunday"
    ],
    "Terms": [
      "Valid passport with 6 months validity",
      "Singapore & Malaysia tourist eVisas arranged by GujjuTours"
    ],
    "Reviews": [
      {
        "AuthorName": "Alok Shah",
        "AuthorLocation": "Vadodara, India",
        "Rating": 4.9,
        "Title": "Children loved Universal and Genting",
        "Comment": "Pure veg Indian restaurants were arranged near our hotels.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-bali-tropical-jain",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Bali Tropical Delight with Guaranteed Pure Veg & Jain Dining",
    "Subtitle": "5 Days / 4 Nights Ubud private pool villa, Kintamani volcano, Tanah Lot sunset, and daily Jain meals",
    "DurationDays": 5,
    "DurationNights": 4,
    "Price": 39999,
    "Currency": "INR",
    "Badge": "Jain Friendly",
    "Rating": 4.9,
    "ReviewsCount": 310,
    "Destinations": [
      "Ubud",
      "Seminyak",
      "Kintamani"
    ],
    "HotelsIncluded": [
      "The Kayon Jungle Resort Ubud (2 Nights)",
      "W Bali Seminyak (2 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrival Bali & Ubud Private Villa Check-in",
        "Description": "Warm Balinese flower garland welcome at DPS airport. Private transfer to luxury pool villa in Ubud valley.",
        "Meals": "Dinner (Indian Veg / Jain)",
        "Hotel": "The Kayon Jungle Resort"
      },
      {
        "Day": 2,
        "Title": "Kintamani Volcano, Coffee Plantation & Rice Terrace",
        "Description": "Scenic view of Mount Batur active volcano and Tegalalang rice terraces with Bali swing experience.",
        "Meals": "Breakfast, Lunch (Jain Thali), Dinner",
        "Hotel": "The Kayon Jungle Resort"
      },
      {
        "Day": 3,
        "Title": "Ubud Monkey Forest to Seminyak Beach Resort",
        "Description": "Visit sacred monkey sanctuary and transfer to vibrant Seminyak beachside luxury resort.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "W Bali Seminyak"
      },
      {
        "Day": 4,
        "Title": "Water sports & Tanah Lot Sunset Ocean Temple",
        "Description": "Banana boat and jet ski at Tanjung Benoa followed by sunset at dramatic Tanah Lot sea temple.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "W Bali Seminyak"
      },
      {
        "Day": 5,
        "Title": "Souvenir Shopping & Airport Departure",
        "Description": "Krisna Oleh Oleh handicraft shopping and private transfer to Denpasar Airport.",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "4 Nights in luxury 5-star pool villas & resorts",
      "Daily breakfast + 4 Indian vegetarian/Jain dinners",
      "Private air-conditioned vehicle with English-speaking Balinese chauffeur",
      "All temple entry tickets & sarong rentals",
      "Complimentary 1-hour Balinese massage for couple"
    ],
    "Exclusions": [
      "Personal shopping",
      "Flight tickets"
    ],
    "DepartureDates": [
      "Daily departures throughout the year"
    ],
    "Terms": [
      "Free cancellation up to 14 days before arrival"
    ],
    "Reviews": [
      {
        "AuthorName": "Mehul Parekh",
        "AuthorLocation": "Surat, India",
        "Rating": 5,
        "Title": "First trip to Bali and was worried about food",
        "Comment": "GujjuTours arranged warm Jain meals at every stop. Unbelievable service!",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-bali-island-explorer",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Bali & Nusa Penida: Island Explorer & Cliffside Villas",
    "Subtitle": "6 Days / 5 Nights boutique jungle hideaway in Ubud & cliffside luxury villa in Uluwatu",
    "DurationDays": 6,
    "DurationNights": 5,
    "Price": 580,
    "Currency": "USD",
    "Badge": "Curated Boutique",
    "Rating": 4.9,
    "ReviewsCount": 280,
    "Destinations": [
      "Ubud",
      "Nusa Penida",
      "Uluwatu"
    ],
    "HotelsIncluded": [
      "AYANA Resort & Spa Bali (3 Nights)",
      "Capella Ubud Rainforest Villa (2 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrival DPS & Ubud Rainforest Sanctuary",
        "Description": "Private airport VIP transfer to Capella Ubud jungle retreat with private saltwater plunge pool.",
        "Meals": "Welcome Drinks & Canapes",
        "Hotel": "Capella Ubud"
      },
      {
        "Day": 2,
        "Title": "Sunrise Yoga, Organic Farm Lunch & Waterfalls",
        "Description": "Morning yoga overlooking Wos River, organic garden farm tour, and private swim at Tibumana waterfall.",
        "Meals": "Breakfast, Farm Lunch",
        "Hotel": "Capella Ubud"
      },
      {
        "Day": 3,
        "Title": "Nusa Penida Island Private Speedboat Charter",
        "Description": "Cruise across to Nusa Penida. Visit Kelingking Beach, Angel's Billabong, and manta ray snorkeling.",
        "Meals": "Breakfast, Beach Picnic",
        "Hotel": "AYANA Resort Bali"
      },
      {
        "Day": 4,
        "Title": "Uluwatu Clifftop Temple & Kecak Sunset Fire Dance",
        "Description": "Explore 70-meter limestone clifftop temple and watch hypnotic Kecak dance as sun dips into Indian Ocean.",
        "Meals": "Breakfast",
        "Hotel": "AYANA Resort Bali"
      },
      {
        "Day": 5,
        "Title": "Rock Bar Sunset Experience & Thalasso Spa",
        "Description": "Complimentary access to Aquatonic seawater therapy pool and reserved cliffside sunset table at Rock Bar.",
        "Meals": "Breakfast, Seafood Dinner",
        "Hotel": "AYANA Resort Bali"
      },
      {
        "Day": 6,
        "Title": "Depart Bali",
        "Description": "Late checkout assistance and luxury private transfer to Denpasar Ngurah Rai Airport.",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "5 Nights in luxury 5-star handpicked boutique properties",
      "Daily artisan breakfasts",
      "Private luxury vehicle & English-speaking destination specialist",
      "Private Nusa Penida speedboat tour with snorkel gear",
      "Rock Bar VIP entrance and drink vouchers"
    ],
    "Exclusions": [
      "International flights",
      "Personal expenditures"
    ],
    "DepartureDates": [
      "Flexible departure any day"
    ],
    "Terms": [
      "100% refund up to 14 days before departure"
    ],
    "Reviews": [
      {
        "AuthorName": "Jessica Miller",
        "AuthorLocation": "San Francisco, USA",
        "Rating": 5,
        "Title": "Absolute peak luxury experience",
        "Comment": "Capella Ubud was enchanting and the private boat to Nusa Penida was first class.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-japan-golden-route",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Tokyo & Kyoto: Imperial Heritage & Bullet Train Odyssey",
    "Subtitle": "7 Days / 6 Nights luxury boutique ryokan stays, Shinkansen bullet train & tea ceremony",
    "DurationDays": 7,
    "DurationNights": 6,
    "Price": 1150,
    "Currency": "USD",
    "Badge": "Signature Journey",
    "Rating": 4.9,
    "ReviewsCount": 340,
    "Destinations": [
      "Tokyo",
      "Mount Fuji",
      "Kyoto"
    ],
    "HotelsIncluded": [
      "Aman Tokyo (3 Nights)",
      "Hoshinoya Kyoto Riverside Ryokan (3 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrive Tokyo & Aman Welcome",
        "Description": "Private transfer from Haneda/Narita airport. Check-in to Aman Tokyo overlooking Imperial Palace gardens.",
        "Meals": "Welcome Tea",
        "Hotel": "Aman Tokyo"
      },
      {
        "Day": 2,
        "Title": "Tokyo Old & New: Asakusa & Shibuya Sky",
        "Description": "Guided morning stroll at Senso-ji Temple and Nakamise, followed by sunset views at Shibuya Sky rooftop.",
        "Meals": "Breakfast",
        "Hotel": "Aman Tokyo"
      },
      {
        "Day": 3,
        "Title": "Mount Fuji Private Day Excursion",
        "Description": "Private luxury chauffeur drive to Lake Kawaguchi and Chureito Pagoda for iconic Fuji photography.",
        "Meals": "Breakfast, Kaiseki Lunch",
        "Hotel": "Aman Tokyo"
      },
      {
        "Day": 4,
        "Title": "Shinkansen Bullet Train to Kyoto & Ryokan Arrival",
        "Description": "Ride Nozomi Shinkansen in Green Car (1st Class) reaching Kyoto in 2 hours. Traditional boat transfer to Hoshinoya.",
        "Meals": "Breakfast, Multi-Course Kaiseki Dinner",
        "Hotel": "Hoshinoya Kyoto"
      },
      {
        "Day": 5,
        "Title": "Arashiyama Bamboo Grove & Golden Pavilion (Kinkaku-ji)",
        "Description": "Private early morning access to bamboo paths before crowds, Tenryu-ji zen temple, and Kinkaku-ji.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "Hoshinoya Kyoto"
      },
      {
        "Day": 6,
        "Title": "Fushimi Inari Torii Gates & Authentic Tea Ceremony",
        "Description": "Hike through thousands of vermilion shrine gates followed by private matcha ceremony in 300-year-old teahouse.",
        "Meals": "Breakfast, Dinner",
        "Hotel": "Hoshinoya Kyoto"
      },
      {
        "Day": 7,
        "Title": "Depart Osaka / Tokyo",
        "Description": "Private transfer to Osaka Kansai Airport (KIX) or return Shinkansen to Tokyo.",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "6 Nights luxury 5-star accommodation",
      "Daily breakfast + 3 Michelin-grade Kaiseki dinners",
      "First Class Shinkansen Green Car tickets",
      "Licensed English-speaking private cultural guides in Tokyo and Kyoto",
      "Luggage forward service between Tokyo and Kyoto"
    ],
    "Exclusions": [
      "International flights",
      "Personal purchases"
    ],
    "DepartureDates": [
      "Departures weekly on Tuesdays and Fridays"
    ],
    "Terms": [
      "Free cancellation up to 21 days before departure"
    ],
    "Reviews": [
      {
        "AuthorName": "Alexander Wright",
        "AuthorLocation": "New York, USA",
        "Rating": 5,
        "Title": "Flawless execution throughout Japan",
        "Comment": "Luggage forwarding was magical and Hoshinoya Kyoto was heaven on earth.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-thailand-twin-cities",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Bangkok & Phuket Tropical Highlights",
    "Subtitle": "6 Days / 5 Nights boutique stays, private longtail canal tour, and Phi Phi luxury catamaran cruise",
    "DurationDays": 6,
    "DurationNights": 5,
    "Price": 620,
    "Currency": "USD",
    "Badge": "Bestseller",
    "Rating": 4.8,
    "ReviewsCount": 230,
    "Destinations": [
      "Bangkok",
      "Phuket"
    ],
    "HotelsIncluded": [
      "The Standard, Bangkok Mahanakhon (2 Nights)",
      "COMO Point Yamu Phuket (3 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrival Bangkok & Chao Phraya Sunset Cruise",
        "Description": "Private VIP transfer from BKK airport. Evening Chao Phraya luxury sunset cruise.",
        "Meals": "Dinner",
        "Hotel": "The Standard Bangkok"
      },
      {
        "Day": 2,
        "Title": "Grand Palace & Thonburi Canal Longtail Boat",
        "Description": "Private morning tour of Emerald Buddha Temple and private wooden longtail boat through historic canals.",
        "Meals": "Breakfast",
        "Hotel": "The Standard Bangkok"
      },
      {
        "Day": 3,
        "Title": "Fly to Phuket & Clifftop Resort Check-in",
        "Description": "Domestic flight to Phuket. Private transfer to COMO Point Yamu overlooking Phang Nga Bay.",
        "Meals": "Breakfast",
        "Hotel": "COMO Point Yamu Phuket"
      },
      {
        "Day": 4,
        "Title": "Phi Phi Islands & Maya Bay Speed Catamaran",
        "Description": "Full day island excursion with reef snorkeling, Pileh Lagoon swimming, and beach buffet.",
        "Meals": "Breakfast, Lunch",
        "Hotel": "COMO Point Yamu Phuket"
      },
      {
        "Day": 5,
        "Title": "Phuket Old Town Culture & Spa Relaxation",
        "Description": "Sino-Portuguese heritage shophouse walk, street food tasting, and signature 90-min Thai spa treatment.",
        "Meals": "Breakfast",
        "Hotel": "COMO Point Yamu Phuket"
      },
      {
        "Day": 6,
        "Title": "Depart Phuket",
        "Description": "Private transfer to Phuket International Airport (HKT).",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "5 Nights 5-Star luxury accommodations",
      "Daily buffet breakfast",
      "Private airport transfers in both cities",
      "Domestic flight Bangkok to Phuket included",
      "Full-day Phi Phi Islands catamaran charter with lunch"
    ],
    "Exclusions": [
      "International flights",
      "Alcoholic beverages"
    ],
    "DepartureDates": [
      "Daily departures throughout 2026"
    ],
    "Terms": [
      "Free cancellation up to 14 days before departure"
    ],
    "Reviews": [
      {
        "AuthorName": "Claire Dupont",
        "AuthorLocation": "Brussels, Belgium",
        "Rating": 4.9,
        "Title": "Best of city and tropical beach",
        "Comment": "The Standard hotel design was incredible and COMO Phuket view was unforgettable.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-singapore-sentosa-luxury",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Singapore & Sentosa Island Luxury Discovery",
    "Subtitle": "4 Days / 3 Nights Marina Bay Sands suite, private yacht charter to Southern Islands, and Michelin dining",
    "DurationDays": 4,
    "DurationNights": 3,
    "Price": 690,
    "Currency": "USD",
    "Badge": "Luxury Curated",
    "Rating": 4.9,
    "ReviewsCount": 175,
    "Destinations": [
      "Singapore",
      "Sentosa Island"
    ],
    "HotelsIncluded": [
      "Marina Bay Sands (3 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrival Singapore & Infinity Pool Sunset",
        "Description": "Changi Airport VIP lounge meet & greet with Mercedes transfer. Check-in to Sands Premier Suite and 57th floor pool swim.",
        "Meals": "Welcome Cocktail",
        "Hotel": "Marina Bay Sands"
      },
      {
        "Day": 2,
        "Title": "Gardens by the Bay & Private Sunset Yacht Charter",
        "Description": "Morning Cloud Forest tour. 16:30 private 40ft catamaran cruise around Lazarus and St John islands with champagne.",
        "Meals": "Breakfast, Sunset Canapes",
        "Hotel": "Marina Bay Sands"
      },
      {
        "Day": 3,
        "Title": "Sentosa S.E.A. Aquarium & Michelin Dining at Candlenut",
        "Description": "Explore Sentosa marine habitats followed by an extraordinary dinner at 1-Michelin-star Candlenut.",
        "Meals": "Breakfast, Dinner (Michelin)",
        "Hotel": "Marina Bay Sands"
      },
      {
        "Day": 4,
        "Title": "Jewel Changi & Departure",
        "Description": "Private transfer to Changi Jewel with Vortex indoor waterfall fast-track access.",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "3 Nights in Marina Bay Sands Premier Suite",
      "Daily champagne breakfast at Spago",
      "Private 4-hour yacht charter with crew and refreshments",
      "Airport Mercedes S-Class round-trip transfers",
      "All attraction admissions"
    ],
    "Exclusions": [
      "Personal shopping",
      "Gratuities"
    ],
    "DepartureDates": [
      "Daily departures year round"
    ],
    "Terms": [
      "Free cancellation up to 7 days before departure"
    ],
    "Reviews": [
      {
        "AuthorName": "Thomas Becker",
        "AuthorLocation": "Frankfurt, Germany",
        "Rating": 5,
        "Title": "Spectacular stay in Singapore",
        "Comment": "Infinity pool is iconic and the private yacht cruise was top tier.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-vietnam-wonders",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Vietnam Wonders: Hanoi, Ha Long Bay & Da Nang",
    "Subtitle": "7 Days / 6 Nights overnight luxury junk cruise, Ba Na Hills Golden Bridge, and Hoi An lantern tour",
    "DurationDays": 7,
    "DurationNights": 6,
    "Price": 780,
    "Currency": "USD",
    "Badge": "Top Choice",
    "Rating": 4.9,
    "ReviewsCount": 260,
    "Destinations": [
      "Hanoi",
      "Ha Long Bay",
      "Da Nang",
      "Hoi An"
    ],
    "HotelsIncluded": [
      "Sofitel Legend Metropole Hanoi (2 Nights)",
      "Paradise Grand Cruise Ha Long Bay (1 Night)",
      "InterContinental Danang Sun Peninsula (3 Nights)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrival Hanoi: French Quarter Walk",
        "Description": "Private transfer from Noi Bai airport to colonial icon Sofitel Metropole. Evening street food walk with local foodie guide.",
        "Meals": "Street Food Dinner",
        "Hotel": "Sofitel Metropole Hanoi"
      },
      {
        "Day": 2,
        "Title": "Ha Long Bay Luxury Cruise Embarkation",
        "Description": "Limousine transfer to Ha Long Bay. Board 5-star cruiser, kayak through limestone caves and watch sunset over emerald sea.",
        "Meals": "Breakfast, Lunch, Seafood Banquet Dinner",
        "Hotel": "Paradise Grand Cruise"
      },
      {
        "Day": 3,
        "Title": "Sunrise Tai Chi & Fly to Da Nang",
        "Description": "Morning Tai Chi on sundeck, visit Dark & Bright cave, disembark and fly to Da Nang. Check in to InterContinental resort.",
        "Meals": "Brunch",
        "Hotel": "InterContinental Danang"
      },
      {
        "Day": 4,
        "Title": "Ba Na Hills & Golden Giant Hands Bridge",
        "Description": "Ride cable car above misty peaks to walk the Golden Bridge. Explore French castle village.",
        "Meals": "Breakfast, Buffet Lunch",
        "Hotel": "InterContinental Danang"
      },
      {
        "Day": 5,
        "Title": "Hoi An Ancient Lantern Town & Cooking Class",
        "Description": "Afternoon basket boat ride in coconut forest and evening walking tour of lantern-lit UNESCO old town.",
        "Meals": "Breakfast, Cooking Class Dinner",
        "Hotel": "InterContinental Danang"
      },
      {
        "Day": 6,
        "Title": "Day at Leisure on Private Beach",
        "Description": "Full day relaxation at Monkey Bay private beach or Mi Sol spa.",
        "Meals": "Breakfast",
        "Hotel": "InterContinental Danang"
      },
      {
        "Day": 7,
        "Title": "Depart Da Nang",
        "Description": "Private transfer to Da Nang International Airport (DAD).",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "6 Nights luxury accommodations including 5-star Ha Long cruise",
      "Daily breakfast + 5 gourmet meals",
      "Domestic flight Hanoi to Da Nang included",
      "All private guided tours and entry fees",
      "Limousine transfers throughout"
    ],
    "Exclusions": [
      "International airfare",
      "Visa fees ($25 USD)"
    ],
    "DepartureDates": [
      "Every Monday and Thursday"
    ],
    "Terms": [
      "Free cancellation up to 14 days prior to travel"
    ],
    "Reviews": [
      {
        "AuthorName": "Rachel Green",
        "AuthorLocation": "Toronto, Canada",
        "Rating": 5,
        "Title": "Ha Long Bay cruise was out of this world",
        "Comment": "InterContinental in Da Nang is one of the best hotels on earth.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "pkg-maldives-overwater-retreat",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Maldives Romantic Overwater Villa Escape",
    "Subtitle": "5 Days / 4 Nights all-inclusive luxury lagoon villa with seaplane transfers and private sandbank dining",
    "DurationDays": 5,
    "DurationNights": 4,
    "Price": 1280,
    "Currency": "USD",
    "Badge": "Honeymoon Special",
    "Rating": 5,
    "ReviewsCount": 190,
    "Destinations": [
      "Maldives",
      "South Ari Atoll"
    ],
    "HotelsIncluded": [
      "Sun Siyam Iru Fushi (4 Nights Overwater Villa)"
    ],
    "Images": [
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "DayWiseItinerary": [
      {
        "Day": 1,
        "Title": "Arrive Male & Scenic 45-Min Seaplane Flight",
        "Description": "Meet representative at Velana International Airport (MLE). Soar over coral atolls on seaplane to Sun Siyam resort.",
        "Meals": "All-Inclusive Dinner",
        "Hotel": "Sun Siyam Iru Fushi"
      },
      {
        "Day": 2,
        "Title": "House Reef Snorkeling & Floating Breakfast",
        "Description": "Private floating breakfast in your overwater plunge pool. Afternoon snorkeling with reef sharks and rays.",
        "Meals": "Breakfast, Lunch, Dinner",
        "Hotel": "Sun Siyam Iru Fushi"
      },
      {
        "Day": 3,
        "Title": "Sunset Dolphin Cruise & Champagne",
        "Description": "Sail on traditional Dhoni boat accompanied by leaping spinner dolphins during tropical golden hour.",
        "Meals": "Breakfast, Lunch, Dinner",
        "Hotel": "Sun Siyam Iru Fushi"
      },
      {
        "Day": 4,
        "Title": "Private Sandbank Lunch & Couples Spa Treatment",
        "Description": "Castaway boat trip to private deserted white sandbank for private lunch and 60-min beachfront massage.",
        "Meals": "Breakfast, Sandbank Lunch, Dinner",
        "Hotel": "Sun Siyam Iru Fushi"
      },
      {
        "Day": 5,
        "Title": "Seaplane Return to Male & Departure",
        "Description": "Breakfast overlooking lagoon and return seaplane flight to Male for homeward flight.",
        "Meals": "Breakfast",
        "Hotel": "Checkout"
      }
    ],
    "Inclusions": [
      "4 Nights in Water Villa with private direct lagoon ladder",
      "All-Inclusive meal plan (breakfast, lunch, dinner, premium drinks)",
      "Return seaplane transfers ($520 value per couple included)",
      "Sunset dolphin cruise and sandbank trip",
      "Snorkeling equipment rental throughout stay"
    ],
    "Exclusions": [
      "Motorized water sports (jet ski)",
      "Maldives Green Tax ($6/night)"
    ],
    "DepartureDates": [
      "Daily departures year round"
    ],
    "Terms": [
      "Free cancellation up to 14 days before check-in"
    ],
    "Reviews": [
      {
        "AuthorName": "Daniel & Laura Cooper",
        "AuthorLocation": "Chicago, USA",
        "Rating": 5,
        "Title": "Absolute paradise for our honeymoon",
        "Comment": "The water was glowing turquoise and staff attended to every detail.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  }
];

export const DETAILED_TRANSFERS: TransferDetail[] = [
{
    "Id": "trf-dubai-airport-downtown",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Dubai Airport (DXB) to Downtown / Marina Private Transfer",
    "Route": "Dubai International Airport (DXB) ⇄ Downtown / Dubai Marina / Palm Jumeirah",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "LuggageRules": "1 Suitcase (up to 28 inches) + 1 Carry-on bag per passenger.",
    "CancellationPolicy": "Free cancellation up to 6 hours before scheduled flight arrival time.",
    "Rating": 4.9,
    "ReviewsCount": 380,
    "Images": [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "toyota-previa-family-van",
        "VehicleModel": "Toyota Previa Family Van",
        "Category": "Family MPV",
        "MaxPax": 5,
        "MaxBags": 5,
        "Price": 2200,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Spacious 7-Seater",
          "Dedicated Luggage Trunk",
          "Gujarati-Speaking Driver Available"
        ]
      },
      {
        "Id": "lexus-es-300h-executive",
        "VehicleModel": "Lexus ES 300h Executive",
        "Category": "Executive Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 3100,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Leather Seating",
          "High-Speed In-Car Wi-Fi",
          "Quiet Hybrid Drive"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Haresh Savani",
        "AuthorLocation": "Surat, India",
        "Rating": 5,
        "Title": "Driver was holding nameboard right at arrivals",
        "Comment": "Very smooth after a long flight, vehicle was spotless.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-goa-airport-resorts",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Goa Dabolim / Mopa Airport to Beach Resorts",
    "Route": "Goa Airport (GOI / GOX) ⇄ North Goa (Calangute/Candolim) & South Goa (Cavelossim)",
    "City": "Goa",
    "Country": "India",
    "LuggageRules": "Standard 1 check-in bag + 1 handbag per traveler.",
    "CancellationPolicy": "Free cancellation up to 4 hours before pickup.",
    "Rating": 4.8,
    "ReviewsCount": 290,
    "Images": [
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "maruti-ertiga-ac",
        "VehicleModel": "Maruti Ertiga AC",
        "Category": "Sedan / MPV",
        "MaxPax": 4,
        "MaxBags": 3,
        "Price": 1800,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Chilled AC",
          "Toll & Parking Included",
          "Experienced Local Driver"
        ]
      },
      {
        "Id": "toyota-innova-crysta",
        "VehicleModel": "Toyota Innova Crysta",
        "Category": "Premium SUV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 2600,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Captain Seats",
          "Generous Luggage Boot",
          "Complimentary Water"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Dhaval Shah",
        "AuthorLocation": "Ahmedabad, India",
        "Rating": 4.9,
        "Title": "Clean Innova and polite driver",
        "Comment": "Took us directly to our South Goa resort with zero hassle.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-mumbai-airport-city",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Mumbai Airport (BOM) to South Mumbai / Suburbs Private Transfer",
    "Route": "Chhatrapati Shivaji Maharaj Airport (BOM) ⇄ Bandra / BKC / Colaba / Marine Drive",
    "City": "Mumbai",
    "Country": "India",
    "LuggageRules": "1 Large suitcase + 1 cabin bag per seat.",
    "CancellationPolicy": "Free cancellation up to 3 hours before flight touchdown.",
    "Rating": 4.8,
    "ReviewsCount": 310,
    "Images": [
      "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "maruti-dzire-ac",
        "VehicleModel": "Maruti Dzire AC",
        "Category": "Sedan",
        "MaxPax": 3,
        "MaxBags": 2,
        "Price": 1600,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "AC Comfort",
          "Bandra-Worli Sea Link Toll Included",
          "Instant Pickup"
        ]
      },
      {
        "Id": "toyota-innova-crysta",
        "VehicleModel": "Toyota Innova Crysta",
        "Category": "Executive MPV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 2400,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Plush Seating",
          "Full Family Boot Space",
          "Uniformed Chauffeur"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Kishore Vora",
        "AuthorLocation": "Rajkot, India",
        "Rating": 4.8,
        "Title": "Fast pickup at Terminal 2",
        "Comment": "Driver called upon landing and was waiting at parking pillar.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-cochin-airport-munnar",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Cochin Airport (COK) to Munnar Hill Station Private Transfer",
    "Route": "Cochin International Airport (COK) ⇄ Munnar Tea Gardens / Resort Drop",
    "City": "Cochin",
    "Country": "India",
    "LuggageRules": "Standard baggage allowance.",
    "CancellationPolicy": "Free cancellation up to 6 hours before departure.",
    "Rating": 4.9,
    "ReviewsCount": 220,
    "Images": [
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "toyota-innova-crysta-ac",
        "VehicleModel": "Toyota Innova Crysta AC",
        "Category": "Hills SUV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 3400,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Expert Hill Chauffeur",
          "Waterfall Photo Stops Included",
          "Smooth Hill Cornering"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Geeta Soni",
        "AuthorLocation": "Vadodara, India",
        "Rating": 5,
        "Title": "Scenic 4 hour hill journey",
        "Comment": "Driver stopped at Cheeyappara falls for tea and photos.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-jaipur-airport-heritage",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Jaipur Airport (JAI) to Old City / Heritage Hotels Private Transfer",
    "Route": "Jaipur International Airport (JAI) ⇄ Bani Park / C-Scheme / Amer / Old City",
    "City": "Jaipur",
    "Country": "India",
    "LuggageRules": "1 Suitcase + 1 small bag per seat.",
    "CancellationPolicy": "Free cancellation up to 3 hours before arrival.",
    "Rating": 4.8,
    "ReviewsCount": 180,
    "Images": [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "toyota-etios-ac",
        "VehicleModel": "Toyota Etios AC",
        "Category": "Sedan",
        "MaxPax": 3,
        "MaxBags": 2,
        "Price": 1200,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "AC Sedan",
          "Airport Toll Included",
          "Fast Navigation"
        ]
      },
      {
        "Id": "toyota-innova-crysta",
        "VehicleModel": "Toyota Innova Crysta",
        "Category": "Premium SUV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 1900,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Spacious Interior",
          "Family Comfort",
          "Chilled Bottled Water"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Kamlesh Jain",
        "AuthorLocation": "Mumbai, India",
        "Rating": 4.9,
        "Title": "Punctual and courteous driver",
        "Comment": "Very clean car and helpful with heavy bags.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-delhi-airport-agra",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Title": "Delhi IGI Airport (DEL) to Agra Taj Mahal Express Highway Transfer",
    "Route": "Indira Gandhi International Airport (DEL) ⇄ Agra City / Taj Mahal Hotels",
    "City": "Delhi",
    "Country": "India",
    "LuggageRules": "Standard luggage space for up to 5 bags.",
    "CancellationPolicy": "Free cancellation up to 6 hours before departure.",
    "Rating": 4.9,
    "ReviewsCount": 260,
    "Images": [
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "toyota-innova-crysta",
        "VehicleModel": "Toyota Innova Crysta",
        "Category": "Express Cruiser",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 4200,
        "Currency": "INR",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Yamuna Expressway Fast Tag Included",
          "Complimentary Refreshments",
          "Smooth 3.5h Non-Stop Ride"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Paresh Patel",
        "AuthorLocation": "Surat, India",
        "Rating": 5,
        "Title": "Smooth highway drive to Agra",
        "Comment": "Driver was very responsible, drove safely on Yamuna Expressway.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
{
    "Id": "trf-langkawi-airport-cenang",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Langkawi Airport (LGK) to Pantai Cenang / Pantai Tengah",
    "Route": "Langkawi International Airport (LGK) ⇄ Pantai Cenang & Pantai Tengah Beach Resorts",
    "City": "Langkawi",
    "Country": "Malaysia",
    "LuggageRules": "1 Standard suitcase (up to 28 inches) + 1 cabin carry-on bag per passenger.",
    "CancellationPolicy": "Free cancellation up to 6 hours before scheduled flight landing.",
    "Rating": 4.9,
    "ReviewsCount": 420,
    "Images": [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "sedan-vios-lgk",
        "VehicleModel": "Toyota Vios / Nissan Almera Sedan",
        "Category": "Standard Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 18,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Chilled Air Conditioning",
          "Flight Tracking",
          "Meet & Greet Signboard",
          "Airport Tolls Included"
        ]
      },
      {
        "Id": "mpv-veloz-lgk",
        "VehicleModel": "Toyota Veloz / Perodua Alza 7-Seater",
        "Category": "Family MPV",
        "MaxPax": 6,
        "MaxBags": 4,
        "Price": 26,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Extra Luggage Room",
          "USB Fast Chargers",
          "English-Speaking Driver",
          "Bottled Water"
        ]
      },
      {
        "Id": "van-hiace-lgk",
        "VehicleModel": "Toyota HiAce High Roof Executive Van",
        "Category": "Executive Van",
        "MaxPax": 10,
        "MaxBags": 10,
        "Price": 42,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "High-Roof Standing Cabin",
          "Full Luggage Trunk",
          "Group Friendly",
          "Direct Hotel Drop"
        ]
      },
      {
        "Id": "vip-alphard-lgk",
        "VehicleModel": "Toyota Alphard VIP Executive Lounge",
        "Category": "VIP Luxury Van",
        "MaxPax": 4,
        "MaxBags": 4,
        "Price": 68,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Reclining Pilot Seats",
          "Privacy Curtains",
          "VIP Chauffeur Service",
          "Welcome Refreshments"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "David Miller",
        "AuthorLocation": "Melbourne, Australia",
        "Rating": 5,
        "Title": "Driver was waiting at arrivals with my name card",
        "Comment": "Flight was delayed 40 minutes, but the driver tracked our flight and greeted us with cold bottled water and cold towels.",
        "Date": "October 2026",
        "IsVerified": true
      },
      {
        "AuthorName": "Ahmad Razak",
        "AuthorLocation": "Kuala Lumpur, Malaysia",
        "Rating": 5,
        "Title": "Pristine MPV and very polite driver",
        "Comment": "Direct transfer to Pelangi Beach Resort in under 15 minutes. Best transfer service in Langkawi.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-langkawi-airport-kuah-jetty",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Langkawi Airport (LGK) to Kuah Town & Ferry Terminal",
    "Route": "Langkawi International Airport (LGK) ⇄ Kuah Town, Eagle Square & Kuah Ferry Pier",
    "City": "Langkawi",
    "Country": "Malaysia",
    "LuggageRules": "1 Checked suitcase + 1 carry-on per passenger. Extra space for duty-free goods.",
    "CancellationPolicy": "Free cancellation up to 6 hours before scheduled pickup.",
    "Rating": 4.8,
    "ReviewsCount": 310,
    "Images": [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "sedan-vios-kuah",
        "VehicleModel": "Toyota Vios Sedan",
        "Category": "Standard Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 20,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Air Conditioned",
          "Meet & Greet",
          "Fixed Price Guarantee"
        ]
      },
      {
        "Id": "mpv-innova-kuah",
        "VehicleModel": "Toyota Innova Crysta MPV",
        "Category": "Family MPV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 30,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Captain Seats",
          "Generous Luggage Boot",
          "Free 60 min Wait Time"
        ]
      },
      {
        "Id": "van-hiace-kuah",
        "VehicleModel": "Toyota HiAce Executive Van",
        "Category": "Executive Van",
        "MaxPax": 10,
        "MaxBags": 10,
        "Price": 48,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "High Roof",
          "Full Ferry Port Coordination",
          "Duty-Free Friendly"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Sarah Jenkins",
        "AuthorLocation": "London, UK",
        "Rating": 5,
        "Title": "Smooth connection from flight to ferry",
        "Comment": "Driver brought us straight from LGK airport to the Kuah Jetty for our Koh Lipe ferry. On-time and stress free.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-langkawi-airport-datai-tanjung-rhu",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Langkawi Airport (LGK) to The Datai & Tanjung Rhu Luxury Resorts",
    "Route": "Langkawi International Airport (LGK) ⇄ Datai Bay, Tanjung Rhu & Teluk Datai Rainforest Resorts",
    "City": "Langkawi",
    "Country": "Malaysia",
    "LuggageRules": "Premium luggage handling, 2 large suitcases + 1 carry-on per passenger.",
    "CancellationPolicy": "Free cancellation up to 12 hours before arrival.",
    "Rating": 5,
    "ReviewsCount": 265,
    "Images": [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "sedan-camry-datai",
        "VehicleModel": "Toyota Camry Executive Sedan",
        "Category": "Executive Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 38,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Plush Leather Seats",
          "Quiet Rainforest Drive",
          "Bottled Mineral Water",
          "High-Speed Wi-Fi"
        ]
      },
      {
        "Id": "mpv-innova-datai",
        "VehicleModel": "Toyota Innova Crysta Premium",
        "Category": "Family MPV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 48,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Spacious Luxury Cabin",
          "Hill Road Mastery",
          "Luggage Porterage Included"
        ]
      },
      {
        "Id": "vip-alphard-datai",
        "VehicleModel": "Toyota Alphard VIP Lounge",
        "Category": "VIP Luxury Van",
        "MaxPax": 4,
        "MaxBags": 4,
        "Price": 85,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Ottoman Reclining Seats",
          "Premium Cold Towels",
          "Dedicated Concierge Chauffeur"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Julian Fischer",
        "AuthorLocation": "Zurich, Switzerland",
        "Rating": 5,
        "Title": "Exceptional service to The Datai",
        "Comment": "Scenic 40-minute drive through ancient rainforest. The Alphard was spotless and driver knowledgeable.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-klia-kuala-lumpur-city",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Kuala Lumpur Airport (KLIA / KLIA2) to KLCC & Bukit Bintang",
    "Route": "Kuala Lumpur International Airport (KLIA / KLIA2) ⇄ Kuala Lumpur City Centre, Bukit Bintang & Bangsar",
    "City": "Kuala Lumpur",
    "Country": "Malaysia",
    "LuggageRules": "1 Large suitcase (up to 30kg) + 1 cabin trolley per person. Highway toll charges 100% included.",
    "CancellationPolicy": "Free cancellation up to 4 hours before flight touchdown.",
    "Rating": 4.9,
    "ReviewsCount": 540,
    "Images": [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "sedan-vios-klia",
        "VehicleModel": "Toyota Vios / Honda City Sedan",
        "Category": "Standard Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 35,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "All Highway Tolls Included",
          "60 Mins Airport Waiting",
          "Flight Delay Protection"
        ]
      },
      {
        "Id": "mpv-innova-klia",
        "VehicleModel": "Toyota Innova Crysta MPV",
        "Category": "Family MPV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 49,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Spacious Family Seating",
          "Rear Dual Aircon",
          "Luggage Handling Included"
        ]
      },
      {
        "Id": "van-hiace-klia",
        "VehicleModel": "Toyota HiAce 10-Seater Commuter",
        "Category": "Executive Van",
        "MaxPax": 10,
        "MaxBags": 10,
        "Price": 72,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "High Ceiling",
          "Ample Baggage Bay",
          "Corporate & Group Friendly"
        ]
      },
      {
        "Id": "vip-alphard-klia",
        "VehicleModel": "Toyota Alphard VIP Executive",
        "Category": "VIP Luxury Van",
        "MaxPax": 4,
        "MaxBags": 4,
        "Price": 110,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "First-Class Reclining Seats",
          "Complimentary Wi-Fi",
          "Professional Chauffeur in Suit"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Liam Gallagher",
        "AuthorLocation": "Manchester, UK",
        "Rating": 5,
        "Title": "Avoided all KL taxi queues after 14 hr flight",
        "Comment": "Driver waited right at arrivals column with our name. Seamless highway cruise to Mandarin Oriental KL.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-penang-airport-georgetown",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Penang Airport (PEN) to George Town Heritage & Batu Ferringhi",
    "Route": "Penang International Airport (PEN) ⇄ George Town UNESCO Zone & Batu Ferringhi Beach Resorts",
    "City": "Penang",
    "Country": "Malaysia",
    "LuggageRules": "Standard 1 check-in bag + 1 handbag per traveler.",
    "CancellationPolicy": "Free cancellation up to 4 hours before pickup.",
    "Rating": 4.8,
    "ReviewsCount": 380,
    "Images": [
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "sedan-vios-penang",
        "VehicleModel": "Toyota Vios Sedan",
        "Category": "Standard Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 24,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "AC Comfort",
          "Meet & Greet Gate Exit",
          "Toll Included"
        ]
      },
      {
        "Id": "mpv-innova-penang",
        "VehicleModel": "Toyota Innova Crysta MPV",
        "Category": "Family MPV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 36,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Spacious Luggage Boot",
          "Batu Ferringhi Coastal Drop",
          "Cold Drinks"
        ]
      },
      {
        "Id": "van-hiace-penang",
        "VehicleModel": "Toyota HiAce Executive Van",
        "Category": "Executive Van",
        "MaxPax": 10,
        "MaxBags": 10,
        "Price": 58,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Group Luggage Support",
          "High Ceiling",
          "Heritage Guide Driver"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Emily Zhao",
        "AuthorLocation": "Singapore",
        "Rating": 5,
        "Title": "Direct to Shangri-La Rasa Sayang",
        "Comment": "Driver was friendly, helped load our suitcases, and provided tips for George Town food stalls.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-bali-airport-seminyak",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Bali Ngurah Rai Airport (DPS) to Seminyak / Canggu Private Transfer",
    "Route": "Denpasar Airport (DPS) ⇄ Kuta / Seminyak / Canggu / Sanur",
    "City": "Bali",
    "Country": "Indonesia",
    "LuggageRules": "1 Suitcase + 1 carry-on per passenger. Surfboard rack available on request.",
    "CancellationPolicy": "Free cancellation up to 4 hours before scheduled flight arrival.",
    "Rating": 4.9,
    "ReviewsCount": 510,
    "Images": [
      "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "toyota-avanza-mpv",
        "VehicleModel": "Toyota Avanza MPV",
        "Category": "Family MPV",
        "MaxPax": 4,
        "MaxBags": 4,
        "Price": 18,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Chilled Air Conditioning",
          "Flight Delay Monitoring",
          "English-Speaking Balinese Driver"
        ]
      },
      {
        "Id": "toyota-innova-bali",
        "VehicleModel": "Toyota Innova Reborn",
        "Category": "Premium MPV",
        "MaxPax": 5,
        "MaxBags": 5,
        "Price": 26,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Captain Seats",
          "Smooth Suspension",
          "Airport Parking Toll Included"
        ]
      },
      {
        "Id": "toyota-hiace-luxury-van",
        "VehicleModel": "Toyota HiAce Commuter Van",
        "Category": "Executive Van",
        "MaxPax": 10,
        "MaxBags": 10,
        "Price": 45,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "High Roof Standing Cabin",
          "Luggage Trailer on Request",
          "Cold Towels & Water"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Samantha Lee",
        "AuthorLocation": "Sydney, Australia",
        "Rating": 5,
        "Title": "Easiest airport arrival in Bali",
        "Comment": "Bali airport arrivals can be chaotic with taxi touts. Having our TripGoAsia driver waiting with our name was a lifesaver.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-bali-airport-ubud",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Bali Ngurah Rai Airport (DPS) to Ubud Cultural Valley",
    "Route": "Denpasar Airport (DPS) ⇄ Ubud Town Centre, Sayan Ridge & Tegallalang Jungle Resorts",
    "City": "Bali",
    "Country": "Indonesia",
    "LuggageRules": "1 Large suitcase + 1 hand luggage per passenger.",
    "CancellationPolicy": "Free cancellation up to 6 hours before arrival.",
    "Rating": 4.9,
    "ReviewsCount": 340,
    "Images": [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "avanza-ubud",
        "VehicleModel": "Toyota Avanza MPV",
        "Category": "Family MPV",
        "MaxPax": 4,
        "MaxBags": 4,
        "Price": 24,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Chilled AC",
          "Flight Tracking",
          "Bottled Water"
        ]
      },
      {
        "Id": "innova-ubud",
        "VehicleModel": "Toyota Innova Crysta MPV",
        "Category": "Premium MPV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 34,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Plush Reclining Seats",
          "Jungle Hill Suspension",
          "Meet & Greet Gate"
        ]
      },
      {
        "Id": "hiace-ubud",
        "VehicleModel": "Toyota HiAce Executive Van",
        "Category": "Executive Van",
        "MaxPax": 10,
        "MaxBags": 10,
        "Price": 55,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Full Group Capacity",
          "Luggage Porting",
          "Toll Road Included"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Markus Weber",
        "AuthorLocation": "Munich, Germany",
        "Rating": 5,
        "Title": "Smooth ride through Bali traffic to Ubud",
        "Comment": "Driver took the Mandara toll road and navigated directly to our secluded jungle resort.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-bangkok-airport-sukhumvit",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Bangkok Suvarnabhumi Airport (BKK) to Downtown Sukhumvit & Siam",
    "Route": "Suvarnabhumi Airport (BKK) ⇄ Sukhumvit / Silom / Siam / Sathorn / Riverside",
    "City": "Bangkok",
    "Country": "Thailand",
    "LuggageRules": "Standard luggage allowance. Toll expressway included.",
    "CancellationPolicy": "Free cancellation up to 4 hours before landing.",
    "Rating": 4.8,
    "ReviewsCount": 360,
    "Images": [
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "toyota-camry-executive",
        "VehicleModel": "Toyota Camry Executive Sedan",
        "Category": "Executive Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 32,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Elevated Toll Expressway Included",
          "Leather Interior",
          "English Dispatch"
        ]
      },
      {
        "Id": "innova-bkk",
        "VehicleModel": "Toyota Innova Crysta MPV",
        "Category": "Family MPV",
        "MaxPax": 6,
        "MaxBags": 5,
        "Price": 42,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Captain Seats",
          "Generous Trunk",
          "Flight Tracker"
        ]
      },
      {
        "Id": "commuter-bkk",
        "VehicleModel": "Toyota Commuter Van 10-Seater",
        "Category": "Executive Van",
        "MaxPax": 10,
        "MaxBags": 10,
        "Price": 58,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "High Roof",
          "Group Luggage Storage",
          "Arrival Hall Signboard"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Oliver Chen",
        "AuthorLocation": "Hong Kong",
        "Rating": 5,
        "Title": "Fast and comfortable",
        "Comment": "Bypassed city traffic via elevated expressway directly to hotel.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-singapore-airport-marina",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Singapore Changi Airport (SIN) to Marina Bay & Orchard Road",
    "Route": "Changi Airport (Terminals 1-4) ⇄ Marina Bay / Orchard / Sentosa Island",
    "City": "Singapore",
    "Country": "Singapore",
    "LuggageRules": "1 Large suitcase + 1 cabin bag per passenger.",
    "CancellationPolicy": "Free cancellation up to 2 hours before scheduled arrival.",
    "Rating": 4.9,
    "ReviewsCount": 490,
    "Images": [
      "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "mercedes-e-class-sedan",
        "VehicleModel": "Mercedes E-Class Executive Sedan",
        "Category": "Luxury Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 38,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Immaculate Mercedes Comfort",
          "Flight Tracker Included",
          "Meet & Greet at Belt Exit"
        ]
      },
      {
        "Id": "maxi-cab-sin",
        "VehicleModel": "Toyota Vellfire 7-Seater Maxi Cab",
        "Category": "VIP Luxury Van",
        "MaxPax": 6,
        "MaxBags": 6,
        "Price": 62,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Plush Reclining Captain Chairs",
          "Direct Marina Bay Sands Access",
          "Luggage Handling"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Charlotte Brown",
        "AuthorLocation": "London, UK",
        "Rating": 5,
        "Title": "First class transfer in Singapore",
        "Comment": "Driver was waiting at arrival gate and vehicle was pristine.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-tokyo-airport-shinjuku",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Tokyo Haneda Airport (HND) to Shinjuku & Shibuya Private Chauffeur",
    "Route": "Haneda Airport (HND) ⇄ Shinjuku / Shibuya / Ginza / Roppongi",
    "City": "Tokyo",
    "Country": "Japan",
    "LuggageRules": "Generous space for oversized winter bags and ski gear.",
    "CancellationPolicy": "Free cancellation up to 6 hours before arrival.",
    "Rating": 4.9,
    "ReviewsCount": 380,
    "Images": [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "toyota-alphard-vip-van",
        "VehicleModel": "Toyota Alphard VIP Lounge",
        "Category": "VIP Luxury Van",
        "MaxPax": 4,
        "MaxBags": 5,
        "Price": 75,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Executive Reclining Captain Seats",
          "Automatic Sliding Doors",
          "Bilingual Chauffeur"
        ]
      },
      {
        "Id": "hiace-grand-cabin-hnd",
        "VehicleModel": "Toyota HiAce Grand Cabin 9-Seater",
        "Category": "Executive Van",
        "MaxPax": 9,
        "MaxBags": 9,
        "Price": 98,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Oversized Luggage Trunk",
          "Metropolitan Expressway Tolls Included",
          "Door to Door Service"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Marcus Vance",
        "AuthorLocation": "Seattle, USA",
        "Rating": 5,
        "Title": "Super comfortable after 11 hour flight",
        "Comment": "The Alphard is the ultimate way to arrive in Tokyo.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-phuket-airport-patong",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Phuket International Airport (HKT) to Patong Beach & Kata",
    "Route": "Phuket Airport (HKT) ⇄ Patong / Kata / Karon / Bang Tao",
    "City": "Phuket",
    "Country": "Thailand",
    "LuggageRules": "1 Suitcase + 1 beach bag per seat.",
    "CancellationPolicy": "Free cancellation up to 4 hours before landing.",
    "Rating": 4.8,
    "ReviewsCount": 290,
    "Images": [
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "sedan-vios-hkt",
        "VehicleModel": "Toyota Vios Sedan",
        "Category": "Standard Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 22,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Chilled AC",
          "Gate 2 Pickup",
          "Bottled Water"
        ]
      },
      {
        "Id": "toyota-commuter-van",
        "VehicleModel": "Toyota Commuter Van 10-Seater",
        "Category": "Executive Van",
        "MaxPax": 9,
        "MaxBags": 8,
        "Price": 32,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "High Roof AC Van",
          "Luggage Trailer on Request",
          "Airport Gate Pickup"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Elena Rostova",
        "AuthorLocation": "Berlin, Germany",
        "Rating": 4.8,
        "Title": "Affordable and very reliable",
        "Comment": "Driver was helpful with our dive bags.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "trf-danang-airport-hoian",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Title": "Da Nang Airport (DAD) to Hoi An Ancient Town & Beach Resorts",
    "Route": "Da Nang Airport (DAD) ⇄ Hoi An Old Town / An Bang Beach Resorts",
    "City": "Da Nang",
    "Country": "Vietnam",
    "LuggageRules": "1 Suitcase + 1 backpack per passenger.",
    "CancellationPolicy": "Free cancellation up to 3 hours before arrival.",
    "Rating": 4.9,
    "ReviewsCount": 240,
    "Images": [
      "https://images.unsplash.com/photo-1506015391300-4802dc74de2e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80"
    ],
    "VehicleTypes": [
      {
        "Id": "sedan-vios-dad",
        "VehicleModel": "Toyota Vios Sedan",
        "Category": "Standard Sedan",
        "MaxPax": 3,
        "MaxBags": 3,
        "Price": 18,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Chilled AC",
          "Arrival Gate Meet & Greet",
          "Fixed Fare"
        ]
      },
      {
        "Id": "hyundai-starex-ac-van",
        "VehicleModel": "Hyundai Starex / Ford Transit Van",
        "Category": "Executive Van",
        "MaxPax": 6,
        "MaxBags": 6,
        "Price": 25,
        "Currency": "USD",
        "ImageUrl": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "Features": [
          "Scenic 45-min Coastal Drive",
          "Fixed Net Price",
          "English-Friendly Driver"
        ]
      }
    ],
    "Reviews": [
      {
        "AuthorName": "Pierre Dubois",
        "AuthorLocation": "Lyon, France",
        "Rating": 5,
        "Title": "Smooth 45 minute drive to Hoi An",
        "Comment": "Clean modern van and very pleasant driver.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  }
];

export const DETAILED_VISAS: VisaDetail[] = [
  {
    "Id": "visa-uae-dubai",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Country": "United Arab Emirates",
    "Title": "Dubai / UAE Express Tourist eVisa",
    "Description": "Fast-track, 100% paperless electronic visa issued directly through GDRFA / ICP immigration. Trusted by over 25,000 Indian tourists and family travelers.",
    "HeroImage": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.9,
    "SuccessRate": 99,
    "VisaTypes": [
      {
        "Id": "uae-30-single",
        "Name": "30-Day Express Tourist eVisa",
        "ProcessingTime": "24 to 48 Hours",
        "Fees": 6800,
        "Currency": "INR",
        "Validity": "60 Days from issue",
        "StayDuration": "30 Days",
        "EntryType": "Single Entry"
      },
      {
        "Id": "uae-60-single",
        "Name": "60-Day Leisure Long-Stay eVisa",
        "ProcessingTime": "48 to 72 Hours",
        "Fees": 11500,
        "Currency": "INR",
        "Validity": "60 Days from issue",
        "StayDuration": "60 Days",
        "EntryType": "Single Entry"
      },
      {
        "Id": "uae-30-multi",
        "Name": "30-Day Multiple Entry eVisa",
        "ProcessingTime": "2 to 3 Working Days",
        "Fees": 14200,
        "Currency": "INR",
        "Validity": "60 Days from issue",
        "StayDuration": "30 Days Total",
        "EntryType": "Multiple Entry"
      }
    ],
    "DocumentsRequired": [
      "Colour scan of Passport Front and Back pages (minimum 6 months validity)",
      "Passport-sized photograph with clear white background",
      "Confirmed round-trip flight booking (GujjuTours can assist with dummy tickets)",
      "PAN Card copy of primary applicant"
    ],
    "Faqs": [
      {
        "Question": "Is physical passport submission required?",
        "Answer": "No! The UAE tourist visa is 100% electronic. You simply print the PDF eVisa sent to your email and present it at airport immigration."
      },
      {
        "Question": "Can minor children apply without parents?",
        "Answer": "Children under 18 must apply alongside their father or mother with birth certificate copies attached."
      }
    ]
  },
  {
    "Id": "visa-singapore-tourist",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Country": "Singapore",
    "Title": "Singapore Tourist eVisa (Level 1 Authorized Submission)",
    "Description": "Official electronic submission via Singapore ICA authorized visa agent. Delivered as electronic PDF with QR verification.",
    "HeroImage": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.9,
    "SuccessRate": 99,
    "VisaTypes": [
      {
        "Id": "sg-tourist-30",
        "Name": "30-Day Multiple Entry Tourist Visa",
        "ProcessingTime": "3 to 4 Working Days",
        "Fees": 2900,
        "Currency": "INR",
        "Validity": "Up to 2 Years",
        "StayDuration": "Up to 30 Days per entry",
        "EntryType": "Multiple Entry"
      }
    ],
    "DocumentsRequired": [
      "Passport scan front & back",
      "Singapore Form 14A duly signed",
      "Two studio photos (35x45mm, matte finish)",
      "Covering letter explaining travel purpose",
      "Bank statement of past 3 months"
    ],
    "Faqs": [
      {
        "Question": "How long is the Singapore visa valid for?",
        "Answer": "Singapore immigration grants multiple entry validity ranging from 1 month up to 2 years at officer discretion."
      }
    ]
  },
  {
    "Id": "visa-thailand-evisa",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Country": "Thailand",
    "Title": "Thailand Tourist eVisa & Fast-Track Assistance",
    "Description": "Electronic tourist visa pre-approval bypassing long airport queues at Bangkok and Phuket.",
    "HeroImage": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.8,
    "SuccessRate": 99,
    "VisaTypes": [
      {
        "Id": "th-evisa-60",
        "Name": "60-Day Single Entry Tourist eVisa",
        "ProcessingTime": "3 to 5 Working Days",
        "Fees": 3200,
        "Currency": "INR",
        "Validity": "90 Days",
        "StayDuration": "60 Days",
        "EntryType": "Single Entry"
      }
    ],
    "DocumentsRequired": [
      "Passport bio page scan",
      "Photograph taken within 6 months",
      "Confirmed hotel booking voucher",
      "Flight itinerary"
    ],
    "Faqs": [
      {
        "Question": "Can Indian passport holders get Visa On Arrival?",
        "Answer": "Yes, Visa On Arrival is available, but applying for eVisa in advance avoids the 1-2 hour queue at airport immigration."
      }
    ]
  },
  {
    "Id": "visa-malaysia-evisa",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Country": "Malaysia",
    "Title": "Malaysia eNTRI / Tourist eVisa",
    "Description": "Official electronic travel authorization for Indian tourists visiting Kuala Lumpur and Penang.",
    "HeroImage": "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.8,
    "SuccessRate": 98,
    "VisaTypes": [
      {
        "Id": "my-evisa-30",
        "Name": "30-Day Single Entry Tourist eVisa",
        "ProcessingTime": "2 to 3 Working Days",
        "Fees": 2400,
        "Currency": "INR",
        "Validity": "90 Days",
        "StayDuration": "30 Days",
        "EntryType": "Single Entry"
      }
    ],
    "DocumentsRequired": [
      "Passport bio page scan",
      "White background digital photo",
      "Confirmed flight return ticket",
      "Hotel booking confirmation"
    ],
    "Faqs": [
      {
        "Question": "Is physical biometric appointment required?",
        "Answer": "No, Malaysia tourist visa is completely online and received via email."
      }
    ]
  },
  {
    "Id": "visa-vietnam-evisa",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Country": "Vietnam",
    "Title": "Vietnam 30-Day / 90-Day Electronic Tourist Visa",
    "Description": "Direct electronic visa approved by Vietnam Immigration Department with QR code verification.",
    "HeroImage": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.9,
    "SuccessRate": 99,
    "VisaTypes": [
      {
        "Id": "vn-evisa-30",
        "Name": "30-Day Single Entry eVisa",
        "ProcessingTime": "3 Working Days",
        "Fees": 2100,
        "Currency": "INR",
        "Validity": "30 Days",
        "StayDuration": "30 Days",
        "EntryType": "Single Entry"
      },
      {
        "Id": "vn-evisa-90",
        "Name": "90-Day Multiple Entry eVisa",
        "ProcessingTime": "3 to 4 Working Days",
        "Fees": 4200,
        "Currency": "INR",
        "Validity": "90 Days",
        "StayDuration": "90 Days",
        "EntryType": "Multiple Entry"
      }
    ],
    "DocumentsRequired": [
      "Clear passport scan",
      "Square digital photo without spectacles"
    ],
    "Faqs": [
      {
        "Question": "Can I enter through any airport in Vietnam?",
        "Answer": "Yes, the eVisa is accepted at all 8 international airports including Hanoi, Da Nang, and Ho Chi Minh City."
      }
    ]
  },
  {
    "Id": "visa-sri-lanka-eta",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Country": "Sri Lanka",
    "Title": "Sri Lanka Electronic Travel Authorization (ETA)",
    "Description": "Fast-track electronic clearance issued within 24 hours for holidaymakers visiting Colombo, Kandy and Bentota.",
    "HeroImage": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.9,
    "SuccessRate": 100,
    "VisaTypes": [
      {
        "Id": "lk-eta-30",
        "Name": "30-Day Double Entry Tourist ETA",
        "ProcessingTime": "12 to 24 Hours",
        "Fees": 3600,
        "Currency": "INR",
        "Validity": "180 Days",
        "StayDuration": "30 Days",
        "EntryType": "Double Entry"
      }
    ],
    "DocumentsRequired": [
      "Passport bio page copy",
      "Travel dates"
    ],
    "Faqs": [
      {
        "Question": "Can I extend my stay in Sri Lanka?",
        "Answer": "Yes, ETA holders can extend their stay up to 270 days at the Department of Immigration in Colombo."
      }
    ]
  },
  {
    "Id": "visa-indonesia-voa",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Country": "Indonesia",
    "Title": "Indonesia Bali Electronic Visa on Arrival (e-VOA)",
    "Description": "Official electronic Visa on Arrival avoiding airport queues at Denpasar (DPS) and Jakarta (CGK).",
    "HeroImage": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.9,
    "SuccessRate": 100,
    "VisaTypes": [
      {
        "Id": "id-evoa-30",
        "Name": "30-Day e-VOA Tourist Clearance",
        "ProcessingTime": "24 Hours",
        "Fees": 45,
        "Currency": "USD",
        "Validity": "90 Days to enter",
        "StayDuration": "30 Days (Extendable)",
        "EntryType": "Single Entry"
      }
    ],
    "DocumentsRequired": [
      "Passport photo page with min 6 months validity",
      "Digital personal photo",
      "Return air ticket"
    ],
    "Faqs": [
      {
        "Question": "Can the 30-day e-VOA be extended in Bali?",
        "Answer": "Yes, it can be extended online for an additional 30 days without visiting immigration."
      }
    ]
  },
  {
    "Id": "visa-japan-tourist",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Country": "Japan",
    "Title": "Japan Short-Term Single / Double Entry Tourist eVisa",
    "Description": "Digital tourist visa for eligible international passport holders visiting Tokyo, Kyoto and Osaka.",
    "HeroImage": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.9,
    "SuccessRate": 98,
    "VisaTypes": [
      {
        "Id": "jp-evisa-90",
        "Name": "90-Day Short-Term Tourist Visa",
        "ProcessingTime": "5 Working Days",
        "Fees": 55,
        "Currency": "USD",
        "Validity": "90 Days",
        "StayDuration": "Up to 90 Days",
        "EntryType": "Single Entry"
      }
    ],
    "DocumentsRequired": [
      "Valid passport scan",
      "Proof of financial stability (recent bank statement)",
      "Travel schedule / hotel bookings"
    ],
    "Faqs": [
      {
        "Question": "How is the Japan eVisa verified at the airport?",
        "Answer": "You display the 'Visa Issuance Notice' on your smartphone browser at airline check-in."
      }
    ]
  },
  {
    "Id": "visa-singapore-entry",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Country": "Singapore",
    "Title": "Singapore Electronic Arrival & Tourist Visa",
    "Description": "Fast-track electronic submission for leisure and business travelers visiting Singapore.",
    "HeroImage": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.9,
    "SuccessRate": 99,
    "VisaTypes": [
      {
        "Id": "sg-evisa-intl",
        "Name": "Singapore Tourist eVisa Service",
        "ProcessingTime": "2 to 3 Working Days",
        "Fees": 35,
        "Currency": "USD",
        "Validity": "Up to 2 Years",
        "StayDuration": "30 Days per visit",
        "EntryType": "Multiple Entry"
      }
    ],
    "DocumentsRequired": [
      "Passport bio page",
      "Digital photo with white background",
      "Hotel details"
    ],
    "Faqs": [
      {
        "Question": "Do US or EU passport holders need a visa?",
        "Answer": "US and EU passport holders enjoy 90-day visa-free entry but must complete the SG Arrival Card."
      }
    ]
  },
  {
    "Id": "visa-thailand-tourist",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Country": "Thailand",
    "Title": "Thailand 60-Day Tourist eVisa Service",
    "Description": "Official electronic tourist visa pre-cleared by Royal Thai Embassy with direct PDF delivery.",
    "HeroImage": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.8,
    "SuccessRate": 99,
    "VisaTypes": [
      {
        "Id": "th-tourist-60-intl",
        "Name": "60-Day Single Entry eVisa",
        "ProcessingTime": "3 to 4 Working Days",
        "Fees": 48,
        "Currency": "USD",
        "Validity": "90 Days",
        "StayDuration": "60 Days",
        "EntryType": "Single Entry"
      }
    ],
    "DocumentsRequired": [
      "Passport valid for 6 months",
      "Financial proof ($700 USD per person)",
      "Flight & stay voucher"
    ],
    "Faqs": [
      {
        "Question": "Can this visa be extended while inside Thailand?",
        "Answer": "Yes, it can be extended for an extra 30 days at any local Thai immigration office for 1,900 THB."
      }
    ]
  },
  {
    "Id": "visa-vietnam-multi-entry",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Country": "Vietnam",
    "Title": "Vietnam 90-Day Multiple Entry Tourist eVisa",
    "Description": "Flexible 90-day electronic visa allowing multiple entries across Vietnam, Cambodia and Laos trips.",
    "HeroImage": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.9,
    "SuccessRate": 99,
    "VisaTypes": [
      {
        "Id": "vn-multi-90",
        "Name": "90-Day Multiple Entry eVisa",
        "ProcessingTime": "3 Working Days",
        "Fees": 65,
        "Currency": "USD",
        "Validity": "90 Days",
        "StayDuration": "90 Days",
        "EntryType": "Multiple Entry"
      }
    ],
    "DocumentsRequired": [
      "Passport bio scan",
      "Digital portrait without glasses"
    ],
    "Faqs": [
      {
        "Question": "Can I enter via land border crossings?",
        "Answer": "Yes, the 90-day eVisa is valid for 33 international entry ports including land borders with Laos and Cambodia."
      }
    ]
  },
  {
    "Id": "visa-uae-tourist-intl",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Country": "United Arab Emirates",
    "Title": "UAE Dubai 30/60 Days Multi-Country Tourist Visa",
    "Description": "Electronic tourist visa for international visitors stopping over or holidaying in Dubai and Abu Dhabi.",
    "HeroImage": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    "Rating": 4.9,
    "SuccessRate": 99,
    "VisaTypes": [
      {
        "Id": "uae-intl-30",
        "Name": "30-Day Tourist Visa with COVID Insurance",
        "ProcessingTime": "24 to 36 Hours",
        "Fees": 89,
        "Currency": "USD",
        "Validity": "60 Days to enter",
        "StayDuration": "30 Days",
        "EntryType": "Single Entry"
      }
    ],
    "DocumentsRequired": [
      "Passport scan with 6 months validity",
      "Passport photo"
    ],
    "Faqs": [
      {
        "Question": "Is health insurance included?",
        "Answer": "Yes, basic medical and emergency insurance approved by UAE immigration is included in the fee."
      }
    ]
  }
];

export const DETAILED_RESTAURANTS: RestaurantDetail[] = [
  {
    "Id": "rest-rasoi-ghar-dubai",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Rasoi Ghar Restaurant Dubai",
    "Cuisine": "100% Pure Vegetarian & Jain Gujarati/Rajasthani Thali",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "PriceLevel": "₹₹ (Moderate)",
    "Address": "Zainal Mohebi Plaza, Sheikh Khalifa Bin Zayed St, Karama, Dubai",
    "OpeningHours": "12:00 PM – 3:30 PM, 7:00 PM – 11:30 PM",
    "Phone": "+971 4 388 5711",
    "Rating": 4.9,
    "ReviewsCount": 420,
    "Images": [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Unlimited Grand Royal Thali served in bronze katoris",
      "Daily changing menu with Dal Baati Churma, Gujarati Kadi, and Khichdi",
      "100% No Onion, No Garlic, No Root vegetables Jain counter",
      "Freshly baked Phulkas and hot Jalebi with Rabdi"
    ],
    "Features": [
      "100% Pure Vegetarian",
      "Strict Jain Separation",
      "Free Valet Parking",
      "Family Seating & Kids Highchairs"
    ],
    "Reviews": [
      {
        "AuthorName": "Bhavik Doshi",
        "AuthorLocation": "Ahmedabad, India",
        "Rating": 5,
        "Title": "Tasted just like home in Gujarat",
        "Comment": "Exceptional service by staff. They ensure every item served is strictly Jain compliant.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-maharaja-bhog-dubai",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Maharaja Bhog Dubai",
    "Cuisine": "Royal Vegetarian Feast & Unlimited Gujarati-Rajasthani Thali",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "PriceLevel": "₹₹ (Moderate)",
    "Address": "Hamsah A Building, Ansar Gallery, Al Karama, Dubai",
    "OpeningHours": "12:00 PM – 3:30 PM, 7:00 PM – 11:30 PM",
    "Phone": "+971 4 396 4999",
    "Rating": 4.8,
    "ReviewsCount": 380,
    "Images": [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Royal 30-item Thali",
      "Kesari Shrikhand",
      "Dal Baati Churma",
      "Paneer Lababdar",
      "Moong Dal Halwa"
    ],
    "Features": [
      "100% Pure Vegetarian",
      "Special Jain Thali",
      "Traditional Bronze Dinnerware",
      "Valet Parking"
    ],
    "Reviews": [
      {
        "AuthorName": "Rakesh Zaveri",
        "AuthorLocation": "Surat, India",
        "Rating": 4.9,
        "Title": "Royal treatment and endless food",
        "Comment": "Staff kept serving hot puries and sweets until we couldn't eat another bite.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-kailash-parbat-dubai",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Kailash Parbat Dubai",
    "Cuisine": "Authentic Sindhi Specialties, Mumbai Chaat & Jain Dining",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "PriceLevel": "₹₹ (Moderate)",
    "Address": "Al Seef St, Bur Dubai & Dubai Marina, Dubai",
    "OpeningHours": "11:00 AM – 11:30 PM",
    "Phone": "+971 4 396 0663",
    "Rating": 4.8,
    "ReviewsCount": 350,
    "Images": [
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Pani Puri with Mineral Water",
      "Sindhi Kadi Chawal",
      "Chole Bhature",
      "Sev Puri",
      "Kulfi Falooda"
    ],
    "Features": [
      "Pure Vegetarian",
      "Custom Jain Preparations",
      "Outdoor Seating Facing Creek",
      "Takeaway & Delivery"
    ],
    "Reviews": [
      {
        "AuthorName": "Nidhi Mehta",
        "AuthorLocation": "Mumbai, India",
        "Rating": 4.8,
        "Title": "Best chaat in Dubai",
        "Comment": "Felt like being back in Mumbai. Crisp puris and fresh chutneys.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-govindas-bangkok",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Govinda's Pure Vegetarian Bangkok",
    "Cuisine": "100% Satvik & Jain Italian / North Indian Vegetarian",
    "City": "Bangkok",
    "Country": "Thailand",
    "PriceLevel": "₹₹ (Moderate)",
    "Address": "Sukhumvit Soi 22, Klongtoey, Bangkok",
    "OpeningHours": "11:30 AM – 3:00 PM, 6:00 PM – 11:00 PM",
    "Phone": "+66 2 663 4970",
    "Rating": 4.9,
    "ReviewsCount": 290,
    "Images": [
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Wood-fired Jain Pizzas without onion/garlic",
      "Creamy Dal Makhani",
      "Homemade Eggless Gnocchi",
      "Paneer Tikka"
    ],
    "Features": [
      "100% Pure Vegetarian",
      "Eggless Kitchen",
      "Dedicated Jain Menu",
      "Walking Distance to Asok BTS"
    ],
    "Reviews": [
      {
        "AuthorName": "Manoj Sanghvi",
        "AuthorLocation": "Rajkot, India",
        "Rating": 5,
        "Title": "A savior for Jain travelers in Bangkok",
        "Comment": "The wood fired pizza with Jain tomato sauce was fantastic.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-shiv-sagar-dubai",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Shiv Sagar Dubai",
    "Cuisine": "Iconic Mumbai Fast Food, Pav Bhaji & South Indian",
    "City": "Dubai",
    "Country": "United Arab Emirates",
    "PriceLevel": "₹ (Budget-Friendly)",
    "Address": "Park Regis Building, Karama, Dubai",
    "OpeningHours": "08:00 AM – 11:30 PM",
    "Phone": "+971 4 396 7080",
    "Rating": 4.8,
    "ReviewsCount": 410,
    "Images": [
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Jain Special Pav Bhaji (Made with banana and tomato)",
      "Crisp Masala Dosa with Sambar",
      "Veg Triple Schezwan Fried Rice",
      "Falooda"
    ],
    "Features": [
      "Pure Veg",
      "Quick Service",
      "Breakfast Special Idli/Vada",
      "Jain Friendly"
    ],
    "Reviews": [
      {
        "AuthorName": "Ketan Shah",
        "AuthorLocation": "Vadodara, India",
        "Rating": 4.9,
        "Title": "Best Jain pav bhaji in UAE",
        "Comment": "Tastes identical to Chowpatty Mumbai. Super fast service.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-navratna-colombo",
    "BrandId": "wanderly",
    "IsDemo": true,
    "Name": "Navratna Pure Vegetarian Colombo",
    "Cuisine": "Fine Dining North & South Indian Jain Cuisine",
    "City": "Colombo",
    "Country": "Sri Lanka",
    "PriceLevel": "₹₹ (Moderate)",
    "Address": "Taj Samudra, Galle Face Centre Rd, Colombo",
    "OpeningHours": "12:30 PM – 3:00 PM, 7:00 PM – 11:00 PM",
    "Phone": "+94 11 244 6622",
    "Rating": 4.9,
    "ReviewsCount": 270,
    "Images": [
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Shahi Paneer Jain Style",
      "Dum Biryani with Mint Raita",
      "Saffron Rasmalai",
      "South Indian Filter Coffee"
    ],
    "Features": [
      "Fine Dining",
      "Pure Veg Cert",
      "Ocean View Ambiance",
      "Private Dining Rooms"
    ],
    "Reviews": [
      {
        "AuthorName": "Pooja Parikh",
        "AuthorLocation": "Ahmedabad, India",
        "Rating": 5,
        "Title": "Luxury dining facing the ocean in Colombo",
        "Comment": "The Jain curries were delicious and non-greasy.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-locavore-bali",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Locavore NXT Ubud Bali",
    "Cuisine": "Hyper-Local Contemporary Indonesian Gastronomy",
    "City": "Bali",
    "Country": "Indonesia",
    "PriceLevel": "$$ (Fine Dining)",
    "Address": "Jl. Dewisita No. 10, Ubud, Bali",
    "OpeningHours": "6:00 PM – 11:00 PM (Tue - Sat)",
    "Phone": "+62 361 977 733",
    "Rating": 4.9,
    "ReviewsCount": 380,
    "Images": [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "16-course modern Indonesian tasting menu celebrating indigenous farmers",
      "Heritage Balinese heirloom rice infused with galangal and coconut",
      "Fermented wild mountain berries with tropical cacao",
      "Natural wine and artisanal botanical cocktail pairing"
    ],
    "Features": [
      "Asia's 50 Best Restaurants",
      "Zero-Waste Kitchen",
      "Open Kitchen Counter",
      "Reservation Required 3 Weeks in Advance"
    ],
    "Reviews": [
      {
        "AuthorName": "Liam Henderson",
        "AuthorLocation": "Sydney, Australia",
        "Rating": 5,
        "Title": "Mind-blowing culinary art",
        "Comment": "Every course tells a story of an Indonesian island. Best dinner in Southeast Asia.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-supanniga-bangkok",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Supanniga Eating Room Bangkok",
    "Cuisine": "Chao Phraya Riverside Heritage Thai Recipes",
    "City": "Bangkok",
    "Country": "Thailand",
    "PriceLevel": "$ (Moderate)",
    "Address": "392/25-26 Maha Rat Rd, Phra Borom Maha Ratchawang, Bangkok",
    "OpeningHours": "11:30 AM – 10:00 PM",
    "Phone": "+66 2 015 4224",
    "Rating": 4.8,
    "ReviewsCount": 320,
    "Images": [
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Grandmother's Massaman Curry with slow-cooked beef",
      "Crispy Catfish with green mango salad",
      "Pad Thai with river prawns",
      "Mango Sticky Rice"
    ],
    "Features": [
      "Wat Arun Sunset View",
      "Outdoor Riverside Deck",
      "Cocktail Bar",
      "Vegetarian Thai Options"
    ],
    "Reviews": [
      {
        "AuthorName": "Amelia Clark",
        "AuthorLocation": "London, UK",
        "Rating": 4.9,
        "Title": "Wat Arun view at sunset is breathtaking",
        "Comment": "The Massaman curry was the best I've tasted in Bangkok.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-candlenut-singapore",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Candlenut Singapore",
    "Cuisine": "World's First Michelin-Starred Peranakan & Straits Kitchen",
    "City": "Singapore",
    "Country": "Singapore",
    "PriceLevel": "$$ (Upscale)",
    "Address": "17A Dempsey Rd, Singapore 249676",
    "OpeningHours": "12:00 PM – 3:00 PM, 6:00 PM – 10:00 PM",
    "Phone": "+65 1800 304 2288",
    "Rating": 4.9,
    "ReviewsCount": 410,
    "Images": [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Ayam Buah Keluak (black nut curry)",
      "Blue Swimmer Crab Curry with turmeric and galangal",
      "Kueh Salat dessert",
      "Westholme Wagyu Rendang"
    ],
    "Features": [
      "1 Michelin Star",
      "Lush Dempsey Hill Forest Setting",
      "Ah-ma-kase Tasting Menu",
      "Sommelier Wine List"
    ],
    "Reviews": [
      {
        "AuthorName": "Julian Wong",
        "AuthorLocation": "Singapore",
        "Rating": 5,
        "Title": "Peranakan cooking elevated to fine art",
        "Comment": "Chef Malcolm Lee's Buah Keluak is unmatched anywhere.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-narisawa-tokyo",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Narisawa Tokyo",
    "Cuisine": "Innovative Satoyama Gastronomy & Japanese Forest Cuisine",
    "City": "Tokyo",
    "Country": "Japan",
    "PriceLevel": "$$ (Fine Dining)",
    "Address": "2 Chome-6-15 Minamiaoyama, Minato City, Tokyo",
    "OpeningHours": "12:00 PM – 3:00 PM, 6:00 PM – 9:30 PM",
    "Phone": "+81 3 5785 1790",
    "Rating": 4.9,
    "ReviewsCount": 450,
    "Images": [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "'Bread of the Forest' baked live at the table",
      "Satoyama Scenery seasonal soup",
      "Charcoal-grilled Kobe Beef",
      "Kiso cedarwood smoked cedar fish"
    ],
    "Features": [
      "2 Michelin Stars",
      "Sustainable Gastronomy Pioneer",
      "World's 50 Best Legend",
      "Japanese Sake Pairings"
    ],
    "Reviews": [
      {
        "AuthorName": "Frederic Laurent",
        "AuthorLocation": "Geneva, Switzerland",
        "Rating": 5,
        "Title": "An unforgettable sensory journey",
        "Comment": "Chef Yoshihiro Narisawa brings the Japanese forest directly to the plate.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-blue-elephant-phuket",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Blue Elephant Royal Thai Phuket",
    "Cuisine": "Royal Thai Cuisine in Historic Sino-Portuguese Mansion",
    "City": "Phuket",
    "Country": "Thailand",
    "PriceLevel": "$$ (Upscale)",
    "Address": "96 Krabi Road, Tambon Talat Nuea, Phuket Town",
    "OpeningHours": "11:30 AM – 10:30 PM",
    "Phone": "+66 76 354 355",
    "Rating": 4.8,
    "ReviewsCount": 360,
    "Images": [
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Royal Green Curry with chicken dumplings",
      "Black Pepper Crab Phuket style",
      "Tom Kha Gai in young coconut",
      "Crispy Duck with tamarind sauce"
    ],
    "Features": [
      "1903 Phra Pitak Chinprada Mansion",
      "Cooking School Onsite",
      "Lush Governor's Gardens",
      "Classic High Ceilings"
    ],
    "Reviews": [
      {
        "AuthorName": "Hannah Scott",
        "AuthorLocation": "Auckland, New Zealand",
        "Rating": 4.9,
        "Title": "Stunning mansion and exceptional food",
        "Comment": "The history of the mansion and the presentation of dishes made it magical.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  },
  {
    "Id": "rest-morning-glory-hoian",
    "BrandId": "travelpro",
    "IsDemo": true,
    "Name": "Morning Glory Signature Hoi An & Da Nang",
    "Cuisine": "Authentic Central Vietnamese Heritage Street Cuisine",
    "City": "Da Nang",
    "Country": "Vietnam",
    "PriceLevel": "$ (Moderate)",
    "Address": "106 Nguyen Thai Hoc St, Old Town, Hoi An / Da Nang",
    "OpeningHours": "10:00 AM – 10:00 PM",
    "Phone": "+84 235 3241 555",
    "Rating": 4.8,
    "ReviewsCount": 390,
    "Images": [
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    "MenuHighlights": [
      "Cao Lau noodles with heritage smoked pork",
      "White Rose dumplings (Banh Bao Banh Vac)",
      "Crispy Banh Xeo pancakes with fresh herbs",
      "Lemongrass Chicken Claypot"
    ],
    "Features": [
      "Historic French-Colonial Shophouse",
      "Open Street Food Cooking Theater",
      "Vegetarian Buddhist Options",
      "Craft Local Beer"
    ],
    "Reviews": [
      {
        "AuthorName": "Lucia Rossi",
        "AuthorLocation": "Milan, Italy",
        "Rating": 4.9,
        "Title": "Best Cao Lau in all of Vietnam",
        "Comment": "The open kitchen shows the noodles being freshly prepared. Incredible flavors.",
        "Date": "October 2026",
        "IsVerified": true
      }
    ]
  }
];


export const DETAILED_CAR_RENTALS: CarRentalDetail[] = [
  {
    Id: "car-perodua-axia-langkawi",
    id: "car-perodua-axia-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Perodua Axia 1.0 G (A)",
    title: "Perodua Axia 1.0 G (A)",
    Subtitle: "Ultra-compact fuel efficient island runabout with easy parking",
    subtitle: "Ultra-compact fuel efficient island runabout with easy parking",
    Category: "Economy",
    category: "Economy",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi International Airport (LGK) / Pantai Cenang / Kuah Jetty",
    location: "Langkawi International Airport (LGK) / Pantai Cenang / Kuah Jetty",
    Seats: 4,
    seats: 4,
    Doors: 5,
    doors: 5,
    LargeBags: 1,
    largeBags: 1,
    SmallBags: 2,
    smallBags: 2,
    Transmission: "Automatic",
    transmission: "Automatic",
    FuelType: "Petrol (22.5 km/L)",
    fuelType: "Petrol (22.5 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 25,
    pricePerDay: 25,
    Currency: "USD",
    currency: "USD",
    Rating: 4.8,
    rating: 4.8,
    ReviewsCount: 168,
    reviewsCount: 168,
    Badge: "Best Budget Deal",
    badge: "Best Budget Deal",
    CancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: 40,
    securityDeposit: 40,
    MinimumAge: 21,
    minimumAge: 21,
    Images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "Automatic Transmission",
      "High Fuel Efficiency (22.5 km/L)",
      "Electric Power Steering",
      "Dual Front Airbags",
      "Bluetooth & USB Audio",
      "Cold Air Conditioning"
    ],
    features: [
      "Automatic Transmission",
      "High Fuel Efficiency (22.5 km/L)",
      "Electric Power Steering",
      "Dual Front Airbags",
      "Bluetooth & USB Audio",
      "Cold Air Conditioning"
    ],
    Inclusions: [
      "Collision Damage Waiver (CDW)",
      "Third Party Liability Insurance",
      "Unlimited Mileage across Langkawi",
      "Free Airport Meet & Greet",
      "24/7 Roadside Assistance",
      "Zero Credit Card Surcharge"
    ],
    inclusions: [
      "Collision Damage Waiver (CDW)",
      "Third Party Liability Insurance",
      "Unlimited Mileage across Langkawi",
      "Free Airport Meet & Greet",
      "24/7 Roadside Assistance",
      "Zero Credit Card Surcharge"
    ],
    Requirements: [
      "Valid Driving License (English / International permit)",
      "Minimum Driver Age: 21 years old",
      "Passport copy for verification",
      "Refundable security deposit ($40 / RM150)"
    ],
    requirements: [
      "Valid Driving License (English / International permit)",
      "Minimum Driver Age: 21 years old",
      "Passport copy for verification",
      "Refundable security deposit ($40 / RM150)"
    ],
    Reviews: [
      {
        AuthorName: "Marcus Vance",
        AuthorLocation: "Melbourne, Australia",
        Rating: 5,
        Title: "Super easy car rental in Langkawi",
        Comment: "The Axia is easy to park everywhere in Cenang. Clean car, ice cold A/C, and very friendly agent handed over keys right outside arrivals.",
        Date: "October 2026",
        IsVerified: true
      }
    ],
    reviews: [
      {
        AuthorName: "Marcus Vance",
        AuthorLocation: "Melbourne, Australia",
        Rating: 5,
        Title: "Super easy car rental in Langkawi",
        Comment: "The Axia is easy to park everywhere in Cenang. Clean car, ice cold A/C, and very friendly agent handed over keys right outside arrivals.",
        Date: "October 2026",
        IsVerified: true
      }
    ]
  },
  {
    Id: "car-perodua-myvi-langkawi",
    id: "car-perodua-myvi-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Perodua Myvi 1.5 H (A)",
    title: "Perodua Myvi 1.5 H (A)",
    Subtitle: "Malaysia's favorite compact hatchback with smart drive assist",
    subtitle: "Malaysia's favorite compact hatchback with smart drive assist",
    Category: "Compact",
    category: "Compact",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi International Airport (LGK) / Kuah Town / Resort Delivery",
    location: "Langkawi International Airport (LGK) / Kuah Town / Resort Delivery",
    Seats: 5,
    seats: 5,
    Doors: 5,
    doors: 5,
    LargeBags: 2,
    largeBags: 2,
    SmallBags: 2,
    smallBags: 2,
    Transmission: "Automatic",
    transmission: "Automatic",
    FuelType: "Petrol (21.1 km/L)",
    fuelType: "Petrol (21.1 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 32,
    pricePerDay: 32,
    Currency: "USD",
    currency: "USD",
    Rating: 4.9,
    rating: 4.9,
    ReviewsCount: 224,
    reviewsCount: 224,
    Badge: "Top Popular Choice",
    badge: "Top Popular Choice",
    CancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: 50,
    securityDeposit: 50,
    MinimumAge: 21,
    minimumAge: 21,
    Images: [
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "1.5L Dual VVT-i Engine",
      "Touchscreen Multimedia System",
      "Keyless Push Start",
      "LED Headlamps & Fog Lights",
      "Digital Climate Control",
      "Advanced Safety Assist (A.S.A)"
    ],
    features: [
      "1.5L Dual VVT-i Engine",
      "Touchscreen Multimedia System",
      "Keyless Push Start",
      "LED Headlamps & Fog Lights",
      "Digital Climate Control",
      "Advanced Safety Assist (A.S.A)"
    ],
    Inclusions: [
      "Comprehensive Collision Damage Waiver",
      "Theft Protection",
      "Free Islandwide Delivery in Langkawi",
      "Unlimited Mileage",
      "24/7 Roadside Assistance"
    ],
    inclusions: [
      "Comprehensive Collision Damage Waiver",
      "Theft Protection",
      "Free Islandwide Delivery in Langkawi",
      "Unlimited Mileage",
      "24/7 Roadside Assistance"
    ],
    Requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old",
      "Passport identification",
      "Security Deposit ($50 / RM200)"
    ],
    requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old",
      "Passport identification",
      "Security Deposit ($50 / RM200)"
    ],
    Reviews: [
      {
        AuthorName: "Chloe Lim",
        AuthorLocation: "Singapore",
        Rating: 5,
        Title: "Smooth rental experience",
        Comment: "Myvi was very responsive for climbing Gunung Raya. Fuel lasted our whole 4 days on one tank.",
        Date: "October 2026",
        IsVerified: true
      }
    ],
    reviews: [
      {
        AuthorName: "Chloe Lim",
        AuthorLocation: "Singapore",
        Rating: 5,
        Title: "Smooth rental experience",
        Comment: "Myvi was very responsive for climbing Gunung Raya. Fuel lasted our whole 4 days on one tank.",
        Date: "October 2026",
        IsVerified: true
      }
    ]
  },
  {
    Id: "car-perodua-bezza-langkawi",
    id: "car-perodua-bezza-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Perodua Bezza 1.3 Premium X (A)",
    title: "Perodua Bezza 1.3 Premium X (A)",
    Subtitle: "Fuel-saving sedan with cavernous 508L luggage boot",
    subtitle: "Fuel-saving sedan with cavernous 508L luggage boot",
    Category: "Sedan",
    category: "Sedan",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi International Airport (LGK) / Jetty / Hotel Delivery",
    location: "Langkawi International Airport (LGK) / Jetty / Hotel Delivery",
    Seats: 5,
    seats: 5,
    Doors: 4,
    doors: 4,
    LargeBags: 3,
    largeBags: 3,
    SmallBags: 2,
    smallBags: 2,
    Transmission: "Automatic",
    transmission: "Automatic",
    FuelType: "Petrol (21.3 km/L)",
    fuelType: "Petrol (21.3 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 35,
    pricePerDay: 35,
    Currency: "USD",
    currency: "USD",
    Rating: 4.8,
    rating: 4.8,
    ReviewsCount: 195,
    reviewsCount: 195,
    Badge: "Spacious Trunk",
    badge: "Spacious Trunk",
    CancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: 50,
    securityDeposit: 50,
    MinimumAge: 21,
    minimumAge: 21,
    Images: [
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "Huge 508-litre luggage capacity",
      "Push Start Button & Smart Key",
      "Front Corner & Reverse Parking Sensors",
      "Bluetooth Handsfree Audio",
      "Split Folding Rear Seats"
    ],
    features: [
      "Huge 508-litre luggage capacity",
      "Push Start Button & Smart Key",
      "Front Corner & Reverse Parking Sensors",
      "Bluetooth Handsfree Audio",
      "Split Folding Rear Seats"
    ],
    Inclusions: [
      "Collision Damage Waiver (CDW)",
      "Third Party Liability Insurance",
      "Unlimited Mileage",
      "Free Airport Meet & Greet Service"
    ],
    inclusions: [
      "Collision Damage Waiver (CDW)",
      "Third Party Liability Insurance",
      "Unlimited Mileage",
      "Free Airport Meet & Greet Service"
    ],
    Requirements: [
      "Valid Driver License",
      "Minimum Driver Age: 21 years old",
      "Passport Identification"
    ],
    requirements: [
      "Valid Driver License",
      "Minimum Driver Age: 21 years old",
      "Passport Identification"
    ],
    Reviews: [],
    reviews: []
  },
  {
    Id: "car-toyota-vios-langkawi",
    id: "car-toyota-vios-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Toyota Vios 1.5 G (A)",
    title: "Toyota Vios 1.5 G (A)",
    Subtitle: "Refined Japanese sedan with quiet cabin & Apple CarPlay",
    subtitle: "Refined Japanese sedan with quiet cabin & Apple CarPlay",
    Category: "Sedan",
    category: "Sedan",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi International Airport (LGK) / Hotel Delivery",
    location: "Langkawi International Airport (LGK) / Hotel Delivery",
    Seats: 5,
    seats: 5,
    Doors: 4,
    doors: 4,
    LargeBags: 3,
    largeBags: 3,
    SmallBags: 2,
    smallBags: 2,
    Transmission: "Automatic (CVT)",
    transmission: "Automatic (CVT)",
    FuelType: "Petrol (19.2 km/L)",
    fuelType: "Petrol (19.2 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 42,
    pricePerDay: 42,
    Currency: "USD",
    currency: "USD",
    Rating: 4.9,
    rating: 4.9,
    ReviewsCount: 178,
    reviewsCount: 178,
    Badge: "Executive Sedan",
    badge: "Executive Sedan",
    CancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: 60,
    securityDeposit: 60,
    MinimumAge: 21,
    minimumAge: 21,
    Images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "9-inch Touchscreen with Apple CarPlay & Android Auto",
      "Paddle Shifters & 7-Speed Sport Sequential Mode",
      "360-Degree Panoramic View Monitor",
      "Blind Spot Monitor & Rear Cross Traffic Alert",
      "Leather Upholstery with Ambient Lighting"
    ],
    features: [
      "9-inch Touchscreen with Apple CarPlay & Android Auto",
      "Paddle Shifters & 7-Speed Sport Sequential Mode",
      "360-Degree Panoramic View Monitor",
      "Blind Spot Monitor & Rear Cross Traffic Alert",
      "Leather Upholstery with Ambient Lighting"
    ],
    Inclusions: [
      "Full Collision Damage Waiver",
      "Theft Protection",
      "Unlimited Island Mileage",
      "Free Airport Meet & Greet"
    ],
    inclusions: [
      "Full Collision Damage Waiver",
      "Theft Protection",
      "Unlimited Island Mileage",
      "Free Airport Meet & Greet"
    ],
    Requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    Reviews: [],
    reviews: []
  },
  {
    Id: "car-toyota-veloz-langkawi",
    id: "car-toyota-veloz-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Toyota Veloz 1.5 (A)",
    title: "Toyota Veloz 1.5 (A)",
    Subtitle: "Modern 7-seater crossover MPV with Toyota Safety Sense",
    subtitle: "Modern 7-seater crossover MPV with Toyota Safety Sense",
    Category: "SUV",
    category: "SUV",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi Airport (LGK) / Islandwide Delivery",
    location: "Langkawi Airport (LGK) / Islandwide Delivery",
    Seats: 7,
    seats: 7,
    Doors: 5,
    doors: 5,
    LargeBags: 3,
    largeBags: 3,
    SmallBags: 3,
    smallBags: 3,
    Transmission: "Automatic (CVT)",
    transmission: "Automatic (CVT)",
    FuelType: "Petrol (18.5 km/L)",
    fuelType: "Petrol (18.5 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 56,
    pricePerDay: 56,
    Currency: "USD",
    currency: "USD",
    Rating: 4.8,
    rating: 4.8,
    ReviewsCount: 120,
    reviewsCount: 120,
    Badge: "7-Seater Crossover",
    badge: "7-Seater Crossover",
    CancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: 60,
    securityDeposit: 60,
    MinimumAge: 21,
    minimumAge: 21,
    Images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "7 Versatile Flexible Seats with Long Sofa Mode",
      "Wireless Apple CarPlay & Android Auto",
      "Wireless Smartphone Charger",
      "Toyota Safety Sense (TSS) with Pre-Collision System",
      "Automatic Rear Blower A/C"
    ],
    features: [
      "7 Versatile Flexible Seats with Long Sofa Mode",
      "Wireless Apple CarPlay & Android Auto",
      "Wireless Smartphone Charger",
      "Toyota Safety Sense (TSS) with Pre-Collision System",
      "Automatic Rear Blower A/C"
    ],
    Inclusions: [
      "Collision Damage Waiver",
      "Theft Protection",
      "Third Party Liability",
      "Unlimited Mileage",
      "24/7 Roadside Assistance"
    ],
    inclusions: [
      "Collision Damage Waiver",
      "Theft Protection",
      "Third Party Liability",
      "Unlimited Mileage",
      "24/7 Roadside Assistance"
    ],
    Requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    Reviews: [],
    reviews: []
  },
  {
    Id: "car-perodua-alza-langkawi",
    id: "car-perodua-alza-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Perodua Alza New Variant 1.5 (A)",
    title: "Perodua Alza New Variant 1.5 (A)",
    Subtitle: "Compact 7-Seater MPV for Island Family Trips",
    subtitle: "Compact 7-Seater MPV for Island Family Trips",
    Category: "MPV",
    category: "MPV",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi Airport (LGK) / Kuah Jetty / Islandwide Self-Drive",
    location: "Langkawi Airport (LGK) / Kuah Jetty / Islandwide Self-Drive",
    Seats: 7,
    seats: 7,
    Doors: 5,
    doors: 5,
    LargeBags: 4,
    largeBags: 4,
    SmallBags: 3,
    smallBags: 3,
    Transmission: "Automatic (D-CVT)",
    transmission: "Automatic (D-CVT)",
    FuelType: "Petrol (22.0 km/L)",
    fuelType: "Petrol (22.0 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 64,
    pricePerDay: 64,
    Currency: "USD",
    currency: "USD",
    Rating: 4.9,
    rating: 4.9,
    ReviewsCount: 185,
    reviewsCount: 185,
    Badge: "Family Favorite MPV",
    badge: "Family Favorite MPV",
    CancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: 50,
    securityDeposit: 50,
    MinimumAge: 21,
    minimumAge: 21,
    Images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "7 Comfortable Seats with 360-View Panoramic Monitor",
      "Individual Rear Air Conditioning Controls",
      "Electronic Parking Brake with Auto Hold",
      "LED Headlamps with Sequential Turn Signals",
      "Apple CarPlay & Android Auto"
    ],
    features: [
      "7 Comfortable Seats with 360-View Panoramic Monitor",
      "Individual Rear Air Conditioning Controls",
      "Electronic Parking Brake with Auto Hold",
      "LED Headlamps with Sequential Turn Signals",
      "Apple CarPlay & Android Auto"
    ],
    Inclusions: [
      "Full Collision Damage Waiver (CDW)",
      "Theft Protection",
      "Unlimited Mileage across Langkawi Island",
      "Free Airport Meet & Greet",
      "24/7 Roadside Assistance"
    ],
    inclusions: [
      "Full Collision Damage Waiver (CDW)",
      "Theft Protection",
      "Unlimited Mileage across Langkawi Island",
      "Free Airport Meet & Greet",
      "24/7 Roadside Assistance"
    ],
    Requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    Reviews: [
      {
        AuthorName: "Tan Wei Ming",
        AuthorLocation: "Kuala Lumpur, Malaysia",
        Rating: 5,
        Title: "Smooth pickup at airport",
        Comment: "Vehicle was spotless and handover took less than 3 minutes. Great mileage for a 7-seater.",
        Date: "October 2026",
        IsVerified: true
      }
    ],
    reviews: [
      {
        AuthorName: "Tan Wei Ming",
        AuthorLocation: "Kuala Lumpur, Malaysia",
        Rating: 5,
        Title: "Smooth pickup at airport",
        Comment: "Vehicle was spotless and handover took less than 3 minutes. Great mileage for a 7-seater.",
        Date: "October 2026",
        IsVerified: true
      }
    ]
  },
  {
    Id: "car-toyota-innova-langkawi",
    id: "car-toyota-innova-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Toyota Innova Crysta 2.0 (A)",
    title: "Toyota Innova Crysta 2.0 (A)",
    Subtitle: "Spacious Premium Executive MPV for Families & Groups",
    subtitle: "Spacious Premium Executive MPV for Families & Groups",
    Category: "MPV",
    category: "MPV",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi Airport / Kuah Town / Island Delivery",
    location: "Langkawi Airport / Kuah Town / Island Delivery",
    Seats: 8,
    seats: 8,
    Doors: 5,
    doors: 5,
    LargeBags: 5,
    largeBags: 5,
    SmallBags: 3,
    smallBags: 3,
    Transmission: "Automatic",
    transmission: "Automatic",
    FuelType: "Petrol (14.5 km/L)",
    fuelType: "Petrol (14.5 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 51,
    pricePerDay: 51,
    Currency: "USD",
    currency: "USD",
    Rating: 4.8,
    rating: 4.8,
    ReviewsCount: 240,
    reviewsCount: 240,
    Badge: "Executive 8-Seater",
    badge: "Executive 8-Seater",
    CancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: 60,
    securityDeposit: 60,
    MinimumAge: 21,
    minimumAge: 21,
    Images: [
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "8-Passenger Seating Capacity with Plush Cushions",
      "Dual Automatic Climate Control with Ceiling Air Vents",
      "Rear Reclining Captain Seats",
      "Power Door Locks & Remote Keyless Entry",
      "Touchscreen Navigation System"
    ],
    features: [
      "8-Passenger Seating Capacity with Plush Cushions",
      "Dual Automatic Climate Control with Ceiling Air Vents",
      "Rear Reclining Captain Seats",
      "Power Door Locks & Remote Keyless Entry",
      "Touchscreen Navigation System"
    ],
    Inclusions: [
      "Collision Damage Waiver",
      "Theft Protection",
      "Unlimited Island Mileage",
      "24/7 Roadside Assistance",
      "Free Airport Pickup & Return"
    ],
    inclusions: [
      "Collision Damage Waiver",
      "Theft Protection",
      "Unlimited Island Mileage",
      "24/7 Roadside Assistance",
      "Free Airport Pickup & Return"
    ],
    Requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    Reviews: [],
    reviews: []
  },
  {
    Id: "car-honda-nbox-langkawi",
    id: "car-honda-nbox-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Honda N-Box Custom 0.7 Turbo (A)",
    title: "Honda N-Box Custom 0.7 Turbo (A)",
    Subtitle: "Chic & Compact Island Cruiser with Electric Sliding Doors",
    subtitle: "Chic & Compact Island Cruiser with Electric Sliding Doors",
    Category: "Compact",
    category: "Compact",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi Beach Hopping / Cenang / Airport",
    location: "Langkawi Beach Hopping / Cenang / Airport",
    Seats: 4,
    seats: 4,
    Doors: 5,
    doors: 5,
    LargeBags: 2,
    largeBags: 2,
    SmallBags: 2,
    smallBags: 2,
    Transmission: "Automatic (CVT)",
    transmission: "Automatic (CVT)",
    FuelType: "Petrol (24.0 km/L)",
    fuelType: "Petrol (24.0 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 48,
    pricePerDay: 48,
    Currency: "USD",
    currency: "USD",
    Rating: 4.7,
    rating: 4.7,
    ReviewsCount: 95,
    reviewsCount: 95,
    Badge: "Trending Japanese Style",
    badge: "Trending Japanese Style",
    CancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: 50,
    securityDeposit: 50,
    MinimumAge: 21,
    minimumAge: 21,
    Images: [
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "Dual Power Sliding Doors with Remote Opening",
      "Ultra High Headroom with Panoramic Window View",
      "Honda SENSING Active Safety Suite",
      "9-inch HD Infotainment Screen",
      "Superb Fuel Economy (24 km/L)"
    ],
    features: [
      "Dual Power Sliding Doors with Remote Opening",
      "Ultra High Headroom with Panoramic Window View",
      "Honda SENSING Active Safety Suite",
      "9-inch HD Infotainment Screen",
      "Superb Fuel Economy (24 km/L)"
    ],
    Inclusions: [
      "Collision Damage Waiver",
      "Unlimited Mileage",
      "Third Party Liability",
      "24/7 Islandwide Emergency Help"
    ],
    inclusions: [
      "Collision Damage Waiver",
      "Unlimited Mileage",
      "Third Party Liability",
      "24/7 Islandwide Emergency Help"
    ],
    Requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    Reviews: [],
    reviews: []
  },
  {
    Id: "car-toyota-alphard-langkawi",
    id: "car-toyota-alphard-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Toyota Alphard Executive Lounge 2.5 (A)",
    title: "Toyota Alphard Executive Lounge 2.5 (A)",
    Subtitle: "First-Class VIP Cabin with Ottoman Leather Recliners & Sunroof",
    subtitle: "First-Class VIP Cabin with Ottoman Leather Recliners & Sunroof",
    Category: "Luxury",
    category: "Luxury",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi VIP Airport Terminal / 5-Star Luxury Resorts",
    location: "Langkawi VIP Airport Terminal / 5-Star Luxury Resorts",
    Seats: 7,
    seats: 7,
    Doors: 5,
    doors: 5,
    LargeBags: 5,
    largeBags: 5,
    SmallBags: 4,
    smallBags: 4,
    Transmission: "Automatic",
    transmission: "Automatic",
    FuelType: "Petrol (12.5 km/L)",
    fuelType: "Petrol (12.5 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 120,
    pricePerDay: 120,
    Currency: "USD",
    currency: "USD",
    Rating: 5.0,
    rating: 5.0,
    ReviewsCount: 88,
    reviewsCount: 88,
    Badge: "VIP Luxury",
    badge: "VIP Luxury",
    CancellationPolicy: "Free cancellation up to 72 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 72 hours before pickup.",
    SecurityDeposit: 150,
    securityDeposit: 150,
    MinimumAge: 25,
    minimumAge: 25,
    Images: [
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "Electric Pilot Ottoman Recliner Chairs with Heating & Ventilation",
      "JBL Premium Surround Sound System with 17 Speakers",
      "Dual Power Panoramic Moonroof",
      "Nanoe-X Air Purification Climate Control",
      "Ambient 16-Color Ceiling LED Lighting"
    ],
    features: [
      "Electric Pilot Ottoman Recliner Chairs with Heating & Ventilation",
      "JBL Premium Surround Sound System with 17 Speakers",
      "Dual Power Panoramic Moonroof",
      "Nanoe-X Air Purification Climate Control",
      "Ambient 16-Color Ceiling LED Lighting"
    ],
    Inclusions: [
      "Comprehensive Zero-Excess Insurance",
      "VIP Fast-Track Airport Handover",
      "Full Concierge Support",
      "Unlimited Island Mileage"
    ],
    inclusions: [
      "Comprehensive Zero-Excess Insurance",
      "VIP Fast-Track Airport Handover",
      "Full Concierge Support",
      "Unlimited Island Mileage"
    ],
    Requirements: [
      "Valid International / Malaysian Driver License",
      "Minimum Driver Age: 25 years old",
      "Security Deposit ($150 / RM650)"
    ],
    requirements: [
      "Valid International / Malaysian Driver License",
      "Minimum Driver Age: 25 years old",
      "Security Deposit ($150 / RM650)"
    ],
    Reviews: [],
    reviews: []
  },
  {
    Id: "car-toyota-hilux-langkawi",
    id: "car-toyota-hilux-langkawi",
    BrandId: "travelpro",
    brandId: "travelpro",
    IsDemo: true,
    isDemo: true,
    Title: "Toyota Hilux 4x4 Double Cab 2.4 (A)",
    title: "Toyota Hilux 4x4 Double Cab 2.4 (A)",
    Subtitle: "Rugged All-Terrain 4WD Pickup for Island Adventures & Cargo",
    subtitle: "Rugged All-Terrain 4WD Pickup for Island Adventures & Cargo",
    Category: "SUV",
    category: "SUV",
    City: "Langkawi",
    city: "Langkawi",
    Country: "Malaysia",
    country: "Malaysia",
    Location: "Langkawi International Airport (LGK) / Kuah Town",
    location: "Langkawi International Airport (LGK) / Kuah Town",
    Seats: 5,
    seats: 5,
    Doors: 4,
    doors: 4,
    LargeBags: 6,
    largeBags: 6,
    SmallBags: 4,
    smallBags: 4,
    Transmission: "Automatic 4x4",
    transmission: "Automatic 4x4",
    FuelType: "Diesel (13.8 km/L)",
    fuelType: "Diesel (13.8 km/L)",
    HasAirConditioning: true,
    hasAirConditioning: true,
    Mileage: "Unlimited Mileage",
    mileage: "Unlimited Mileage",
    PricePerDay: 75,
    pricePerDay: 75,
    Currency: "USD",
    currency: "USD",
    Rating: 4.8,
    rating: 4.8,
    ReviewsCount: 112,
    reviewsCount: 112,
    Badge: "All-Terrain 4x4",
    badge: "All-Terrain 4x4",
    CancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    cancellationPolicy: "Free cancellation up to 48 hours before pickup.",
    SecurityDeposit: 80,
    securityDeposit: 80,
    MinimumAge: 21,
    minimumAge: 21,
    Images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80"
    ],
    images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80"
    ],
    Features: [
      "Selectable 4WD (4H, 4L, 2H) with Rear Differential Lock",
      "Robust Canopy Cargo Bed for Diving Equipment & Luggage",
      "Heavy-Duty Suspension & High Ground Clearance",
      "Touchscreen Display with Bluetooth",
      "Cruise Control & Reversing Camera"
    ],
    features: [
      "Selectable 4WD (4H, 4L, 2H) with Rear Differential Lock",
      "Robust Canopy Cargo Bed for Diving Equipment & Luggage",
      "Heavy-Duty Suspension & High Ground Clearance",
      "Touchscreen Display with Bluetooth",
      "Cruise Control & Reversing Camera"
    ],
    Inclusions: [
      "Full Collision Damage Waiver",
      "Theft Protection",
      "Unlimited Mileage",
      "Free Airport Meet & Greet"
    ],
    inclusions: [
      "Full Collision Damage Waiver",
      "Theft Protection",
      "Unlimited Mileage",
      "Free Airport Meet & Greet"
    ],
    Requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    requirements: [
      "Valid Driving License",
      "Minimum Driver Age: 21 years old"
    ],
    Reviews: [],
    reviews: []
  }
];
