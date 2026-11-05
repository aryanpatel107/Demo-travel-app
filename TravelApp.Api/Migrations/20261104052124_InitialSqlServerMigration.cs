using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace TravelApp.Api.Migrations
{
    /// <inheritdoc />
    public partial class InitialSqlServerMigration : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Bookings",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BookingReference = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ModuleType = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    ItemId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    ItemTitle = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    ItemSubtitle = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ItemImage = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CustomerName = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    CustomerEmail = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    CustomerPhone = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    SpecialRequests = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    EndDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    OptionName = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    GuestsCount = table.Column<int>(type: "int", nullable: false),
                    AdultsCount = table.Column<int>(type: "int", nullable: false),
                    ChildrenCount = table.Column<int>(type: "int", nullable: false),
                    InfantsCount = table.Column<int>(type: "int", nullable: false),
                    GuestDetailsJson = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    BasePrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    TaxesAndFees = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Discount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    TotalPrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    BookingStatus = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    PaymentStatus = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    VoucherNumber = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    VoucherIssuedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CancelledAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CancellationReason = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    BookingDetailsJson = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Bookings", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Brands",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Slug = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    Hostname = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    ExternalWebsiteId = table.Column<int>(type: "int", nullable: true),
                    LogoUrl = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PrimaryColor = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SecondaryColor = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    FontFamily = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ContactEmail = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ContactPhone = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CurrencyCode = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CurrencyName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    LanguageCode = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    LanguageName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    FooterCopyright = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Brands", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "BuildPackageItems",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Subtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    City = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Country = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DurationDays = table.Column<int>(type: "int", nullable: false),
                    DurationNights = table.Column<int>(type: "int", nullable: false),
                    BasePrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    DiscountPercentage = table.Column<int>(type: "int", nullable: false),
                    FinalPrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IncludedHotel = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IncludedFlight = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IncludedTransfer = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IncludedTours = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Highlights = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Images = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Reviews = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BuildPackageItems", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "CarRentals",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Subtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Category = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    City = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Country = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Location = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Seats = table.Column<int>(type: "int", nullable: false),
                    Doors = table.Column<int>(type: "int", nullable: false),
                    LargeBags = table.Column<int>(type: "int", nullable: false),
                    SmallBags = table.Column<int>(type: "int", nullable: false),
                    Transmission = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    FuelType = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    HasAirConditioning = table.Column<bool>(type: "bit", nullable: false),
                    Mileage = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PricePerDay = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    ReviewsCount = table.Column<int>(type: "int", nullable: false),
                    Badge = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CancellationPolicy = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SecurityDeposit = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    MinimumAge = table.Column<int>(type: "int", nullable: false),
                    Images = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Features = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Inclusions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Requirements = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Reviews = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CarRentals", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ContactMessages",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Email = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Message = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ContactMessages", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Cruises",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Subtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CruiseLine = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ShipName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DeparturePort = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    City = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Country = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DurationDays = table.Column<int>(type: "int", nullable: false),
                    DurationNights = table.Column<int>(type: "int", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Badge = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    ReviewsCount = table.Column<int>(type: "int", nullable: false),
                    Images = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PortsOfCall = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Inclusions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Exclusions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SailingDates = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CabinTypes = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Itinerary = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Reviews = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Cruises", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Destinations",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Country = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    LongDescription = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: true),
                    ImageUrl = table.Column<string>(type: "nvarchar(1024)", maxLength: 1024, nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    DurationDays = table.Column<int>(type: "int", nullable: false),
                    Duration = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: true),
                    Tags = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    Brand = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Destinations", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "FlightEnquiries",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    TripType = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    OriginCity = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DestinationCity = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DepartureDate = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ReturnDate = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Passengers = table.Column<int>(type: "int", nullable: false),
                    CabinClass = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CustomerName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CustomerEmail = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CustomerPhone = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FlightEnquiries", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "FlightOffers",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Airline = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    FlightNumber = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    OriginCity = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    DestinationCity = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    OriginAirport = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DestinationAirport = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DepartureTime = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ArrivalTime = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Duration = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Stops = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CabinClass = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BaggageAllowance = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    MealIncluded = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    AvailableSeats = table.Column<int>(type: "int", nullable: false),
                    AirlineLogo = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Inclusions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FlightOffers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "HolidayPackages",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Subtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DurationDays = table.Column<int>(type: "int", nullable: false),
                    DurationNights = table.Column<int>(type: "int", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Badge = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    ReviewsCount = table.Column<int>(type: "int", nullable: false),
                    Destinations = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Images = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    HotelsIncluded = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DayWiseItinerary = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Inclusions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Exclusions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DepartureDates = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Terms = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Reviews = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HolidayPackages", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Hotels",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    City = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Country = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StarRating = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PropertyCategory = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Address = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Latitude = table.Column<double>(type: "float", nullable: false),
                    Longitude = table.Column<double>(type: "float", nullable: false),
                    CheckInTime = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CheckOutTime = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PriceFrom = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    ReviewsCount = table.Column<int>(type: "int", nullable: false),
                    Badge = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Images = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Amenities = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Policies = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    RoomTypes = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Reviews = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Hotels", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RestaurantItems",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Cuisine = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    City = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Country = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PriceLevel = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Address = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    OpeningHours = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Phone = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    ReviewsCount = table.Column<int>(type: "int", nullable: false),
                    Images = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    MenuHighlights = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Features = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Reviews = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RestaurantItems", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Tours",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Subtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    City = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Country = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Duration = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Category = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    ReviewsCount = table.Column<int>(type: "int", nullable: false),
                    MeetingPoint = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CancellationPolicy = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Images = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Highlights = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Itinerary = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Inclusions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Exclusions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Reviews = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tours", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "TransferServices",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Route = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    City = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Country = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    LuggageRules = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CancellationPolicy = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    ReviewsCount = table.Column<int>(type: "int", nullable: false),
                    Images = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    VehicleTypes = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Reviews = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TransferServices", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "VisaServices",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsDemo = table.Column<bool>(type: "bit", nullable: false),
                    Country = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    HeroImage = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    SuccessRate = table.Column<int>(type: "int", nullable: false),
                    VisaTypes = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DocumentsRequired = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Faqs = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VisaServices", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Users_Brands_BrandId",
                        column: x => x.BrandId,
                        principalTable: "Brands",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Reviews",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    UserName = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    DestinationId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Rating = table.Column<int>(type: "int", nullable: false),
                    Comment = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Reviews", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Reviews_Brands_BrandId",
                        column: x => x.BrandId,
                        principalTable: "Brands",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Reviews_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Trips",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    DestinationId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    DestinationName = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EndDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Travelers = table.Column<int>(type: "int", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CancelledAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Trips", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Trips_Brands_BrandId",
                        column: x => x.BrandId,
                        principalTable: "Brands",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Trips_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "WishlistItems",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    DestinationId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WishlistItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_WishlistItems_Brands_BrandId",
                        column: x => x.BrandId,
                        principalTable: "Brands",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WishlistItems_Destinations_DestinationId",
                        column: x => x.DestinationId,
                        principalTable: "Destinations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WishlistItems_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Payments",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    TripId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    BrandId = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Amount = table.Column<int>(type: "int", nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Provider = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Payments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Payments_Brands_BrandId",
                        column: x => x.BrandId,
                        principalTable: "Brands",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Payments_Trips_TripId",
                        column: x => x.TripId,
                        principalTable: "Trips",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Payments_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "TripItems",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    TripId = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Type = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    Provider = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Details = table.Column<string>(type: "nvarchar(1024)", maxLength: 1024, nullable: true),
                    Price = table.Column<decimal>(type: "decimal(10,2)", precision: 18, scale: 2, nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IsCancelled = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TripItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TripItems_Trips_TripId",
                        column: x => x.TripId,
                        principalTable: "Trips",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Brands",
                columns: new[] { "Id", "ContactEmail", "ContactPhone", "CreatedAt", "CurrencyCode", "CurrencyName", "ExternalWebsiteId", "FontFamily", "FooterCopyright", "Hostname", "IsActive", "LanguageCode", "LanguageName", "LogoUrl", "Name", "PrimaryColor", "SecondaryColor", "Slug" },
                values: new object[,]
                {
                    { "mytravel", "hello@mytravel.com", "+1 555 010 0003", new DateTime(2026, 9, 1, 10, 48, 23, 433, DateTimeKind.Utc).AddTicks(7456), "USD", "US Dollar", null, "Inter", "© 2026 MyTravel. All Rights Reserved", "mytravel.yourdomain.com", true, "en", "English", "/logos/mytravel.svg", "MyTravel", "#7c3aed", "#1f2937", "mytravel" },
                    { "techno-b2b", "", "", new DateTime(2026, 9, 15, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "American Dollar", 2, "GT Eesti Pro Display", "Copyright 2026.\nAll Rights Reserved.", "stagingb2b.technoheaven.com", true, "en", "English", "", "Techno B2B", "#00aacf", "#00aacf", "techno-b2b" },
                    { "travelpro", "support@travelpro.com", "+1 555 010 0002", new DateTime(2026, 9, 1, 10, 48, 23, 433, DateTimeKind.Utc).AddTicks(7450), "USD", "US Dollar", null, "Inter", "© 2026 TravelPro. All Rights Reserved", "www.tripgoasia.com", true, "en", "English", "/logos/travelpro.svg", "TravelPro", "#0369a1", "#0f172a", "travelpro" },
                    { "wanderly", "hello@wanderly.com", "+1 555 010 0001", new DateTime(2026, 9, 1, 10, 48, 23, 433, DateTimeKind.Utc).AddTicks(5572), "USD", "US Dollar", null, "Fraunces", "© 2026 Wanderly. All Rights Reserved", "www.gujjutours.com", true, "en", "English", "/logos/wanderly.svg", "Wanderly", "#d96a3a", "#17221d", "wanderly" }
                });

            migrationBuilder.InsertData(
                table: "Destinations",
                columns: new[] { "Id", "Brand", "Country", "CreatedAt", "Currency", "Description", "Duration", "DurationDays", "ImageUrl", "IsActive", "LongDescription", "Name", "Price", "Rating", "Tags" },
                values: new object[,]
                {
                    { "andaman-india", "wanderly", "India", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Turquoise waters, coral reef diving, and world-class white sand shores.", "5 Days / 4 Nights", 5, "https://images.unsplash.com/photo-1589308078059-be1415eab4c3", true, "Escape to Havelock and Neil islands, walk along Radhanagar Beach, and snorkel amid vibrant underwater coral gardens in the warm Bay of Bengal.", "Andaman & Nicobar", 650m, 4.9000000000000004, "[\"islands\",\"snorkeling\",\"beaches\"]" },
                    { "bali-indonesia", null, "Indonesia", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Lush rice terraces, sacred temples, and world-class surf breaks.", "7-10 days", 7, "https://images.unsplash.com/photo-1537996194471-e657df975ab4", true, "Bali blends spiritual tradition with tropical escape. Explore the terraced rice paddies of Ubud, surf the swells off Uluwatu, and unwind on white-sand beaches. The island's temples, like Tanah Lot, offer stunning sunset views and a glimpse into centuries-old Balinese Hindu culture.", "Bali", 899m, 4.7999999999999998, "[\"beach\",\"culture\",\"nature\"]" },
                    { "bangkok-thailand", "travelpro", "Thailand", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Gilded temples, floating markets, bustling street food, and rooftop bars.", "6 Days / 5 Nights", 6, "https://images.unsplash.com/photo-1508009603885-50cf7c579365", true, "Explore Bangkok's Grand Palace and Wat Pho, cruise along the Chao Phraya River, shop world-class night markets, and savor authentic Thai culinary delights.", "Bangkok", 650m, 4.7999999999999998, "[\"city\",\"temples\",\"streetfood\"]" },
                    { "dubai-uae", "travelpro", "United Arab Emirates", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Burj Khalifa views, desert 4x4 safaris, and luxury palm waterfronts.", "5 Days / 4 Nights", 5, "https://images.unsplash.com/photo-1512453979798-5ea266f8880c", true, "Experience Burj Khalifa observation decks, golden desert dune bashing, opulent shopping promenades, and world-class luxury dining along Dubai Marina.", "Dubai", 850m, 4.9000000000000004, "[\"luxury\",\"safari\",\"architecture\"]" },
                    { "goa-india", "wanderly", "India", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Sun-kissed beaches, coastal cafes, Portuguese architecture, and nightlife.", "4 Days / 3 Nights", 4, "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2", true, "Experience coastal bliss along golden sand shores, historic cathedrals in Old Goa, lively beach shacks, and delicious seafood along the Arabian Sea.", "Goa", 380m, 4.7000000000000002, "[\"beach\",\"party\",\"coastal\"]" },
                    { "himachal-india", "wanderly", "India", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Snow-capped peaks, alpine pine valleys, and thrilling mountain trails.", "6 Days / 5 Nights", 6, "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2", true, "Discover Manali, Shimla, and Dharamshala nestled within the Himalayas. Enjoy river rafting in Kullu, scenic paragliding, and cozy hillside mountain resorts.", "Himachal Pradesh", 420m, 4.7999999999999998, "[\"mountains\",\"snow\",\"adventure\"]" },
                    { "kashmir-india", "wanderly", "India", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Paradise on earth with Dal Lake shikara rides and snow-clad meadows.", "6 Days / 5 Nights", 6, "https://images.unsplash.com/photo-1595815771614-ade9d652a65d", true, "Cruise in traditional shikaras along Srinagar's Dal Lake, marvel at the snowy slopes of Gulmarg, and stroll through Pahalgam's pristine pine valleys.", "Kashmir", 520m, 4.9000000000000004, "[\"valleys\",\"lakes\",\"paradise\"]" },
                    { "kerala-india", "wanderly", "India", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Munnar tea hills, tranquil Alleppey houseboats, and serene backwaters.", "5 Days / 4 Nights", 5, "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944", true, "Known as God's Own Country, Kerala captivates travelers with verdant tea gardens, spice plantations, and peaceful backwater cruises on traditional kettuvallam boats.", "Kerala", 450m, 4.9000000000000004, "[\"nature\",\"backwaters\",\"relaxing\"]" },
                    { "kyoto-japan", null, "Japan", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Historic temples, bamboo groves, and serene Zen gardens.", "6-8 days", 7, "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e", true, "Kyoto was once Japan's imperial capital and remains its cultural heart. Walk through the thousands of vermillion torii gates at Fushimi Inari, stroll the Arashiyama bamboo grove, and experience traditional tea ceremonies in a city where the past feels alive.", "Kyoto", 1099m, 4.7000000000000002, "[\"culture\",\"history\",\"nature\"]" },
                    { "london-business", "techno-b2b", "United Kingdom", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Premier corporate business properties, financial district access, and executive apartments.", "Corporate Net Rate", 4, "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad", true, "High-availability wholesale DMC room allocations in central London and Canary Wharf with direct XML booking and corporate concierge facilities.", "London Central Hub", 980m, 4.9000000000000004, "[\"business\",\"conference\",\"city\"]" },
                    { "maldives-islands", "travelpro", "Maldives", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Iconic overwater villas, private sandbanks, and translucent lagoons.", "5 Days / 4 Nights", 5, "https://images.unsplash.com/photo-1514282401047-d79a71a590e8", true, "Indulge in ultimate island luxury with bespoke coral reef snorkeling, private sunset cruises, and world-class oceanfront dining in an Indian Ocean sanctuary.", "Maldives", 1499m, 5.0, "[\"luxury\",\"overwater\",\"lagoon\"]" },
                    { "newyork-corporate", "techno-b2b", "United States", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Midtown executive suites, conference venues, and prime business district connectivity.", "Wholesale Direct", 5, "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9", true, "Real-time B2B hotel inventory with preferential negotiated corporate allotments across Manhattan, Wall Street, and Hudson Yards.", "New York Manhattan Suites", 1150m, 4.9000000000000004, "[\"corporate\",\"finance\",\"hospitality\"]" },
                    { "patagonia-argentina", null, "Argentina", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Dramatic peaks, glaciers, and windswept wilderness trails.", "10-14 days", 12, "https://images.unsplash.com/photo-1531065208531-4036c0dba3ca", true, "Patagonia rewards travelers with some of the most rugged, untouched landscapes on the planet. Trek beneath the granite spires of Fitz Roy, watch the Perito Moreno glacier calve into turquoise lakes, and camp under some of the clearest night skies in the Southern Hemisphere.", "Patagonia", 1599m, 4.9000000000000004, "[\"adventure\",\"nature\",\"hiking\"]" },
                    { "rajasthan-india", "wanderly", "India", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Grand royal palaces, desert dunes, and timeless heritage forts.", "6 Days / 5 Nights", 6, "https://images.unsplash.com/photo-1599661046289-e31897846e41", true, "Immerse in the royal grandeur of Jaipur's palaces, Udaipur's romantic lakes, and the golden sands of the Thar Desert with vibrant folk culture and hospitality.", "Rajasthan", 550m, 4.7999999999999998, "[\"heritage\",\"palaces\",\"culture\"]" },
                    { "santorini-greece", null, "Greece", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Whitewashed villages perched above the deep blue Aegean Sea.", "5-7 days", 6, "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff", true, "Santorini's caldera views, cliffside architecture, and volcanic beaches make it one of the most photographed destinations on earth. Wander Oia's narrow streets at sunset, sample local wines grown in volcanic soil, and sail around the caldera to hidden coves.", "Santorini", 1299m, 4.9000000000000004, "[\"beach\",\"romance\",\"island\"]" },
                    { "singapore-business", "techno-b2b", "Singapore", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Marina Bay business tower hotels, seamless DMC net rates, and airport transfers.", "Verified Partner Rate", 4, "https://images.unsplash.com/photo-1525625293386-3f8f99389edd", true, "Competitive corporate B2B allocations, instant voucher generation, and multi-currency net settlement for corporate delegates and business travel partners.", "Singapore Financial District", 890m, 4.7999999999999998, "[\"corporate\",\"dmc\",\"hub\"]" },
                    { "singapore-city", "travelpro", "Singapore", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Futuristic Gardens by the Bay, Marina Bay Sands skyline, and Sentosa.", "5 Days / 4 Nights", 5, "https://images.unsplash.com/photo-1525625293386-3f8f99389edd", true, "Marvel at the Supertree Grove and Cloud Forest, stroll Sentosa Island's beaches, and explore the Michelin-starred hawker centres across this global metropolis.", "Singapore", 780m, 4.7999999999999998, "[\"modern\",\"gardens\",\"shopping\"]" },
                    { "tokyo-japan", "travelpro", "Japan", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "USD", "Electrifying Shibuya Crossing, ancient Asakusa shrines, and gastronomy.", "7 Days / 6 Nights", 7, "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e", true, "Step from futuristic Akihabara and Shinjuku skyscrapers to the serene gardens of Meiji Jingu. Experience the culinary pinnacle of Tokyo's ramen and sushi.", "Tokyo", 1250m, 4.9000000000000004, "[\"city\",\"tech\",\"food\"]" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_BookingReference",
                table: "Bookings",
                column: "BookingReference",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_BookingStatus",
                table: "Bookings",
                column: "BookingStatus");

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_BrandId",
                table: "Bookings",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_CreatedAt",
                table: "Bookings",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_CustomerEmail",
                table: "Bookings",
                column: "CustomerEmail");

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_ModuleType",
                table: "Bookings",
                column: "ModuleType");

            migrationBuilder.CreateIndex(
                name: "IX_Brands_ExternalWebsiteId",
                table: "Brands",
                column: "ExternalWebsiteId",
                unique: true,
                filter: "[ExternalWebsiteId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Brands_Hostname",
                table: "Brands",
                column: "Hostname",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Brands_Slug",
                table: "Brands",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_BuildPackageItems_BrandId",
                table: "BuildPackageItems",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_CarRentals_BrandId",
                table: "CarRentals",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_CarRentals_Category",
                table: "CarRentals",
                column: "Category");

            migrationBuilder.CreateIndex(
                name: "IX_Cruises_BrandId",
                table: "Cruises",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_Cruises_DeparturePort",
                table: "Cruises",
                column: "DeparturePort");

            migrationBuilder.CreateIndex(
                name: "IX_Destinations_Brand",
                table: "Destinations",
                column: "Brand");

            migrationBuilder.CreateIndex(
                name: "IX_Destinations_IsActive",
                table: "Destinations",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_FlightEnquiries_BrandId",
                table: "FlightEnquiries",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_FlightEnquiries_Status",
                table: "FlightEnquiries",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_FlightOffers_BrandId",
                table: "FlightOffers",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_FlightOffers_DestinationCity",
                table: "FlightOffers",
                column: "DestinationCity");

            migrationBuilder.CreateIndex(
                name: "IX_FlightOffers_OriginCity",
                table: "FlightOffers",
                column: "OriginCity");

            migrationBuilder.CreateIndex(
                name: "IX_HolidayPackages_BrandId",
                table: "HolidayPackages",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_Hotels_BrandId",
                table: "Hotels",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_Payments_BrandId_TripId",
                table: "Payments",
                columns: new[] { "BrandId", "TripId" });

            migrationBuilder.CreateIndex(
                name: "IX_Payments_TripId",
                table: "Payments",
                column: "TripId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Payments_UserId",
                table: "Payments",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_RestaurantItems_BrandId",
                table: "RestaurantItems",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_BrandId_DestinationId",
                table: "Reviews",
                columns: new[] { "BrandId", "DestinationId" });

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_BrandId_DestinationId_UserId",
                table: "Reviews",
                columns: new[] { "BrandId", "DestinationId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Reviews_UserId",
                table: "Reviews",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Tours_BrandId",
                table: "Tours",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_TransferServices_BrandId",
                table: "TransferServices",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_TripItems_TripId",
                table: "TripItems",
                column: "TripId");

            migrationBuilder.CreateIndex(
                name: "IX_Trips_BrandId",
                table: "Trips",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_Trips_BrandId_UserId",
                table: "Trips",
                columns: new[] { "BrandId", "UserId" });

            migrationBuilder.CreateIndex(
                name: "IX_Trips_UserId",
                table: "Trips",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Users_BrandId_Email",
                table: "Users",
                columns: new[] { "BrandId", "Email" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_VisaServices_BrandId",
                table: "VisaServices",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_WishlistItems_BrandId",
                table: "WishlistItems",
                column: "BrandId");

            migrationBuilder.CreateIndex(
                name: "IX_WishlistItems_DestinationId",
                table: "WishlistItems",
                column: "DestinationId");

            migrationBuilder.CreateIndex(
                name: "IX_WishlistItems_UserId_BrandId",
                table: "WishlistItems",
                columns: new[] { "UserId", "BrandId" });

            migrationBuilder.CreateIndex(
                name: "IX_WishlistItems_UserId_BrandId_DestinationId",
                table: "WishlistItems",
                columns: new[] { "UserId", "BrandId", "DestinationId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Bookings");

            migrationBuilder.DropTable(
                name: "BuildPackageItems");

            migrationBuilder.DropTable(
                name: "CarRentals");

            migrationBuilder.DropTable(
                name: "ContactMessages");

            migrationBuilder.DropTable(
                name: "Cruises");

            migrationBuilder.DropTable(
                name: "FlightEnquiries");

            migrationBuilder.DropTable(
                name: "FlightOffers");

            migrationBuilder.DropTable(
                name: "HolidayPackages");

            migrationBuilder.DropTable(
                name: "Hotels");

            migrationBuilder.DropTable(
                name: "Payments");

            migrationBuilder.DropTable(
                name: "RestaurantItems");

            migrationBuilder.DropTable(
                name: "Reviews");

            migrationBuilder.DropTable(
                name: "Tours");

            migrationBuilder.DropTable(
                name: "TransferServices");

            migrationBuilder.DropTable(
                name: "TripItems");

            migrationBuilder.DropTable(
                name: "VisaServices");

            migrationBuilder.DropTable(
                name: "WishlistItems");

            migrationBuilder.DropTable(
                name: "Trips");

            migrationBuilder.DropTable(
                name: "Destinations");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Brands");
        }
    }
}
