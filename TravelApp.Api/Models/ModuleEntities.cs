using System.ComponentModel.DataAnnotations;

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
    public string Currency { get; set; } = "INR";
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
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Duration { get; set; } = "6 Hours";
    public decimal Price { get; set; }
    public string Currency { get; set; } = "INR";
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
    public string BrandId { get; set; } = "wanderly";
    public bool IsDemo { get; set; } = true;
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public int DurationDays { get; set; } = 5;
    public int DurationNights { get; set; } = 4;
    public decimal Price { get; set; }
    public string Currency { get; set; } = "INR";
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

public class TransferVehicle
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string VehicleModel { get; set; } = string.Empty;
    public string Category { get; set; } = "Sedan";
    public int MaxPax { get; set; } = 4;
    public int MaxBags { get; set; } = 3;
    public decimal Price { get; set; }
    public string Currency { get; set; } = "INR";
    public string ImageUrl { get; set; } = string.Empty;
    public List<string> Features { get; set; } = new();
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
    public string LuggageRules { get; set; } = "Standard 1 check-in bag + 1 cabin handbag per passenger.";
    public string CancellationPolicy { get; set; } = "Free cancellation up to 6 hours before scheduled pickup time.";
    public double Rating { get; set; } = 4.8;
    public int ReviewsCount { get; set; } = 85;
    public List<string> Images { get; set; } = new();
    public List<TransferVehicle> VehicleTypes { get; set; } = new();
    public List<ModuleReview> Reviews { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class VisaTypeDetail
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string Name { get; set; } = string.Empty;
    public string ProcessingTime { get; set; } = "3 to 4 Working Days";
    public decimal Fees { get; set; }
    public string Currency { get; set; } = "INR";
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
    public double Rating { get; set; } = 4.9;
    public int SuccessRate { get; set; } = 99;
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
    public string Currency { get; set; } = "USD";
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


