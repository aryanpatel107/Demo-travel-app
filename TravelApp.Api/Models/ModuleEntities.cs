using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TravelApp.Api.Models;

public class ModuleReview
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string AuthorName { get; set; } = string.Empty;
    public string AuthorLocation { get; set; } = string.Empty;
    public double Rating { get; set; } = 5.0;
    public string Title { get; set; } = string.Empty;
    public string Comment { get; set; } = string.Empty;
    public string Date { get; set; } = "October 2026";
    public bool IsVerified { get; set; } = true;
}

public class FaqItem
{
    public string Question { get; set; } = string.Empty;
    public string Answer { get; set; } = string.Empty;
}

public class RoomType
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string Name { get; set; } = string.Empty;
    public string Occupancy { get; set; } = "2 Adults, 1 Child";
    public string Bedding { get; set; } = "1 King Bed or 2 Twin Beds";
    public string Size { get; set; } = "38 sq.m";
    public decimal PricePerNight { get; set; }
    public string Currency { get; set; } = "INR";
    public string CancellationRule { get; set; } = "Free cancellation up to 48 hours before check-in";
    public List<string> Amenities { get; set; } = new();
    public string ImageUrl { get; set; } = string.Empty;
}

public class Hotel
{
    [Key]
    public string Id { get; set; } = string.Empty; // Slug
    public string DestinationId { get; set; } = string.Empty;
    public string BrandId { get; set; } = "wanderly"; // wanderly | travelpro
    public bool IsDemo { get; set; } = true;
    public string Name { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string StarRating { get; set; } = "5★";
    public string PropertyCategory { get; set; } = "Hotel"; // Hotel, Villa, Apartment, Resort
    public string Description { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string CheckInTime { get; set; } = "14:00";
    public string CheckOutTime { get; set; } = "12:00";
    public decimal PriceFrom { get; set; }
    [NotMapped]
    public decimal Price => PriceFrom;
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "night";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public double Rating { get; set; } = 4.8;
    public int ReviewsCount { get; set; } = 120;
    public string Badge { get; set; } = string.Empty;
    public List<string> Images { get; set; } = new();
    public List<string> Amenities { get; set; } = new();
    public List<string> Policies { get; set; } = new();
    public List<RoomType> RoomTypes { get; set; } = new();
    public List<ModuleReview> Reviews { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class TourItineraryItem
{
    public string TimeSlot { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class Tour
{
    [Key]
    public string Id { get; set; } = string.Empty; // Slug
    public string DestinationId { get; set; } = string.Empty;
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Duration { get; set; } = "6 Hours";
    public decimal Price { get; set; }
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string Category { get; set; } = "Desert Safari";
    public double Rating { get; set; } = 4.9;
    public int ReviewsCount { get; set; } = 320;
    public string MeetingPoint { get; set; } = string.Empty;
    public string CancellationPolicy { get; set; } = "Free cancellation up to 24 hours in advance";
    public List<string> Images { get; set; } = new();
    public List<string> Highlights { get; set; } = new();
    public List<TourItineraryItem> Itinerary { get; set; } = new();
    public List<string> Inclusions { get; set; } = new();
    public List<string> Exclusions { get; set; } = new();
    public List<ModuleReview> Reviews { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class DayItinerary
{
    public int Day { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Meals { get; set; } = "Breakfast";
    public string Hotel { get; set; } = string.Empty;
}

public class HolidayPackage
{
    [Key]
    public string Id { get; set; } = string.Empty; // Slug
    public string DestinationId { get; set; } = string.Empty;
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public int DurationDays { get; set; } = 5;
    public int DurationNights { get; set; } = 4;
    public decimal Price { get; set; }
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string Badge { get; set; } = "Bestseller";
    public double Rating { get; set; } = 4.9;
    public int ReviewsCount { get; set; } = 180;
    public List<string> Destinations { get; set; } = new();
    public List<string> Images { get; set; } = new();
    public List<string> HotelsIncluded { get; set; } = new();
    public List<DayItinerary> DayWiseItinerary { get; set; } = new();
    public List<string> Inclusions { get; set; } = new();
    public List<string> Exclusions { get; set; } = new();
    public List<string> DepartureDates { get; set; } = new();
    public List<string> Terms { get; set; } = new();
    public List<ModuleReview> Reviews { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class TransferLocation
{
    public string Name { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string? Code { get; set; }
}

public class TransferVehicle
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string VehicleModel { get; set; } = string.Empty;
    public string Category { get; set; } = "Sedan";
    public int MaxPax { get; set; } = 4;
    public int MaxBags { get; set; } = 3;
    public decimal Price { get; set; }
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "vehicle";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string ImageUrl { get; set; } = string.Empty;
    public List<string> Features { get; set; } = new();
}

public class TransferVehicleMaster
{
    [Key]
    public string Id { get; set; } = string.Empty; // e.g. "veh-sedan", "veh-innova-crysta"
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = "Sedan"; // Sedan, SUV, MPV, Ertiga, Van, Minibus, Luxury
    public int Seats { get; set; } = 4;
    public int Luggage { get; set; } = 3;
    public bool Ac { get; set; } = true;
    public string Image { get; set; } = string.Empty;
    public List<string> Gallery { get; set; } = new();
    public List<string> Features { get; set; } = new();
    public decimal BaseRatePerKm { get; set; } = 14.0m;
    public decimal MinimumFare { get; set; } = 1200.0m;
    [NotMapped]
    public decimal Price => MinimumFare;
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "vehicle";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
}

public class TransferService
{
    [Key]
    public string Id { get; set; } = string.Empty; // Slug
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Title { get; set; } = string.Empty;
    public string Route { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string TransferType { get; set; } = "AIRPORT"; // 'AIRPORT' | 'INTERCITY'
    public TransferLocation From { get; set; } = new();
    public TransferLocation To { get; set; } = new();
    public string Distance { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public int DistanceKm { get; set; } = 0;
    public int DurationMinutes { get; set; } = 0;
    public decimal Price { get; set; }
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "vehicle";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string? Badge { get; set; }
    public bool MeetAndGreet { get; set; } = true;
    public bool FlightTracking { get; set; } = true;
    public int FreeWaitingMinutes { get; set; } = 60;
    public bool TollsIncluded { get; set; } = true;
    public List<string> DriverLanguages { get; set; } = new() { "English", "Hindi" };
    public List<string> Inclusions { get; set; } = new();
    public List<string> Exclusions { get; set; } = new();
    public string LuggageRules { get; set; } = "Standard 1 check-in bag + 1 cabin handbag per passenger.";
    public string CancellationPolicy { get; set; } = "Free cancellation up to 24 hours before scheduled pickup time.";
    public double Rating { get; set; } = 4.8;
    public int ReviewsCount { get; set; } = 85;
    public List<string> Images { get; set; } = new();
    public List<TransferVehicle> VehicleTypes { get; set; } = new();
    public List<FaqItem> Faqs { get; set; } = new();
    public List<ModuleReview> Reviews { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class VisaTypeDetail
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string Name { get; set; } = string.Empty;
    public string ProcessingTime { get; set; } = "3 to 4 Working Days";
    public decimal Fees { get; set; }
    [NotMapped]
    public decimal Price => Fees;
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string Validity { get; set; } = "60 Days";
    public string StayDuration { get; set; } = "30 Days";
    public string EntryType { get; set; } = "Single Entry";
}

public class VisaService
{
    [Key]
    public string Id { get; set; } = string.Empty; // Slug
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Country { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string HeroImage { get; set; } = string.Empty;
    [NotMapped]
    public decimal Price => VisaTypes.FirstOrDefault()?.Fees ?? 0m;
    [NotMapped]
    public string Currency => VisaTypes.FirstOrDefault()?.Currency ?? "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public double Rating { get; set; } = 4.9;
    public int SuccessRate { get; set; } = 99;
    [NotMapped]
    public int VisaTypesCount { get; set; } = 1;
    public List<VisaTypeDetail> VisaTypes { get; set; } = new();
    public List<string> DocumentsRequired { get; set; } = new();
    public List<FaqItem> Faqs { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class RestaurantItem
{
    [Key]
    public string Id { get; set; } = string.Empty; // Slug
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Name { get; set; } = string.Empty;
    public string Cuisine { get; set; } = "Pure Vegetarian & Jain";
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string PriceLevel { get; set; } = "₹₹ (Moderate)";
    public decimal Price { get; set; } = 450m;
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public bool IsVeg { get; set; } = true;
    [NotMapped]
    public bool IsJainAvailable { get; set; } = false;
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string Address { get; set; } = string.Empty;
    public string OpeningHours { get; set; } = "12:00 PM – 3:30 PM, 7:00 PM – 11:30 PM";
    public string Phone { get; set; } = string.Empty;
    public double Rating { get; set; } = 4.8;
    public int ReviewsCount { get; set; } = 240;
    public List<string> Images { get; set; } = new();
    public List<string> MenuHighlights { get; set; } = new();
    public List<string> Features { get; set; } = new();
    public List<ModuleReview> Reviews { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class FlightEnquiry
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string BrandId { get; set; } = "wanderly";
    public string TripType { get; set; } = "one-way"; // one-way | round-trip
    public string OriginCity { get; set; } = string.Empty;
    public string DestinationCity { get; set; } = string.Empty;
    public string DepartureDate { get; set; } = string.Empty;
    public string? ReturnDate { get; set; }
    public int Passengers { get; set; } = 1;
    public string CabinClass { get; set; } = "Economy";
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public string Status { get; set; } = "New"; // New | Contacted | Quoted | Closed
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class CarRental
{
    [Key]
    public string Id { get; set; } = string.Empty; // Slug (e.g. car-perodua-myvi-langkawi)
    public string BrandId { get; set; } = "travelpro";
    public bool IsDemo { get; set; } = true;
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string Category { get; set; } = "Compact"; // Economy, Compact, Sedan, SUV, MPV, Luxury
    public string City { get; set; } = "Langkawi";
    public string Country { get; set; } = "Malaysia";
    public string Location { get; set; } = "Langkawi International Airport (LGK) / Islandwide Delivery";
    public int Seats { get; set; } = 5;
    public int Doors { get; set; } = 4;
    public int LargeBags { get; set; } = 2;
    public int SmallBags { get; set; } = 2;
    public string Transmission { get; set; } = "Automatic"; // Automatic / Manual
    public string FuelType { get; set; } = "Petrol"; // Petrol / Diesel / Hybrid / Electric
    public bool HasAirConditioning { get; set; } = true;
    public string Mileage { get; set; } = "Unlimited Mileage";
    public decimal PricePerDay { get; set; } = 32m;
    [NotMapped]
    public decimal Price => PricePerDay;
    public string Currency { get; set; } = "USD";
    [NotMapped]
    public string PriceUnit { get; set; } = "vehicle";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public double Rating { get; set; } = 4.9;
    public int ReviewsCount { get; set; } = 142;
    public string Badge { get; set; } = "Popular Choice";
    public string CancellationPolicy { get; set; } = "Free cancellation up to 48 hours before pickup";
    public decimal SecurityDeposit { get; set; } = 50m;
    public int MinimumAge { get; set; } = 21;
    public List<string> Images { get; set; } = new();
    public List<string> Features { get; set; } = new();
    public List<string> Inclusions { get; set; } = new();
    public List<string> Requirements { get; set; } = new();
    public List<ModuleReview> Reviews { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class FlightOffer
{
    [Key]
    public string Id { get; set; } = string.Empty; // e.g. "flt-ek501-bom-dxb"
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Airline { get; set; } = string.Empty;
    public string FlightNumber { get; set; } = string.Empty;
    public string OriginCity { get; set; } = string.Empty;
    public string DestinationCity { get; set; } = string.Empty;
    public string OriginAirport { get; set; } = string.Empty;
    public string DestinationAirport { get; set; } = string.Empty;
    public string DepartureTime { get; set; } = string.Empty;
    public string ArrivalTime { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public string Stops { get; set; } = "Non-Stop";
    public string CabinClass { get; set; } = "Economy";
    public decimal Price { get; set; }
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string BaggageAllowance { get; set; } = "30 Kg Check-in + 7 Kg Cabin";
    public string MealIncluded { get; set; } = "Complimentary Pure Veg / Jain Meal";
    public int AvailableSeats { get; set; } = 18;
    public string AirlineLogo { get; set; } = string.Empty;
    public List<string> Inclusions { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class CruiseCabinType
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string Name { get; set; } = "Interior Stateroom";
    public string Occupancy { get; set; } = "2 Guests";
    public string Deck { get; set; } = "Deck 5-8";
    public string Size { get; set; } = "18 sq.m";
    public decimal PricePerPerson { get; set; }
    [NotMapped]
    public decimal Price => PricePerPerson;
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string ImageUrl { get; set; } = string.Empty;
    public List<string> Amenities { get; set; } = new();
}

public class CruiseItineraryDay
{
    public int Day { get; set; }
    public string Port { get; set; } = string.Empty;
    public string Arrive { get; set; } = "08:00";
    public string Depart { get; set; } = "18:00";
    public string Activity { get; set; } = string.Empty;
}

public class Cruise
{
    [Key]
    public string Id { get; set; } = string.Empty; // Slug
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string CruiseLine { get; set; } = string.Empty;
    public string ShipName { get; set; } = string.Empty;
    public string DeparturePort { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public int DurationDays { get; set; } = 4;
    public int DurationNights { get; set; } = 3;
    public decimal Price { get; set; }
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string Badge { get; set; } = "Popular Sailing";
    public double Rating { get; set; } = 4.9;
    public int ReviewsCount { get; set; } = 160;
    public List<string> Images { get; set; } = new();
    public List<string> PortsOfCall { get; set; } = new();
    public List<string> Inclusions { get; set; } = new();
    public List<string> Exclusions { get; set; } = new();
    public List<string> SailingDates { get; set; } = new();
    public List<CruiseCabinType> CabinTypes { get; set; } = new();
    public List<CruiseItineraryDay> Itinerary { get; set; } = new();
    public List<ModuleReview> Reviews { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class BuildPackageItem
{
    [Key]
    public string Id { get; set; } = string.Empty; // Slug
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public int DurationDays { get; set; } = 5;
    public int DurationNights { get; set; } = 4;
    public decimal BasePrice { get; set; }
    public int DiscountPercentage { get; set; } = 20;
    public decimal FinalPrice { get; set; }
    [NotMapped]
    public decimal Price => FinalPrice > 0 ? FinalPrice : BasePrice;
    public string Currency { get; set; } = "INR";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    public string IncludedHotel { get; set; } = string.Empty;
    public string IncludedFlight { get; set; } = string.Empty;
    public string IncludedTransfer { get; set; } = string.Empty;
    public List<string> IncludedTours { get; set; } = new();
    public List<string> Highlights { get; set; } = new();
    public List<string> Images { get; set; } = new();
    public List<ModuleReview> Reviews { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Booking
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    
    [Required]
    [MaxLength(64)]
    public string BookingReference { get; set; } = string.Empty; // e.g. "GT-HTL-102948"

    [Required]
    [MaxLength(32)]
    public string BrandId { get; set; } = "wanderly";

    public string? UserId { get; set; }

    [Required]
    [MaxLength(32)]
    public string ModuleType { get; set; } = string.Empty; // HOTEL, TOUR, PACKAGE, FLIGHT, TRANSFER, VISA, RESTAURANT, BUILDPACKAGE, CRUISE, CARRENTAL

    [Required]
    [MaxLength(128)]
    public string ItemId { get; set; } = string.Empty;

    [Required]
    [MaxLength(256)]
    public string ItemTitle { get; set; } = string.Empty;

    public string? ItemSubtitle { get; set; }
    public string? ItemImage { get; set; }

    [Required]
    [MaxLength(128)]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    [MaxLength(128)]
    public string CustomerEmail { get; set; } = string.Empty;

    [Required]
    [MaxLength(64)]
    public string CustomerPhone { get; set; } = string.Empty;

    public string? SpecialRequests { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }

    [MaxLength(128)]
    public string OptionName { get; set; } = string.Empty; // Room type, cabin, slot, vehicle, etc.

    public int GuestsCount { get; set; } = 1;
    public int AdultsCount { get; set; } = 1;
    public int ChildrenCount { get; set; } = 0;
    public int InfantsCount { get; set; } = 0;

    public string? GuestDetailsJson { get; set; }

    public decimal BasePrice { get; set; }
    public decimal TaxesAndFees { get; set; }
    public decimal Discount { get; set; }
    public decimal TotalPrice { get; set; }

    [MaxLength(16)]
    public string Currency { get; set; } = "INR";

    [Required]
    [MaxLength(32)]
    public string BookingStatus { get; set; } = "Confirmed"; // Confirmed | Pending | Voucher Issued | Cancelled | Completed

    [Required]
    [MaxLength(32)]
    public string PaymentStatus { get; set; } = "Paid"; // Paid | Pending | Refunded

    [MaxLength(64)]
    public string VoucherNumber { get; set; } = string.Empty;

    public DateTime? VoucherIssuedAt { get; set; }

    public DateTime? CancelledAt { get; set; }
    public string? CancellationReason { get; set; }

    public string? BookingDetailsJson { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

// ==========================================
// MODULE MEDIA & LOCATION MASTER ENTITIES
// ==========================================
public class EntityMedia
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string EntityId { get; set; } = string.Empty;
    public string Module { get; set; } = string.Empty; // "HOTEL", "TOUR", "PACKAGE", "TRANSFER", "FLIGHT", "VISA", "RESTAURANT", "BUILDPACKAGE", "CRUISE"
    public string Role { get; set; } = "gallery"; // "main" | "gallery"
    public int SortOrder { get; set; } = 0;
    public string Url { get; set; } = string.Empty;
    public string Alt { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public bool IsPlaceholder { get; set; } = false;
    public string? License { get; set; } = string.Empty;
    public string? Source { get; set; } = string.Empty;
}

public class TourMedia : EntityMedia { }
public class TransferVehicleMedia : EntityMedia { }
public class PackageMedia : EntityMedia { }
public class HotelMedia : EntityMedia { }
public class FlightMedia : EntityMedia { }
public class VisaMedia : EntityMedia { }
public class RestaurantMedia : EntityMedia { }
public class CruiseMedia : EntityMedia { }
public class BuildPackageMedia : EntityMedia { }

public class LocationImage
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string DestinationKey { get; set; } = string.Empty; // e.g. "dwarka-somnath", "varanasi", "dubai", "bali"
    public string Name { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public string Alt { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}


