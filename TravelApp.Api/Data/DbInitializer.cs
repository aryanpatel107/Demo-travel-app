using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Models;

namespace TravelApp.Api.Data;

public static class DbInitializer
{
    public static void Initialize(AppDbContext db)
    {
        EnsureSchema(db);
        SeedUsers(db);
        SeedDestinations(db);
        SeedHotels(db);
        SeedTours(db);
        SeedPackages(db);
        SeedVehicles(db);
        SeedTransfers(db);
        SeedTransferVehicleMedia(db);
        SeedVisas(db);
        SeedRestaurants(db);
        SeedFlightOffers(db);
        SeedCruises(db);
        SeedBuildPackages(db);
        SeedCarRentals(db);
        SeedBookings(db);
        ModuleHomeLayoutSeeder.Seed(db);
        SeedExchangeRates(db);
        SeedDestinationImages(db);
        UpdateDestinationReferences(db);
        db.SaveChanges();
    }

private static void EnsureSchema(AppDbContext db)
    {
        try
        {
            db.Database.ExecuteSqlRaw(@"
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ModuleHomeSections')
BEGIN
    CREATE TABLE [ModuleHomeSections] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [Type] nvarchar(32) NOT NULL,
        [Title] nvarchar(256) NOT NULL,
        [Subtitle] nvarchar(512) NOT NULL,
        [Order] int NOT NULL,
        [Theme] nvarchar(64) NULL,
        [CardType] nvarchar(32) NOT NULL,
        [DataSourceEndpoint] nvarchar(256) NOT NULL,
        [DataSourceParams] nvarchar(max) NULL,
        [ExpandBy] nvarchar(64) NULL,
        [ExpandTop] int NULL,
        [ExpandTitleTemplate] nvarchar(256) NULL,
        [MinItems] int NOT NULL DEFAULT 3,
        [ViewAllHref] nvarchar(256) NULL,
        [IsActive] bit NOT NULL DEFAULT 1
    );
    CREATE INDEX [IX_ModuleHomeSections_Module] ON [ModuleHomeSections] ([Module]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ModuleSearchFields')
BEGIN
    CREATE TABLE [ModuleSearchFields] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [Key] nvarchar(64) NOT NULL,
        [Type] nvarchar(32) NOT NULL,
        [Label] nvarchar(128) NOT NULL,
        [Placeholder] nvarchar(256) NULL,
        [Required] bit NOT NULL DEFAULT 0,
        [DataSource] nvarchar(256) NULL,
        [OptionsJson] nvarchar(max) NULL,
        [DefaultRule] nvarchar(128) NULL,
        [MinRule] nvarchar(128) NULL,
        [Group] nvarchar(64) NULL,
        [Order] int NOT NULL DEFAULT 0,
        [SwapWith] nvarchar(64) NULL,
        [RulesJson] nvarchar(max) NULL
    );
    CREATE INDEX [IX_ModuleSearchFields_Module] ON [ModuleSearchFields] ([Module]);
END

IF COL_LENGTH('ModuleSearchFields', 'RulesJson') IS NULL
BEGIN
    ALTER TABLE [ModuleSearchFields] ADD [RulesJson] nvarchar(max) NULL;
END

IF COL_LENGTH('ModuleHomeSections', 'FilterEndpoint') IS NULL
BEGIN
    ALTER TABLE [ModuleHomeSections] ADD [FilterEndpoint] nvarchar(256) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ModuleFeatureCards')
BEGIN
    CREATE TABLE [ModuleFeatureCards] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [Icon] nvarchar(16) NOT NULL,
        [Title] nvarchar(128) NOT NULL,
        [Text] nvarchar(512) NOT NULL,
        [ColorToken] nvarchar(64) NULL,
        [Order] int NOT NULL DEFAULT 0
    );
    CREATE INDEX [IX_ModuleFeatureCards_Module] ON [ModuleFeatureCards] ([Module]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ModuleLinkGroups')
BEGIN
    CREATE TABLE [ModuleLinkGroups] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [GroupTitle] nvarchar(128) NOT NULL,
        [Order] int NOT NULL DEFAULT 0
    );
    CREATE INDEX [IX_ModuleLinkGroups_Module] ON [ModuleLinkGroups] ([Module]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ModuleLinks')
BEGIN
    CREATE TABLE [ModuleLinks] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [GroupTitle] nvarchar(128) NULL,
        [Label] nvarchar(128) NOT NULL,
        [Href] nvarchar(256) NOT NULL,
        [Order] int NOT NULL DEFAULT 0,
        [ModuleLinkGroupId] nvarchar(450) NULL
    );
    CREATE INDEX [IX_ModuleLinks_Module] ON [ModuleLinks] ([Module]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ModuleBanners')
BEGIN
    CREATE TABLE [ModuleBanners] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [ImageUrl] nvarchar(512) NOT NULL,
        [Title] nvarchar(256) NOT NULL,
        [Href] nvarchar(256) NOT NULL,
        [Order] int NOT NULL DEFAULT 0
    );
    CREATE INDEX [IX_ModuleBanners_Module] ON [ModuleBanners] ([Module]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Vehicles')
BEGIN
    CREATE TABLE [Vehicles] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Name] nvarchar(max) NOT NULL,
        [Category] nvarchar(max) NOT NULL,
        [Seats] int NOT NULL,
        [Luggage] int NOT NULL,
        [Ac] bit NOT NULL,
        [MinimumFare] decimal(18,2) NOT NULL,
        [BaseRatePerKm] decimal(18,2) NOT NULL,
        [Image] nvarchar(max) NOT NULL,
        [Gallery] nvarchar(max) NOT NULL,
        [Features] nvarchar(max) NOT NULL
    );
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'TransferVehicleMedias')
BEGIN
    CREATE TABLE [TransferVehicleMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_TransferVehicleMedias_EntityId] ON [TransferVehicleMedias] ([EntityId]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'TourMedias')
BEGIN
    CREATE TABLE [TourMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_TourMedias_EntityId] ON [TourMedias] ([EntityId]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'PackageMedias')
BEGIN
    CREATE TABLE [PackageMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_PackageMedias_EntityId] ON [PackageMedias] ([EntityId]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'HotelMedias')
BEGIN
    CREATE TABLE [HotelMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_HotelMedias_EntityId] ON [HotelMedias] ([EntityId]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'FlightMedias')
BEGIN
    CREATE TABLE [FlightMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_FlightMedias_EntityId] ON [FlightMedias] ([EntityId]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'VisaMedias')
BEGIN
    CREATE TABLE [VisaMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_VisaMedias_EntityId] ON [VisaMedias] ([EntityId]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'RestaurantMedias')
BEGIN
    CREATE TABLE [RestaurantMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_RestaurantMedias_EntityId] ON [RestaurantMedias] ([EntityId]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'CruiseMedias')
BEGIN
    CREATE TABLE [CruiseMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_CruiseMedias_EntityId] ON [CruiseMedias] ([EntityId]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'BuildPackageMedias')
BEGIN
    CREATE TABLE [BuildPackageMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_BuildPackageMedias_EntityId] ON [BuildPackageMedias] ([EntityId]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'LocationImages')
BEGIN
    CREATE TABLE [LocationImages] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [DestinationKey] nvarchar(450) NOT NULL,
        [Name] nvarchar(max) NOT NULL,
        [Country] nvarchar(max) NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Description] nvarchar(max) NOT NULL
    );
    CREATE INDEX [IX_LocationImages_DestinationKey] ON [LocationImages] ([DestinationKey]);
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'TransferServices')
BEGIN
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('TransferServices') AND name = 'DistanceKm')
    BEGIN
        ALTER TABLE [TransferServices] ADD [DistanceKm] int NOT NULL DEFAULT 0;
    END
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('TransferServices') AND name = 'DurationMinutes')
    BEGIN
        ALTER TABLE [TransferServices] ADD [DurationMinutes] int NOT NULL DEFAULT 0;
    END
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ExchangeRates')
BEGIN
    CREATE TABLE [ExchangeRates] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [FromCurrency] nvarchar(8) NOT NULL,
        [ToCurrency] nvarchar(8) NOT NULL,
        [Rate] decimal(18,6) NOT NULL,
        [Source] nvarchar(64) NOT NULL,
        [UpdatedAt] datetime2 NOT NULL DEFAULT GETUTCDATE()
    );
    CREATE INDEX [IX_ExchangeRates_Currencies] ON [ExchangeRates] ([FromCurrency], [ToCurrency]);
END

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'DestinationImages')
BEGIN
    CREATE TABLE [DestinationImages] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [DestinationId] nvarchar(128) NOT NULL,
        [Url] nvarchar(512) NOT NULL,
        [Alt] nvarchar(256) NOT NULL,
        [Role] nvarchar(32) NOT NULL,
        [SortOrder] int NOT NULL DEFAULT 0
    );
    CREATE INDEX [IX_DestinationImages_DestinationId] ON [DestinationImages] ([DestinationId]);
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Destinations')
BEGIN
    IF COL_LENGTH('Destinations', 'Type') IS NULL
        ALTER TABLE [Destinations] ADD [Type] nvarchar(32) NOT NULL DEFAULT 'international';
    IF COL_LENGTH('Destinations', 'ParentId') IS NULL
        ALTER TABLE [Destinations] ADD [ParentId] nvarchar(128) NULL;
    IF COL_LENGTH('Destinations', 'Slug') IS NULL
        ALTER TABLE [Destinations] ADD [Slug] nvarchar(128) NOT NULL DEFAULT '';
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Hotels')
BEGIN
    IF COL_LENGTH('Hotels', 'DestinationId') IS NULL
        ALTER TABLE [Hotels] ADD [DestinationId] nvarchar(128) NOT NULL DEFAULT '';
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Tours')
BEGIN
    IF COL_LENGTH('Tours', 'DestinationId') IS NULL
        ALTER TABLE [Tours] ADD [DestinationId] nvarchar(128) NOT NULL DEFAULT '';
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'HolidayPackages')
BEGIN
    IF COL_LENGTH('HolidayPackages', 'DestinationId') IS NULL
        ALTER TABLE [HolidayPackages] ADD [DestinationId] nvarchar(128) NOT NULL DEFAULT '';
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'Vehicles')
BEGIN
    IF COL_LENGTH('Vehicles', 'Currency') IS NULL
        ALTER TABLE [Vehicles] ADD [Currency] nvarchar(16) NOT NULL DEFAULT 'INR';
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'RestaurantItems')
BEGIN
    IF COL_LENGTH('RestaurantItems', 'Price') IS NULL
        ALTER TABLE [RestaurantItems] ADD [Price] decimal(18,2) NOT NULL DEFAULT 450.00;
    IF COL_LENGTH('RestaurantItems', 'Currency') IS NULL
        ALTER TABLE [RestaurantItems] ADD [Currency] nvarchar(16) NOT NULL DEFAULT 'INR';
END

IF EXISTS (SELECT * FROM sys.tables WHERE name = 'TransferVehicleMedias')
BEGIN
    IF COL_LENGTH('TransferVehicleMedias', 'IsActive') IS NULL
        ALTER TABLE [TransferVehicleMedias] ADD [IsActive] bit NOT NULL DEFAULT 1;
END

DECLARE @tbls TABLE (name NVARCHAR(100));
INSERT INTO @tbls VALUES ('TourMedias'), ('PackageMedias'), ('HotelMedias'), ('FlightMedias'), ('VisaMedias'), ('RestaurantMedias'), ('CruiseMedias'), ('TransferVehicleMedias'), ('BuildPackageMedias');
DECLARE @t NVARCHAR(100);
DECLARE cur CURSOR FOR SELECT name FROM @tbls;
OPEN cur;
FETCH NEXT FROM cur INTO @t;
WHILE @@FETCH_STATUS = 0
BEGIN
    IF EXISTS (SELECT * FROM sys.tables WHERE name = @t)
    BEGIN
        IF COL_LENGTH(@t, 'IsActive') IS NULL
            EXEC('ALTER TABLE [' + @t + '] ADD [IsActive] bit NOT NULL DEFAULT 1;');
        IF COL_LENGTH(@t, 'IsPlaceholder') IS NULL
            EXEC('ALTER TABLE [' + @t + '] ADD [IsPlaceholder] bit NOT NULL DEFAULT 0;');
        IF COL_LENGTH(@t, 'License') IS NULL
            EXEC('ALTER TABLE [' + @t + '] ADD [License] nvarchar(max) NULL;');
        IF COL_LENGTH(@t, 'Source') IS NULL
            EXEC('ALTER TABLE [' + @t + '] ADD [Source] nvarchar(max) NULL;');
        EXEC('UPDATE [' + @t + '] SET [IsPlaceholder] = 1, [IsActive] = 0 WHERE [Url] LIKE ''%rot=0%'' OR [Url] LIKE ''%/placeholders/%'';');
    END
    FETCH NEXT FROM cur INTO @t;
END
CLOSE cur;
DEALLOCATE cur;
");
        }
        catch
        {
            // Ignore if schema already up to date or non-relational
        }
    }

    private static void SeedUsers(AppDbContext db)
    {
        if (!db.Users.Any(u => u.Email == "aryanpatel769894@gmail.com"))
        {
            db.Users.Add(new User
            {
                Id = "usr-aryan-patel",
                Name = "Aryan Patel",
                Email = "aryanpatel769894@gmail.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Gujju@123"),
                BrandId = "gujjutours",
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            });
        }

        if (!db.Users.Any(u => u.Email == "booking@gujjutours.com"))
        {
            db.Users.Add(new User
            {
                Id = "usr-gujju-guest",
                Name = "Gujju Tours Member",
                Email = "booking@gujjutours.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Gujju@123"),
                BrandId = "gujjutours",
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            });
        }

        if (!db.Users.Any(u => u.Email == "member@technoheaven.com"))
        {
            db.Users.Add(new User
            {
                Id = "usr-techno-member",
                Name = "Technoheaven Partner",
                Email = "member@technoheaven.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Techno@123"),
                BrandId = "mytravel",
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            });
        }

        if (!db.Users.Any(u => u.Email == "member@tripgoasia.com"))
        {
            db.Users.Add(new User
            {
                Id = "usr-tripgo-member",
                Name = "TripGoAsia Member",
                Email = "member@tripgoasia.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("TripGo@123"),
                BrandId = "travelpro",
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            });
        }
    }

private static void AddMissingEntities<T>(AppDbContext db, IEnumerable<T> items, Func<T, string> getId, HashSet<string> existingIds) where T : class
    {
        var missing = items.Where(item => !existingIds.Contains(getId(item))).ToList();
        if (missing.Count > 0)
        {
            db.Set<T>().AddRange(missing);
        }
    }

    private static void UpsertCarRentals(AppDbContext db, IEnumerable<CarRental> cars)
    {
        foreach (var car in cars)
        {
            var existing = db.CarRentals.Find(car.Id);
            if (existing == null)
            {
                db.CarRentals.Add(car);
            }
            else
            {
                existing.Title = car.Title;
                existing.Subtitle = car.Subtitle;
                existing.Category = car.Category;
                existing.City = car.City;
                existing.Country = car.Country;
                existing.Location = car.Location;
                existing.Seats = car.Seats;
                existing.Doors = car.Doors;
                existing.LargeBags = car.LargeBags;
                existing.SmallBags = car.SmallBags;
                existing.Transmission = car.Transmission;
                existing.FuelType = car.FuelType;
                existing.HasAirConditioning = car.HasAirConditioning;
                existing.Mileage = car.Mileage;
                existing.PricePerDay = car.PricePerDay;
                existing.Currency = car.Currency;
                existing.Rating = car.Rating;
                existing.ReviewsCount = car.ReviewsCount;
                existing.Badge = car.Badge;
                existing.CancellationPolicy = car.CancellationPolicy;
                existing.SecurityDeposit = car.SecurityDeposit;
                existing.MinimumAge = car.MinimumAge;
                existing.Images = car.Images;
                existing.Features = car.Features;
                existing.Inclusions = car.Inclusions;
                existing.Requirements = car.Requirements;
            }
        }
    }

    private static void UpsertBuildPackages(AppDbContext db, IEnumerable<BuildPackageItem> packages)
    {
        foreach (var pkg in packages)
        {
            var existing = db.BuildPackageItems.Find(pkg.Id);
            if (existing == null)
            {
                db.BuildPackageItems.Add(pkg);
            }
            else
            {
                existing.Title = pkg.Title;
                existing.Subtitle = pkg.Subtitle;
                existing.City = pkg.City;
                existing.Country = pkg.Country;
                existing.DurationDays = pkg.DurationDays;
                existing.DurationNights = pkg.DurationNights;
                existing.BasePrice = pkg.BasePrice;
                existing.DiscountPercentage = pkg.DiscountPercentage;
                existing.FinalPrice = pkg.FinalPrice;
                existing.Currency = pkg.Currency;
                existing.IncludedHotel = pkg.IncludedHotel;
                existing.IncludedFlight = pkg.IncludedFlight;
                existing.IncludedTransfer = pkg.IncludedTransfer;
                existing.IncludedTours = pkg.IncludedTours;
                existing.Highlights = pkg.Highlights;
                existing.Images = pkg.Images;
            }
        }
    }

    private static void SeedHotels(AppDbContext db)
    {
        var ayanaExisting = db.Hotels.FirstOrDefault(h => h.Id == "hotel-ayana-bali");
        if (ayanaExisting != null && !ayanaExisting.BrandId.Contains("wanderly"))
        {
            ayanaExisting.BrandId = "wanderly,travelpro";
        }

        var existingIds = new HashSet<string>(db.Hotels.AsNoTracking().Select(h => h.Id), StringComparer.OrdinalIgnoreCase);

        var hotels = new List<Hotel>
        {
            // ==========================================
            // GUJJUTOURS (wanderly) - 8 Hotels (INR)
            // ==========================================
            new Hotel
            {
                Id = "hotel-al-khoory-dubai",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Al Khoory Executive Hotel",
                City = "Dubai",
                Country = "United Arab Emirates",
                StarRating = "4★",
                PropertyCategory = "Hotel",
                Description = "Modern executive hotel located on Al Wasl Road, directly opposite the Iranian Hospital. Offers quick access to Dubai World Trade Centre, Downtown Dubai, and Jumeirah Beach. Renowned for warm hospitality and dedicated Pure Veg & Jain breakfast assistance upon request.",
                Address = "Al Wasl Road, Opposite Iranian Hospital, Al Badaa, Dubai",
                Latitude = 25.2285,
                Longitude = 55.2678,
                CheckInTime = "14:00",
                CheckOutTime = "12:00",
                PriceFrom = 6800,
                Currency = "INR",
                Rating = 4.8,
                ReviewsCount = 310,
                Badge = "Great Value",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Free High-Speed Wi-Fi", "Pure Veg & Jain Meal Support", "Rooftop Swimming Pool", "Fitness Centre & Sauna", "Airport Shuttle Service", "24/7 Front Desk" },
                Policies = new List<string> { "Valid passport required at check-in", "Tourism Dirham fee payable directly at the hotel", "Non-smoking rooms available" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "al-khoory-deluxe", Name = "Deluxe Room", Occupancy = "2 Adults", Bedding = "1 King or 2 Twin Beds", Size = "32 sq.m", PricePerNight = 6800, Currency = "INR", CancellationRule = "Free cancellation up to 48 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80", Amenities = new List<string> { "City View", "Ensuite Marble Bath", "Minibar", "LED TV" } },
                    new RoomType { Id = "al-khoory-executive", Name = "Executive Suite", Occupancy = "2 Adults, 2 Children", Bedding = "1 Super King Bed + Sofa Bed", Size = "52 sq.m", PricePerNight = 10500, Currency = "INR", CancellationRule = "Free cancellation up to 48 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80", Amenities = new List<string> { "Living Room Area", "Espresso Machine", "Club Lounge Access" } }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Chirag Patel", AuthorLocation = "Ahmedabad, India", Rating = 5.0, Title = "Exceptional staff and Jain meal care", Comment = "We stayed for 4 nights during our Dubai holiday. The hotel prepared warm Jain breakfast for our family every morning. Truly appreciated!", Date = "October 2026" },
                    new ModuleReview { AuthorName = "Neha Shah", AuthorLocation = "Surat, India", Rating = 4.8, Title = "Very clean and central location", Comment = "Taxis are easily available outside, and Dubai Mall is just 10 minutes away. Rooms are spacious and clean.", Date = "September 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-intercon-marina",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "InterContinental Dubai Marina",
                City = "Dubai",
                Country = "United Arab Emirates",
                StarRating = "5★",
                PropertyCategory = "5-Star Luxury",
                Description = "A landmark luxury destination situated in the heart of Dubai Marina. Features sweeping marina and yacht harbour panoramas, award-winning dining, an outdoor infinity pool, and seamless access to JBR The Beach.",
                Address = "King Salman Bin Abdulaziz Al Saud St, Dubai Marina, Dubai",
                Latitude = 25.0784,
                Longitude = 55.1328,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 18500,
                Currency = "INR",
                Rating = 4.9,
                ReviewsCount = 520,
                Badge = "5-Star Luxury",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Outdoor Heated Infinity Pool", "Luxury Marina View Spa", "Valet Parking Included", "Special Diet Menus On Request", "Club Lounge Access", "High-Speed Wi-Fi" },
                Policies = new List<string> { "Deposit required at check-in", "Children under 12 stay free when using existing bedding" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "intercon-classic-marina", Name = "Classic Marina View Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "45 sq.m", PricePerNight = 18500, Currency = "INR", CancellationRule = "Free cancellation up to 72 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80", Amenities = new List<string> { "Private Balcony", "Marina Canal View", "Deep Soaking Tub" } },
                    new RoomType { Id = "intercon-one-bedroom", Name = "One-Bedroom Marina Residence", Occupancy = "3 Adults or 2 Adults + 2 Children", Bedding = "1 King Bed + Living Area", Size = "75 sq.m", PricePerNight = 27500, Currency = "INR", CancellationRule = "Free cancellation up to 72 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80", Amenities = new List<string> { "Fully Equipped Kitchenette", "Washing Machine", "Panoramic Balcony" } }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Bhavin Mehta", AuthorLocation = "Mumbai, India", Rating = 5.0, Title = "Unbeatable views of Dubai Marina", Comment = "Stunning infinity pool looking right over the yachts. Walkable to Marina Mall and JBR beach. 10/10 service.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-nh-palm",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "NH Collection Dubai The Palm",
                City = "Dubai",
                Country = "United Arab Emirates",
                StarRating = "5★",
                PropertyCategory = "Resort",
                Description = "Perched on Palm Jumeirah with private beach access and an iconic 50-metre rooftop infinity pool overlooking Dubai Marina skyline and Ain Dubai. Chic rooms and apartments with family-friendly dining.",
                Address = "Plot no. 220, Palm Jumeirah, Dubai",
                Latitude = 25.1124,
                Longitude = 55.1390,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 22000,
                Currency = "INR",
                Rating = 4.9,
                ReviewsCount = 410,
                Badge = "Top Pick",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Rooftop Skyline Infinity Pool", "Private Beach Club Access", "Kids Club with Activities", "Multi-Cuisine Dining Options", "Complimentary Valet" },
                Policies = new List<string> { "Photo ID & Credit card required at check-in" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "nh-premium-sea", Name = "Premium Sea View Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "40 sq.m", PricePerNight = 22000, Currency = "INR", CancellationRule = "Free cancellation up to 48 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Pooja Vora", AuthorLocation = "Rajkot, India", Rating = 5.0, Title = "The rooftop pool is breathtaking", Comment = "Sunset from the rooftop infinity pool was the highlight of our Dubai trip. Very hospitable staff.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-millennium-mirdif",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Millennium Place Mirdif",
                City = "Dubai",
                Country = "United Arab Emirates",
                StarRating = "4★",
                PropertyCategory = "Hotel",
                Description = "A vibrant lifestyle hotel located within Mirdif Hills Avenue, facing Mushrif Park. Conveniently connected to Dubai International Airport (DXB) and family recreational parks.",
                Address = "79th Street, Mirdif Hills Avenue, Dubai",
                Latitude = 25.2150,
                Longitude = 55.4210,
                CheckInTime = "14:00",
                CheckOutTime = "12:00",
                PriceFrom = 7400,
                Currency = "INR",
                Rating = 4.8,
                ReviewsCount = 280,
                Badge = "Family Friendly",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Outdoor Swimming Pool", "Fitness Centre", "Spa & Wellness", "Free Underground Parking", "Business Facilities" },
                Policies = new List<string> { "Pets not allowed", "Government photo ID required" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "millennium-superior", Name = "Superior Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "34 sq.m", PricePerNight = 7400, Currency = "INR", CancellationRule = "Free cancellation up to 24 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Kunal Doshi", AuthorLocation = "Vadodara, India", Rating = 4.8, Title = "Peaceful stay near Mushrif park", Comment = "Great value for money, spotless rooms, and quiet atmosphere away from downtown traffic.", Date = "September 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-millennium-marina",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Millennium Place Marina",
                City = "Dubai",
                Country = "United Arab Emirates",
                StarRating = "4★",
                PropertyCategory = "Hotel",
                Description = "Steps from the DMCC Metro Station and Dubai Marina Promenade. Features stylish contemporary guest rooms, a sunny pool terrace, and quick access to marina dining and yacht cruises.",
                Address = "Al Marsa Street, Dubai Marina, Dubai",
                Latitude = 25.0710,
                Longitude = 55.1415,
                CheckInTime = "14:00",
                CheckOutTime = "12:00",
                PriceFrom = 9800,
                Currency = "INR",
                Rating = 4.8,
                ReviewsCount = 390,
                Badge = "Metro Connected",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "2-Minute Walk to Metro", "Outdoor Pool & Sun Deck", "24/7 Gym", "Coffee Shop & Lounge", "Tour Concierge Desk" },
                Policies = new List<string> { "Free Wi-Fi throughout hotel", "Luggage storage available before check-in" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "mp-marina-superior", Name = "Superior Marina Room", Occupancy = "2 Adults", Bedding = "1 King or 2 Single Beds", Size = "33 sq.m", PricePerNight = 9800, Currency = "INR", CancellationRule = "Free cancellation up to 48 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Ramesh Joshi", AuthorLocation = "Mumbai, India", Rating = 4.9, Title = "Best location for getting around Dubai", Comment = "Being right next to DMCC metro made traveling to Burj Khalifa and Gold Souk effortless. Excellent staff.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-taj-maldives",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Taj Exotica Resort & Spa",
                City = "Maldives",
                Country = "Maldives",
                StarRating = "5★",
                PropertyCategory = "Villa",
                Description = "Luxury private overwater and beach villas spread along one of the largest natural lagoons in the Maldives. Offers personalized butler service, Jiva Grande Spa, and pure vegetarian & Jain gourmet culinary options.",
                Address = "Emboodhu Finolhu, South Male Atoll, Maldives",
                Latitude = 4.1160,
                Longitude = 73.5330,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 64000,
                Currency = "INR",
                Rating = 5.0,
                ReviewsCount = 610,
                Badge = "Luxury Overwater",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Private Lagoon Plunge Pool", "Speedboat Transfer (15 Mins from MLE)", "Award-Winning Jiva Spa", "PADI Dive Centre", "Jain Chef Consultation" },
                Policies = new List<string> { "Combined speedboat transfer mandatory", "Green tax included in rates" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "taj-lagoon-villa", Name = "Lagoon Villa with Plunge Pool", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "71 sq.m", PricePerNight = 64000, Currency = "INR", CancellationRule = "Free cancellation up to 7 days before arrival", ImageUrl = "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Harsh & Riya Parikh", AuthorLocation = "Ahmedabad, India", Rating = 5.0, Title = "Pure paradise with outstanding Indian food", Comment = "Chef prepared authentic vegetarian Indian dinners every single night. The turquoise lagoon is unreal.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-leela-goa",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "The Leela Goa Resort",
                City = "Goa",
                Country = "India",
                StarRating = "5★",
                PropertyCategory = "Resort",
                Description = "A 75-acre pristine coastal sanctuary blending Portuguese architectural heritage with Vijayanagara palace splendour. Features Mobor Beach access, private lagoons, and a 12-hole golf course.",
                Address = "Mobor Beach, Cavelossim, South Goa, India",
                Latitude = 15.1580,
                Longitude = 73.9450,
                CheckInTime = "14:00",
                CheckOutTime = "12:00",
                PriceFrom = 24500,
                Currency = "INR",
                Rating = 4.9,
                ReviewsCount = 440,
                Badge = "Beachfront Oasis",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Private Mobor Beach", "12-Hole Par 3 Golf Course", "Ayurvedic Wellness Spa", "Free-form Swimming Pools", "Dedicated Veg Dining Pavilion" },
                Policies = new List<string> { "Government ID mandatory for all guests", "Valet parking complimentary" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "leela-lagoon-room", Name = "Lagoon Terrace Room", Occupancy = "2 Adults, 1 Child", Bedding = "1 King Bed", Size = "54 sq.m", PricePerNight = 24500, Currency = "INR", CancellationRule = "Free cancellation up to 48 hrs before arrival", ImageUrl = "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sanjay Trivedi", AuthorLocation = "Mumbai, India", Rating = 4.9, Title = "Peaceful luxury away from North Goa crowds", Comment = "Immaculate greenery, direct beach access, and delicious vegetarian Gujarati & North Indian breakfast spread.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-lalit-grand-srinagar",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "The Lalit Grand Palace Srinagar",
                City = "Kashmir",
                Country = "India",
                StarRating = "5★",
                PropertyCategory = "Heritage Hotel",
                Description = "A historic royal palace overlooking Dal Lake, designed by the Maharaja of Jammu and Kashmir. Encircled by the Himalayas and century-old Chinar trees with regal suites and traditional Kashmiri warmth.",
                Address = "Gupkar Road, Dal Lake, Srinagar, Kashmir, India",
                Latitude = 34.0750,
                Longitude = 74.8450,
                CheckInTime = "14:00",
                CheckOutTime = "12:00",
                PriceFrom = 28000,
                Currency = "INR",
                Rating = 4.9,
                ReviewsCount = 370,
                Badge = "Royal Heritage",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Dal Lake Panoramic Views", "Heated Indoor Swimming Pool", "Historic Chinar Lawns", "Rejuve The Spa", "Custom Veg & Jain Wazwan" },
                Policies = new List<string> { "Valid photo ID required", "Airport transfer available upon request" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "lalit-palace-deluxe", Name = "Palace Deluxe Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "42 sq.m", PricePerNight = 28000, Currency = "INR", CancellationRule = "Free cancellation up to 5 days before arrival", ImageUrl = "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Vikram Modi", AuthorLocation = "Surat, India", Rating = 5.0, Title = "Felt like royalty in Srinagar", Comment = "Sitting under the Chinar trees drinking Kahwa tea facing Dal Lake is an experience our family will never forget.", Date = "September 2026" }
                }
            },

            // ==========================================
            // TRIPGOASIA (travelpro) - 8 Hotels (USD)
            // ==========================================
            new Hotel
            {
                Id = "hotel-ayana-bali",
                BrandId = "wanderly,travelpro",
                IsDemo = true,
                Name = "AYANA Resort & Spa Bali",
                City = "Bali",
                Country = "Indonesia",
                StarRating = "5★",
                PropertyCategory = "Resort",
                Description = "A cliff-top sanctuary perched 35 metres above Jimbaran Bay. Home to the world-famous Rock Bar, a 1.3-kilometre secluded coastline, 14 swimming pools, and traditional Balinese luxury villas.",
                Address = "Karang Mas Estate, Jalan Karang Mas Sejahtera, Jimbaran, Bali, Indonesia",
                Latitude = -8.7845,
                Longitude = 115.1584,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 295,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 890,
                Badge = "Iconic Clifftop",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Priority Rock Bar Sunset Access", "Thalassotherapy Seawater Pool", "Kubu Beach Private Incline", "14 Pools & 26 Restaurants", "Complimentary Resort Tram" },
                Policies = new List<string> { "Smart casual dress code at Rock Bar", "Passport valid 6 months required" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "ayana-ocean-room", Name = "Ocean View Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "48 sq.m", PricePerNight = 295, Currency = "USD", CancellationRule = "Free cancellation up to 72 hrs before arrival", ImageUrl = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "David Kim", AuthorLocation = "Singapore", Rating = 5.0, Title = "Best sunset spot in all of Asia", Comment = "Rock Bar at AYANA is world class. The cliffside ocean pool and Balinese hospitality made our vacation unforgettable.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-banyan-bangkok",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Banyan Tree Bangkok",
                City = "Bangkok",
                Country = "Thailand",
                StarRating = "5★",
                PropertyCategory = "Hotel",
                Description = "An urban sanctuary in Bangkok's central business district on Sathon Road. Famous for its 61st-floor Vertigo open-air rooftop dining and Moon Bar offering 360-degree cityscape vistas.",
                Address = "21/100 South Sathon Road, Thung Maha Mek, Sathon, Bangkok, Thailand",
                Latitude = 13.7235,
                Longitude = 100.5395,
                CheckInTime = "14:00",
                CheckOutTime = "12:00",
                PriceFrom = 175,
                Currency = "USD",
                Rating = 4.8,
                ReviewsCount = 650,
                Badge = "Rooftop Landmark",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Vertigo & Moon Bar Rooftop", "Holistic Banyan Tree Spa", "Outdoor Skyline Swimming Pool", "Free Shuttle to BTS Sala Daeng", "Executive Club Lounge" },
                Policies = new List<string> { "Deposit required at check-in", "Smart dress code for rooftop venues" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "banyan-horizon-room", Name = "Horizon City View Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "45 sq.m", PricePerNight = 175, Currency = "USD", CancellationRule = "Free cancellation up to 48 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Marcus Weber", AuthorLocation = "Sydney, Australia", Rating = 4.9, Title = "Incredible service and rooftop dinner", Comment = "Dining at Vertigo on the 61st floor is a must in Bangkok. The spa treatments are extraordinary.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-marinabay-sands",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Marina Bay Sands Singapore",
                City = "Singapore",
                Country = "Singapore",
                StarRating = "5★",
                PropertyCategory = "5-Star Luxury",
                Description = "The iconic integrated resort of Singapore. Features the world's largest rooftop infinity pool on the 57th floor Sands SkyPark, a direct indoor canal mall, and top celebrity chef restaurants.",
                Address = "10 Bayfront Avenue, Marina Bay, Singapore",
                Latitude = 1.2834,
                Longitude = 103.8607,
                CheckInTime = "15:00",
                CheckOutTime = "11:00",
                PriceFrom = 420,
                Currency = "USD",
                Rating = 5.0,
                ReviewsCount = 1420,
                Badge = "World Icon",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "57th Floor SkyPark Infinity Pool", "Direct Access to The Shoppes & Gardens by the Bay", "ArtScience Museum Access", "Over 45 Dining Venues", "Banyan Tree Spa" },
                Policies = new List<string> { "Rooftop pool restricted to registered hotel guests only" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "mbs-deluxe-garden", Name = "Deluxe Gardens View Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "39 sq.m", PricePerNight = 420, Currency = "USD", CancellationRule = "Free cancellation up to 4 days before arrival", ImageUrl = "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Elena Rostova", AuthorLocation = "London, UK", Rating = 5.0, Title = "Rooftop infinity pool is legendary", Comment = "Swimming above the clouds at sunset looking over the Singapore financial district was the highlight of our Asia tour.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-keio-tokyo",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Keio Plaza Hotel Tokyo",
                City = "Tokyo",
                Country = "Japan",
                StarRating = "5★",
                PropertyCategory = "Hotel",
                Description = "A prestigious skyscraper hotel in Shinjuku, minutes from Shinjuku Station. Offers peaceful Japanese hospitality, traditional tea ceremonies, and direct limousine bus transfers to Narita and Haneda airports.",
                Address = "2-2-1 Nishi-Shinjuku, Shinjuku-ku, Tokyo, Japan",
                Latitude = 35.6895,
                Longitude = 139.6917,
                CheckInTime = "15:00",
                CheckOutTime = "11:00",
                PriceFrom = 240,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 760,
                Badge = "Shinjuku Central",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "5-Minute Walk to Shinjuku Station", "Airport Limousine Bus Stop", "Authentic Sado Tea Room", "Sky Panorama Lounge", "High-Speed Japanese Bidet Suites" },
                Policies = new List<string> { "Tokyo Metropolitan accommodation tax applies" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "keio-superior-room", Name = "Superior Twin Room", Occupancy = "2 Adults", Bedding = "2 Twin Beds", Size = "33 sq.m", PricePerNight = 240, Currency = "USD", CancellationRule = "Free cancellation up to 48 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Jason Lee", AuthorLocation = "California, USA", Rating = 5.0, Title = "Best hotel base for exploring Tokyo", Comment = "Shinjuku Station connects to everywhere in Japan. The staff spoke fluent English and helped book our Shinkansen bullet train tickets.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-katathani-phuket",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Katathani Phuket Beach Resort",
                City = "Phuket",
                Country = "Thailand",
                StarRating = "5★",
                PropertyCategory = "Resort",
                Description = "A tranquil beachfront retreat resting along 850 metres of Kata Noi Beach. Features 6 pools, 6 beach restaurants, a holistic health spa, and tropical oceanfront coconut groves.",
                Address = "14 Kata Noi Road, Karon, Muang, Phuket, Thailand",
                Latitude = 7.8020,
                Longitude = 98.2980,
                CheckInTime = "14:00",
                CheckOutTime = "12:00",
                PriceFrom = 165,
                Currency = "USD",
                Rating = 4.8,
                ReviewsCount = 490,
                Badge = "Direct Beachfront",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Direct Kata Noi Beach Access", "6 Swimming Pools & Kids Splash Pool", "Tew Son Spa", "Seaside Sunset Dining", "Dive & Snorkel Centre" },
                Policies = new List<string> { "Non-smoking inside rooms" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "kata-deluxe-pool", Name = "Deluxe Pool View Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "45 sq.m", PricePerNight = 165, Currency = "USD", CancellationRule = "Free cancellation up to 48 hrs before arrival", ImageUrl = "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sophie Turner", AuthorLocation = "Melbourne, Australia", Rating = 4.9, Title = "Peaceful paradise in Kata Noi", Comment = "Kata Noi is so much nicer and quieter than Patong. Stepping from our room straight onto golden sands was heaven.", Date = "September 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-intercon-danang",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "InterContinental Danang Sun Peninsula Resort",
                City = "Da Nang",
                Country = "Vietnam",
                StarRating = "5★",
                PropertyCategory = "Resort",
                Description = "A masterpiece designed by architect Bill Bensley, nestled on Monkey Mountain overlooking a private bay. Four levels—Heaven, Sky, Earth, and Coast—connected by a funicular tram.",
                Address = "Bai Bac, Son Tra Peninsula, Da Nang, Vietnam",
                Latitude = 16.1215,
                Longitude = 108.3125,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 380,
                Currency = "USD",
                Rating = 5.0,
                ReviewsCount = 430,
                Badge = "Architectural Marvel",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Private Sun Peninsula Bay", "Nam Tram Hillside Cable Car", "HARNN Heritage Spa", "La Maison 1888 Michelin Dining", "Infinity Ocean Pool" },
                Policies = new List<string> { "Deposit required at check-in" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "danang-resort-classic", Name = "Classic Ocean View Terrace", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "70 sq.m", PricePerNight = 380, Currency = "USD", CancellationRule = "Free cancellation up to 7 days before check-in", ImageUrl = "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Claire Dubois", AuthorLocation = "Paris, France", Rating = 5.0, Title = "The most breathtaking resort in Southeast Asia", Comment = "Everything from the funicular down to the beach to the wild red-shanked douc monkeys in the trees is magical.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-soneva-fushi",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Soneva Fushi Maldives",
                City = "Maldives",
                Country = "Maldives",
                StarRating = "5★",
                PropertyCategory = "Villa",
                Description = "The pioneering eco-luxury sanctuary in the Baa Atoll UNESCO Biosphere Reserve. Expansive jungle villas and water reserves with water slides directly into the Indian Ocean lagoon.",
                Address = "Kunfunadhoo Island, Baa Atoll, Maldives",
                Latitude = 5.1120,
                Longitude = 73.0780,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 850,
                Currency = "USD",
                Rating = 5.0,
                ReviewsCount = 380,
                Badge = "Eco Luxury",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Private Lagoon Waterslide", "24/7 Dedicated Barefoot Guardian Butler", "Astronomical Observatory", "Open-Air Cinema Paradiso", "Complimentary Chocolate & Ice Cream Rooms" },
                Policies = new List<string> { "Seaplane transfer arranged by resort from Male" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "soneva-water-retreat", Name = "1-Bedroom Water Retreat with Slide", Occupancy = "2 Adults, 2 Children", Bedding = "1 King Bed + Kids Daybed", Size = "585 sq.m", PricePerNight = 850, Currency = "USD", CancellationRule = "Free cancellation up to 14 days before arrival", ImageUrl = "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Alexander Wright", AuthorLocation = "London, UK", Rating = 5.0, Title = "Unrivaled barefoot luxury", Comment = "Sliding from your private sundeck into crystal clear water with manta rays swimming below is an absolute dream.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "hotel-shangri-la-bangkok",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Shangri-La Bangkok Riverside",
                City = "Bangkok",
                Country = "Thailand",
                StarRating = "5★",
                PropertyCategory = "Hotel",
                Description = "A magnificent riverfront sanctuary beside the Chao Phraya River with adjacent access to the Saphan Taksin BTS Skytrain and Sathorn central pier for river cruising.",
                Address = "89 Soi Wat Suan Plu, Bangrak, Bangkok, Thailand",
                Latitude = 13.7198,
                Longitude = 100.5147,
                CheckInTime = "14:00",
                CheckOutTime = "12:00",
                PriceFrom = 190,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 780,
                Badge = "Riverfront Classic",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Direct Chao Phraya River Views", "Two Freeform Swimming Pools", "CHI The Spa", "Direct Skytrain Access", "Horizon River Cruise Dinner" },
                Policies = new List<string> { "Passport check required at front desk" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "shangri-deluxe-river", Name = "Deluxe River View Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "44 sq.m", PricePerNight = 190, Currency = "USD", CancellationRule = "Free cancellation up to 48 hrs before check-in", ImageUrl = "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Lucas Tan", AuthorLocation = "Singapore", Rating = 4.9, Title = "Peaceful river view in busy Bangkok", Comment = "Taking the hotel's complimentary shuttle boat to ICONSIAM was super convenient. Breakfast on the riverside terrace was great.", Date = "September 2026" }
                }
            },
            // ==========================================
            // TECHNOHEAVEN (mytravel) - 4 B2B Luxury Hotels (USD)
            // ==========================================
            new Hotel
            {
                Id = "th-hotel-atlantis",
                BrandId = "mytravel",
                IsDemo = true,
                Name = "Atlantis The Palm, Dubai",
                City = "Dubai",
                Country = "United Arab Emirates",
                StarRating = "5★",
                PropertyCategory = "Resort",
                Description = "Iconic luxury beachfront resort on Palm Jumeirah featuring Aquaventure Waterpark, Lost Chambers Aquarium, and B2B wholesale rates.",
                Address = "Crescent Road, The Palm Jumeirah, Dubai, UAE",
                Latitude = 25.1304,
                Longitude = 55.1171,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 385m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 420,
                Badge = "VIP B2B Partner Rate",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Aquaventure Waterpark Access", "Private Beach", "Lost Chambers Aquarium", "Award-Winning Fine Dining", "VIP Chauffeur Transfer" },
                Policies = new List<string> { "Valid passport required at check-in" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "th-rm-atl-ocean", Name = "Ocean King Room", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "45 sq.m", PricePerNight = 385m, Currency = "USD", CancellationRule = "Free cancellation up to 48 hours prior", ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80", Amenities = new List<string> { "Arabian Sea View", "Breakfast Included", "Waterpark Pass" } },
                    new RoomType { Id = "th-rm-atl-imperial", Name = "Imperial Club Sea View Suite", Occupancy = "2 Adults, 2 Children", Bedding = "1 King + Lounge Access", Size = "94 sq.m", PricePerNight = 640m, Currency = "USD", CancellationRule = "Free cancellation up to 72 hours prior", ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80", Amenities = new List<string> { "Imperial Club Lounge", "Airport Transfer", "Spa Access" } }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "James Sterling", AuthorLocation = "London, UK", Rating = 5.0, Title = "Unmatched Dubai resort hospitality", Comment = "B2B Imperial Club upgrades and instant waterpark access worked seamlessly.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "th-hotel-burj",
                BrandId = "mytravel",
                IsDemo = true,
                Name = "Burj Al Arab Jumeirah",
                City = "Dubai",
                Country = "United Arab Emirates",
                StarRating = "5★",
                PropertyCategory = "Ultra Luxury",
                Description = "The world's most iconic sail-shaped all-suite luxury hotel with dedicated butler service and private helicopter pad.",
                Address = "Jumeirah St, Umm Suqeim 3, Dubai, UAE",
                Latitude = 25.1412,
                Longitude = 55.1852,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 1120m,
                Currency = "USD",
                Rating = 5.0,
                ReviewsCount = 315,
                Badge = "Technoheaven Signature",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "24-Hour Private Butler", "Rolls-Royce Transfers", "Private Sal Beach", "Talise Spa", "Hermes Bath Amenities" },
                Policies = new List<string> { "Government photo ID required upon arrival" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "th-rm-burj-duplex", Name = "Deluxe Marina Duplex Suite", Occupancy = "2 Adults", Bedding = "1 King Bed (2 Floors)", Size = "170 sq.m", PricePerNight = 1120m, Currency = "USD", CancellationRule = "Free cancellation up to 7 days prior", ImageUrl = "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80", Amenities = new List<string> { "Butler Service", "Champagne Breakfast", "Private Beach Cabana" } }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sophia Al-Mansoor", AuthorLocation = "Abu Dhabi, UAE", Rating = 5.0, Title = "Pure perfection on every floor", Comment = "Duplex suites and dedicated butler care set the global standard.", Date = "October 2026" }
                }
            },
            new Hotel
            {
                Id = "th-hotel-glenburn",
                BrandId = "mytravel",
                IsDemo = true,
                Name = "The Ritz-Carlton, Kyoto",
                City = "Kyoto",
                Country = "Japan",
                StarRating = "5★",
                PropertyCategory = "Hotel",
                Description = "Serene riverside luxury property on the banks of the Kamogawa River overlooking the Higashiyama Mountains.",
                Address = "Kamogawa Nijo-Ohashi Hotori, Nakagyo-ku, Kyoto, Japan",
                Latitude = 35.0135,
                Longitude = 135.7716,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 490m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 264,
                Badge = "Top B2B Asia",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Kamogawa River Views", "Japanese Kaiseki Dining", "Indoor Zen Pool", "Cultural Concierge", "Pierre Herme Patisserie" },
                Policies = new List<string> { "Passport check-in required under Japanese law" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "th-rm-kyoto-deluxe", Name = "Grand Deluxe Kamogawa View", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "52 sq.m", PricePerNight = 490m, Currency = "USD", CancellationRule = "Free cancellation up to 72 hours prior", ImageUrl = "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80", Amenities = new List<string> { "River Balcony", "Japanese Bath", "Breakfast Included" } }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Kenji Takahashi", AuthorLocation = "Tokyo, Japan", Rating = 5.0, Title = "Tranquil oasis in Kyoto", Comment = "Walkable to Gion yet deeply peaceful along the riverfront.", Date = "September 2026" }
                }
            },
            new Hotel
            {
                Id = "th-hotel-scotland",
                BrandId = "mytravel",
                IsDemo = true,
                Name = "The Balmoral Edinburgh",
                City = "Edinburgh",
                Country = "United Kingdom",
                StarRating = "5★",
                PropertyCategory = "Hotel",
                Description = "Iconic landmark Rocco Forte hotel in the heart of Edinburgh offering timeless Scottish heritage, Michelin dining, and castle views.",
                Address = "1 Princes Street, Edinburgh EH2 2EQ, United Kingdom",
                Latitude = 55.9533,
                Longitude = -3.1883,
                CheckInTime = "15:00",
                CheckOutTime = "12:00",
                PriceFrom = 340m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 389,
                Badge = "UK B2B Favorite",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80"
                },
                Amenities = new List<string> { "Edinburgh Castle Views", "Number One Fine Dining", "SCOTCH Whisky Bar", "Irene Forte Spa", "Central Princes Street Location" },
                Policies = new List<string> { "Photo ID required at check-in" },
                RoomTypes = new List<RoomType>
                {
                    new RoomType { Id = "th-rm-balmoral-castle", Name = "Castle View Classic King", Occupancy = "2 Adults", Bedding = "1 King Bed", Size = "38 sq.m", PricePerNight = 340m, Currency = "USD", CancellationRule = "Free cancellation up to 48 hours prior", ImageUrl = "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=800&q=80", Amenities = new List<string> { "Castle Skyline View", "Full Scottish Breakfast", "Spa Access" } }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Eleanor MacLeod", AuthorLocation = "Edinburgh, UK", Rating = 5.0, Title = "Finest address in Scotland", Comment = "Afternoon tea at Palm Court and castle views from room were unforgettable.", Date = "October 2026" }
                }
            }
        };

        foreach (var h in hotels)
        {
            var existing = db.Hotels.Find(h.Id);
            if (existing == null)
            {
                db.Hotels.Add(h);
            }
            else
            {
                existing.Images = h.Images;
            }
        }
    }

        private static void SeedTours(AppDbContext db)
    {
        var existingIds = new HashSet<string>(db.Tours.AsNoTracking().Select(t => t.Id), StringComparer.OrdinalIgnoreCase);

        var tours = new List<Tour>
        {
            new Tour
            {
                Id = "act-dubai-desert-safari",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Premium Evening Desert Safari with BBQ Dinner",
                Subtitle = "Dune bashing, camel ride, Tanoura show & 100% Pure Veg / Jain meal counter",
                City = "Dubai",
                Country = "United Arab Emirates",
                Duration = "6 Hours",
                Price = 2499m,
                Currency = "INR",
                Category = "Desert Safari",
                Rating = 4.9,
                ReviewsCount = 420,
                MeetingPoint = "Pick-up from your Dubai hotel in 4x4 Land Cruiser",
                CancellationPolicy = "Free cancellation up to 24 hours prior to safari pickup time.",
                Images = new List<string> { "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Thrilling 4x4 dune bashing in red Lahbab desert", "Sunset photography atop golden desert dunes", "Camel ride and traditional henna tattooing", "Live Tanoura dance and fire acrobatics show", "Dedicated Pure Veg & Jain buffet catering counter" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "15:00 - 15:30", Title = "Hotel Pick-up", Description = "Pick-up in luxury 4x4 air-conditioned vehicle from your hotel." },
                        new TourItineraryItem { TimeSlot = "16:15 - 17:15", Title = "Red Dune Bashing & Sandboarding", Description = "Adrenaline-pumping desert driving and sandboarding down slopes." },
                        new TourItineraryItem { TimeSlot = "17:30 - 18:00", Title = "Sunset Photo Stop & Camel Riding", Description = "Capture photos with desert falcons and short camel ride." },
                        new TourItineraryItem { TimeSlot = "18:30 - 21:00", Title = "Bedouin Camp & BBQ Dinner", Description = "Buffet dinner with vegetarian/Jain cuisine and live cultural shows." },
                        new TourItineraryItem { TimeSlot = "21:30 - 22:00", Title = "Hotel Return", Description = "Comfortable drop-off back at your hotel." }
                },
                Inclusions = new List<string> { "Hotel pickup and drop-off in 4x4", "Dune bashing (30 mins)", "Unlimited soft drinks and mineral water", "Buffet dinner with veg/Jain counters", "Cultural dance performances" },
                Exclusions = new List<string> { "Quad biking / Dune buggy (optional rental)", "Alcoholic beverages" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Pratik Doshi", AuthorLocation = "Surat, India", Rating = 5, Title = "Best Jain meal arrangements in Dubai", Comment = "The driver was courteous and the Jain food at the camp was fresh and warm.", Date = "October 2026" },
                    new ModuleReview { AuthorName = "Bhavin Shah", AuthorLocation = "Rajkot, India", Rating = 4.8, Title = "Great experience for senior parents", Comment = "Family loved the sunset photos and comfortable 4x4 ride.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-burj-khalifa",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Burj Khalifa: At the Top (Levels 124 & 125)",
                Subtitle = "World's fastest double-deck elevator & 360-degree views of Dubai skyline",
                City = "Dubai",
                Country = "United Arab Emirates",
                Duration = "2 Hours",
                Price = 3850m,
                Currency = "INR",
                Category = "City Landmark",
                Rating = 4.9,
                ReviewsCount = 890,
                MeetingPoint = "Dubai Mall Ground Floor, At the Top Ticket Counter",
                CancellationPolicy = "Free cancellation up to 48 hours in advance.",
                Images = new List<string> { "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Ride the high-speed elevator at 10 metres per second", "Panoramic views of Arabian Gulf and Dubai desert", "High-powered optical telescopes on outdoor observation terrace", "Interactive digital floor animation of Dubai's history" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "Flexible", Title = "Arrival at Dubai Mall Lower Ground", Description = "Present digital mobile voucher at At the Top ticketing entrance." },
                        new TourItineraryItem { TimeSlot = "Ascent", Title = "High-Speed Elevator", Description = "Experience the fastest elevator ride with multi-media projection." },
                        new TourItineraryItem { TimeSlot = "Observation", Title = "Levels 124 & 125 Sightseeing", Description = "Enjoy unobstructed 360-degree open-air city viewing." }
                },
                Inclusions = new List<string> { "Admission ticket to Levels 124 and 125", "Access to high-powered observation telescopes", "Complimentary Wi-Fi on viewing decks" },
                Exclusions = new List<string> { "Level 148 Sky lounge access", "Hotel transfers" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Ketan Parikh", AuthorLocation = "Vadodara, India", Rating = 5, Title = "Spectacular sight from 450 meters up", Comment = "Visited during golden hour. Simply breathtaking.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-goa-catamaran",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Luxury Catamaran Cruise & Dolphin Safari",
                Subtitle = "Scenic coastal sail along Panaji waters with dolphin sightings and music",
                City = "Goa",
                Country = "India",
                Duration = "3 Hours",
                Price = 1850m,
                Currency = "INR",
                Category = "Boat Cruise",
                Rating = 4.8,
                ReviewsCount = 240,
                MeetingPoint = "Captain of Ports Jetty, Panaji, Goa",
                CancellationPolicy = "Free cancellation up to 24 hours before sail.",
                Images = new List<string> { "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Cruising past historic Aguada Fort and Miramar beach", "High probability wild dolphin watching in Mandovi bay", "Snacks, fresh coconut water, and Goan music on board", "Safe catamaran with certified life guards" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "09:30", Title = "Boarding at Panaji Jetty", Description = "Welcome drinks and safety briefing by marine crew." },
                        new TourItineraryItem { TimeSlot = "10:00 - 11:30", Title = "Dolphin Spotting & Coastal Sailing", Description = "Cruising into the Arabian sea where dolphins congregate." },
                        new TourItineraryItem { TimeSlot = "12:00", Title = "Return to Jetty", Description = "Disembarkation with memories and group photos." }
                },
                Inclusions = new List<string> { "3-Hour Catamaran sail", "Life jackets and safety equipment", "Light vegetarian snacks and bottled water" },
                Exclusions = new List<string> { "Personal watersports (jet ski)", "Hotel pickup" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Deepa Mehta", AuthorLocation = "Mumbai, India", Rating = 4.9, Title = "Saw 6 dolphins close to our boat!", Comment = "Kids loved the music and safe catamaran design.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-udaipur-boat",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Royal Lake Pichola Private Boat Tour & Jagmandir Island",
                Subtitle = "Glide past the City Palace, Taj Lake Palace, and explore historical Jagmandir",
                City = "Udaipur",
                Country = "India",
                Duration = "2 Hours",
                Price = 1600m,
                Currency = "INR",
                Category = "Heritage Excursion",
                Rating = 4.9,
                ReviewsCount = 310,
                MeetingPoint = "Rameshwar Ghat Jetty, City Palace, Udaipur",
                CancellationPolicy = "Free cancellation up to 24 hours prior to cruise.",
                Images = new List<string> { "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Private boat with royal cushions and shaded canopy", "Close-up views of City Palace marble facades from water", "30-minute stopover at Jagmandir Island Palace", "Live commentary on Mewar royal history by certified local guide" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "16:30", Title = "Boarding at Rameshwar Ghat", Description = "Life jacket fitting and boarding private royal boat." },
                        new TourItineraryItem { TimeSlot = "17:00", Title = "Lake Pichola Cruising", Description = "Scenic gliding around Taj Lake Palace during sunset." },
                        new TourItineraryItem { TimeSlot = "17:45", Title = "Jagmandir Island Visit", Description = "Walk the garden courtyards and marble elephant pavilions." },
                        new TourItineraryItem { TimeSlot = "18:30", Title = "Return Docking", Description = "Drop-off at City Palace ghat." }
                },
                Inclusions = new List<string> { "Private boat charter", "Jagmandir Island admission fee", "Life jackets and professional boat captain" },
                Exclusions = new List<string> { "City Palace monument entry ticket", "Personal photography permits" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Hitesh Vora", AuthorLocation = "Ahmedabad, India", Rating = 5, Title = "Udaipur is truly the Venice of the East", Comment = "The sunset boat ride was the highlight of our Rajasthan holiday.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "tour-dubai-grand",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Dubai Luxury Skyline & Desert Safari Tour",
                Subtitle = "Iconic Dubai city architecture, evening red dune safari, BBQ dinner & Jain hospitality",
                City = "Dubai",
                Country = "United Arab Emirates",
                Duration = "2 Days / 1 Night",
                Price = 34999m,
                Currency = "INR",
                Category = "Signature Combo Tour",
                Rating = 4.9,
                ReviewsCount = 428,
                MeetingPoint = "Pick-up from major Dubai Downtown & Marina hotels",
                CancellationPolicy = "Free cancellation up to 48 hours before commencement.",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80"
                },
                Highlights = new List<string>
                {
                    "Full Dubai skyline sightseeing tour including Burj Khalifa photo stop",
                    "Thrilling 4x4 Land Cruiser desert dune bashing & sandboarding",
                    "Traditional welcome with Arabic coffee, dates, and henna painting",
                    "Live Tanoura and fire dance performances under starry desert sky",
                    "100% vegetarian & Jain buffet catering managed by Gujarati culinary team"
                },
                Itinerary = new List<TourItineraryItem>
                {
                    new TourItineraryItem { TimeSlot = "Day 1 Morning", Title = "City Highlights & Modern Marvels", Description = "Visit Dubai Frame, Marina Promenade, and Palm Jumeirah." },
                    new TourItineraryItem { TimeSlot = "Day 1 Afternoon", Title = "Red Dune Safari Pickup", Description = "Luxury 4x4 pickup for desert dune drive and camp festivities." },
                    new TourItineraryItem { TimeSlot = "Day 2 Morning", Title = "Old Dubai & Gold Souk Walk", Description = "Abra boat ride across Dubai Creek and spice market exploration." }
                },
                Inclusions = new List<string> { "Private AC transport", "Dune safari & BBQ dinner", "Guide assistance", "Jain meal options" },
                Exclusions = new List<string> { "Personal shopping expenses", "Quad biking optional add-on", "Gratuities" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Aryan Patel", AuthorLocation = "Ahmedabad, India", Rating = 5, Title = "Unbelievable experience in Dubai", Comment = "Dune bashing was thrilling and the Jain dinner was authentic and tasty.", Date = "November 2026", IsVerified = true }
                }
            },
            new Tour
            {
                Id = "tour-dubai-marina-dhow-cruise",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Dubai Marina Luxury Glass Dhow Cruise & Jain Buffet",
                Subtitle = "Illuminated evening cruise through Dubai Marina, JBR, and Ain Dubai with live Tanoura",
                City = "Dubai",
                Country = "United Arab Emirates",
                Duration = "2 Hours",
                Price = 1999m,
                Currency = "INR",
                Category = "Dinner Cruise",
                Rating = 4.8,
                ReviewsCount = 390,
                MeetingPoint = "Dubai Marina Promenade, Pier 7 Yacht Club boarding counter",
                CancellationPolicy = "Free cancellation up to 12 hours prior to sailing.",
                Images = new List<string> { "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Gliding through illuminated Dubai Marina skyline and Ain Dubai", "Live Egyptian Tanoura dance and international ambient music", "Dedicated Pure Veg & Jain buffet catering counter", "Open-air upper deck panoramic photography terrace" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "20:00 - 20:30", Title = "Boarding & Welcome Drinks", Description = "Welcome Arabic coffee, dates, and chilled fruit juices." },
                        new TourItineraryItem { TimeSlot = "20:30 - 22:00", Title = "Marina Scenic Sail & Dinner", Description = "Buffet dining with live entertainment while sailing past Bluewaters Island." },
                        new TourItineraryItem { TimeSlot = "22:00 - 22:30", Title = "Return to Marina Pier", Description = "Disembarkation with souvenir photos and driver pickup." }
                },
                Inclusions = new List<string> { "2-hour cruising experience", "Buffet dinner with vegetarian/Jain counters", "Live Tanoura dance performance", "Complimentary mineral water and soft drinks" },
                Exclusions = new List<string> { "Alcoholic beverages", "Personal souvenir purchases" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Manish Somani", AuthorLocation = "Surat, India", Rating = 4.9, Title = "Clean boat and pure vegetarian food", Comment = "Family had a wonderful relaxing evening on the water.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "tour-kerala-alleppey-houseboat",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Alleppey Backwaters Private Houseboat Day Cruise & Sadhya",
                Subtitle = "Glide along emerald canals, paddy fields, and tranquil lagoons with fresh vegetarian lunch",
                City = "Alleppey",
                Country = "India",
                Duration = "5 Hours",
                Price = 3200m,
                Currency = "INR",
                Category = "Backwater Cruise",
                Rating = 4.9,
                ReviewsCount = 280,
                MeetingPoint = "Finishing Point Jetty, Punnamada, Alleppey",
                CancellationPolicy = "Free cancellation up to 24 hours prior to departure.",
                Images = new List<string> { "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Private traditional Kettuvallam wooden houseboat with crew", "Scenic cruise through Vembanad Lake and narrow palm-lined canals", "Authentic Kerala vegetarian Sadhya served on fresh banana leaf", "Village walk stopover to observe coir making and village life" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "11:00", Title = "Boarding & Welcome Coconut Water", Description = "Boarding at Punnamada jetty with tender coconut water." },
                        new TourItineraryItem { TimeSlot = "11:30 - 13:30", Title = "Backwater Scenic Cruise", Description = "Sailing through open lake and countryside channels." },
                        new TourItineraryItem { TimeSlot = "13:30 - 14:30", Title = "Traditional Kerala Lunch", Description = "Freshly prepared vegetarian meal by onboard chef." },
                        new TourItineraryItem { TimeSlot = "14:30 - 16:00", Title = "Canal Village Stop & Return", Description = "Short village stroll and return sail to jetty." }
                },
                Inclusions = new List<string> { "Exclusive private houseboat for your group", "Onboard chef and captain", "Traditional Kerala vegetarian lunch and afternoon tea", "All fuel and entry permits" },
                Exclusions = new List<string> { "Transfers to Alleppey jetty", "Ayurvedic massage add-ons" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Rashmi Shah", AuthorLocation = "Ahmedabad, India", Rating = 5, Title = "Absolute peace and tranquility", Comment = "The houseboat crew made sure food had no onion or garlic upon our request.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-bali-nusa-penida",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Nusa Penida Island Speedboat Day Tour & Kelingking Cliff",
                Subtitle = "T-Rex cliff photography, Broken Beach, Angel's Billabong & Crystal Bay snorkel",
                City = "Bali",
                Country = "Indonesia",
                Duration = "9 Hours",
                Price = 65m,
                Currency = "USD",
                Category = "Island Adventure",
                Rating = 4.9,
                ReviewsCount = 540,
                MeetingPoint = "Sanur Harbour Pier 2 or pick-up from Seminyak / Ubud hotel",
                CancellationPolicy = "Free cancellation up to 24 hours before tour start.",
                Images = new List<string> { "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "High-speed return speedboat cruise between Sanur and Nusa Penida", "Iconic views of Kelingking 'T-Rex' coastal cliff", "Natural infinity pool at Angel's Billabong and Broken Beach rock arch", "Snorkeling in Crystal Bay with tropical reef fish and sea turtles" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "06:30 - 07:00", Title = "Hotel Pickup", Description = "Transfer to Sanur Harbour in comfortable private van." },
                        new TourItineraryItem { TimeSlot = "07:30 - 08:15", Title = "Speedboat Crossing", Description = "Scenic boat ride across Badung strait to Nusa Penida." },
                        new TourItineraryItem { TimeSlot = "09:00 - 12:30", Title = "Kelingking Beach & Broken Beach", Description = "Sightseeing with local private driver and photographer." },
                        new TourItineraryItem { TimeSlot = "13:00 - 15:30", Title = "Lunch & Crystal Bay Snorkel", Description = "Balinese lunch and reef snorkeling." },
                        new TourItineraryItem { TimeSlot = "16:30 - 17:30", Title = "Return Speedboat & Hotel Drop-off", Description = "Return to mainland Bali and hotel transfer." }
                },
                Inclusions = new List<string> { "Return speedboat tickets", "Private island transport with air-conditioning", "Snorkel gear and life jacket", "Buffet lunch with vegetarian options", "All island conservation fees" },
                Exclusions = new List<string> { "Personal alcoholic drinks", "Gratuities for local guide" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "David Reynolds", AuthorLocation = "Melbourne, Australia", Rating = 5, Title = "Spectacular viewpoints and smooth logistics", Comment = "Guide took awesome photos at Kelingking cliff.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-bangkok-cruise",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Chao Phraya Princess Luxury Buffet Dinner Cruise",
                Subtitle = "Glide past illuminated Wat Arun and the Grand Palace with live jazz band",
                City = "Bangkok",
                Country = "Thailand",
                Duration = "2.5 Hours",
                Price = 42m,
                Currency = "USD",
                Category = "River Cruise",
                Rating = 4.8,
                ReviewsCount = 410,
                MeetingPoint = "ICONSIAM Pier 4, Charoen Nakhon Rd, Bangkok",
                CancellationPolicy = "Free cancellation up to 24 hours prior to cruise.",
                Images = new List<string> { "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Panoramic views of Wat Arun Temple of Dawn and Rama VIII Bridge lit up", "Sumptuous international and authentic Thai buffet dinner with seafood and veg options", "Live professional saxophonist and pop jazz singer on board", "Open-air upper deck with cooling river breeze" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "19:00", Title = "Check-in at ICONSIAM", Description = "Present e-ticket at cruise check-in counter at Pier 4." },
                        new TourItineraryItem { TimeSlot = "19:30", Title = "Boarding & Welcome Cocktail", Description = "Boarding with welcome drink and escort to reserved table." },
                        new TourItineraryItem { TimeSlot = "19:45 - 21:45", Title = "Dinner Cruise", Description = "Sailing past royal temples and bridges with live music." },
                        new TourItineraryItem { TimeSlot = "21:45", Title = "Disembarkation at ICONSIAM", Description = "Docking and return to shore." }
                },
                Inclusions = new List<string> { "2-Hour Chao Phraya cruise", "International & Thai buffet dinner", "Welcome fruit mocktail", "Live musical performances" },
                Exclusions = new List<string> { "Hotel pickup and drop-off", "Bar drinks (beer, wine)" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sophie Martin", AuthorLocation = "Paris, France", Rating = 4.9, Title = "Magical evening seeing Bangkok temples lit up", Comment = "The food variety was excellent and live music made it memorable.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-singapore-night-safari",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Singapore Night Safari Tram Adventure & Animal Presentation",
                Subtitle = "World's first nocturnal wildlife park with multi-sensory guided tram ride",
                City = "Singapore",
                Country = "Singapore",
                Duration = "3.5 Hours",
                Price = 55m,
                Currency = "USD",
                Category = "Wildlife & Nature",
                Rating = 4.8,
                ReviewsCount = 670,
                MeetingPoint = "Mandai Wildlife Reserve, 80 Mandai Lake Rd, Singapore",
                CancellationPolicy = "Free cancellation up to 48 hours before reserved timeslot.",
                Images = new List<string> { "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "40-minute open-sided tram ride through 6 geographical night zones", "Observe over 900 nocturnal animals in natural rainforest habitats", "Creatures of the Night interactive educational presentation", "Walk the atmospheric fishing cat and leopard walking trails" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "19:15", Title = "Arrival at Mandai Reserve", Description = "Scan mobile barcode directly at park turnstiles." },
                        new TourItineraryItem { TimeSlot = "19:45 - 20:30", Title = "Night Tram Ride", Description = "Narrated tram ride through Himalayan foothills and Asian riverine forest." },
                        new TourItineraryItem { TimeSlot = "21:00 - 21:30", Title = "Creatures of the Night Show", Description = "Live demonstration highlighting natural talents of otters, civets, and owls." },
                        new TourItineraryItem { TimeSlot = "21:30 - 22:30", Title = "Night Walking Trails", Description = "Self-guided walk on illuminated rainforest boardwalks." }
                },
                Inclusions = new List<string> { "Admission ticket to Night Safari", "Unlimited guided tram rides", "Access to Creatures of the Night show" },
                Exclusions = new List<string> { "Hotel pickup and drop-off", "Food and retail merchandise" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Kenji Tanaka", AuthorLocation = "Tokyo, Japan", Rating = 4.8, Title = "Remarkable preservation and animal care", Comment = "A must-visit for wildlife lovers in Singapore.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-tokyo-mt-fuji",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Mount Fuji 5th Station & Lake Kawaguchi Sightseeing Day Trip",
                Subtitle = "Panoramic mountain vistas, Oshino Hakkai spring ponds & Oishi Park views",
                City = "Tokyo",
                Country = "Japan",
                Duration = "10 Hours",
                Price = 95m,
                Currency = "USD",
                Category = "Mountain Scenic",
                Rating = 4.9,
                ReviewsCount = 480,
                MeetingPoint = "Shinjuku Station West Exit, Mode Gakuen Cocoon Tower",
                CancellationPolicy = "Free cancellation up to 24 hours prior to departure.",
                Images = new List<string> { "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Ascend Mount Fuji 5th Station at 2,300 meters above sea level", "Pure spring water ponds of UNESCO heritage Oshino Hakkai village", "Seasonal flower fields and Fuji reflection at Oishi Park Lake Kawaguchi", "Comfortable luxury coach with onboard Wi-Fi and bilingual guide" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "08:00", Title = "Departure from Shinjuku", Description = "Boarding luxury touring coach in central Tokyo." },
                        new TourItineraryItem { TimeSlot = "10:30 - 11:30", Title = "Fuji Subaru Line 5th Station", Description = "Walk the volcanic shrines and cloud-level souvenir shops." },
                        new TourItineraryItem { TimeSlot = "12:15 - 13:45", Title = "Oshino Hakkai Village & Lunch", Description = "Sample spring water and traditional Japanese soba/udon." },
                        new TourItineraryItem { TimeSlot = "14:15 - 15:30", Title = "Lake Kawaguchi & Oishi Park", Description = "Stunning lakeside photo stop facing the snow-capped peak." },
                        new TourItineraryItem { TimeSlot = "18:30", Title = "Return to Shinjuku", Description = "Drop-off at Shinjuku Station." }
                },
                Inclusions = new List<string> { "Round-trip luxury bus transport from Tokyo", "English and Japanese speaking tour guide", "Mount Fuji toll road fees", "Bottled Japanese green tea" },
                Exclusions = new List<string> { "Lunch expenses", "Personal purchases" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Liam O'Connor", AuthorLocation = "Dublin, Ireland", Rating = 5, Title = "Perfect weather and crystal clear views of Fuji", Comment = "Guide Ken was knowledgeable and kept the tour running on time.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "tour-phuket-phi-phi-maya-catamaran",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Phi Phi Islands & Maya Bay Luxury Speed Catamaran with Snorkel",
                Subtitle = "Explore Maya Bay, Pileh Lagoon, Monkey Beach & Bamboo Island with naturalist guide",
                City = "Phuket",
                Country = "Thailand",
                Duration = "8 Hours",
                Price = 78m,
                Currency = "USD",
                Category = "Island Excursion",
                Rating = 4.9,
                ReviewsCount = 460,
                MeetingPoint = "Royal Phuket Marina Pier 3 or direct hotel lobby pick-up",
                CancellationPolicy = "Free cancellation up to 24 hours before tour start.",
                Images = new List<string> { "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Cruising on twin-hull high speed catamaran with shaded lounge", "Step onto powdery white sands of Maya Bay ('The Beach')", "Swim in emerald waters of Pileh Lagoon surrounded by limestone cliffs", "Reef snorkeling with parrotfish, clownfish, and sea turtles at Bamboo Island" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "07:30 - 08:00", Title = "Hotel Pickup", Description = "Transfer to Royal Phuket Marina lounge with morning snacks." },
                        new TourItineraryItem { TimeSlot = "09:00 - 12:00", Title = "Maya Bay & Pileh Lagoon", Description = "Scenic cruising, swimming, and iconic beach photography." },
                        new TourItineraryItem { TimeSlot = "12:30 - 13:30", Title = "Beachside Buffet Lunch", Description = "Fresh Thai and international buffet at Phi Phi Don." },
                        new TourItineraryItem { TimeSlot = "14:00 - 15:30", Title = "Bamboo Island Snorkeling", Description = "Crystal clear water snorkeling and sunbathing." },
                        new TourItineraryItem { TimeSlot = "17:00", Title = "Return to Marina", Description = "Drop-off back at your Phuket resort." }
                },
                Inclusions = new List<string> { "Return hotel transfers", "National park entry fees ($12 value included)", "Quality snorkel gear and clean mouthpiece", "Lunch buffet and fresh tropical fruits" },
                Exclusions = new List<string> { "Fins rental ($3 optional)", "Alcoholic drinks" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Emma Watson", AuthorLocation = "London, UK", Rating = 5, Title = "Pileh lagoon was paradise on earth", Comment = "Catamaran was smooth and didn't cause any seasickness.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "tour-danang-ba-na-golden-bridge",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Ba Na Hills Cable Car & Golden Giant Hands Bridge Private Tour",
                Subtitle = "World-record cable car ride, French Village, Fantasy Park, and sunrise views from the Golden Bridge",
                City = "Da Nang",
                Country = "Vietnam",
                Duration = "7 Hours",
                Price = 68m,
                Currency = "USD",
                Category = "Mountain Scenic",
                Rating = 4.8,
                ReviewsCount = 310,
                MeetingPoint = "Pick-up from Da Nang city centre or Hoi An hotels",
                CancellationPolicy = "Free cancellation up to 24 hours prior to tour.",
                Images = new List<string> { "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Walk along the 150m-long Golden Bridge held by colossal stone hands", "Ride the Guinness World Record longest single-wire cable car system", "Explore the romantic French Village and Debay 1923 Wine Cellar", "Linh Ung Pagoda and panoramic coastal views of Da Nang bay" },
                Itinerary = new List<TourItineraryItem>
                {
                        new TourItineraryItem { TimeSlot = "08:00", Title = "Hotel Pickup", Description = "Private air-conditioned car pickup from Da Nang or Hoi An." },
                        new TourItineraryItem { TimeSlot = "09:00 - 10:30", Title = "Cable Car & Golden Bridge", Description = "Gliding above mountain waterfalls to the Golden Bridge." },
                        new TourItineraryItem { TimeSlot = "11:00 - 13:00", Title = "French Village & Buffet Lunch", Description = "Lunch at Arapang Restaurant and exploring castle squares." },
                        new TourItineraryItem { TimeSlot = "13:30 - 15:00", Title = "Linh Ung Pagoda & Flower Gardens", Description = "Visiting 27m high Buddha statue and Le Jardin D'Amour." },
                        new TourItineraryItem { TimeSlot = "16:00", Title = "Return Transfer", Description = "Comfortable drive back to hotel." }
                },
                Inclusions = new List<string> { "Private round-trip hotel transfer", "All cable car and Ba Na Hills admission tickets", "International buffet lunch", "English-speaking private tour guide" },
                Exclusions = new List<string> { "Wax museum admission ($4 optional)", "Personal souvenirs" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Mark Evans", AuthorLocation = "Sydney, Australia", Rating = 4.9, Title = "The bridge looks even better in person", Comment = "Cable car ride over the cloud forest was unforgettable.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-langkawi-mangrove-kilim",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Mangrove Tour Langkawi - Explore Kilim Geoforest Park by Boat",
                Subtitle = "Private eco-boat expedition through Bat Cave, Eagle Feeding Lagoon, and floating fish farm",
                City = "Langkawi",
                Country = "Malaysia",
                Duration = "4 Hours",
                Price = 34m,
                Currency = "USD",
                Category = "Nature & Wildlife",
                Rating = 4.9,
                ReviewsCount = 410,
                MeetingPoint = "Tanjung Rhu / Kilim Jetty or Langkawi hotel pickup",
                CancellationPolicy = "Free cancellation up to 24 hours prior to tour.",
                Images = new List<string> { "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Explore UNESCO Kilim Karst Geoforest Park", "Eagle watching & Bat Cave limestone chambers", "Optional floating restaurant lunch" },
                Itinerary = new List<TourItineraryItem>
                {
                    new TourItineraryItem { TimeSlot = "09:00", Title = "Kilim Jetty Departure", Description = "Board shaded wooden eco-cruiser into mangrove channels." },
                    new TourItineraryItem { TimeSlot = "10:00 - 12:00", Title = "Bat Cave, Eagle Feeding & Andaman Sea", Description = "Cruise through limestone canyons and open Andaman sea cove." }
                },
                Inclusions = new List<string> { "Life jackets & experienced naturalist skipper", "Bottled water & jetty fees" },
                Exclusions = new List<string> { "Hotel transfers unless selected" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Siti Nurhaliza", AuthorLocation = "Kuala Lumpur, Malaysia", Rating = 5.0, Title = "Highlight of Langkawi", Comment = "Seeing sea eagles swoop against limestone cliffs was incredible.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-langkawi-island-half-day",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Langkawi SkyCab Cable Car & Island Half Day Tour",
                Subtitle = "Panorama gondola ascent to Gunung Mat Cincang peak, SkyBridge walk & Eagle Square",
                City = "Langkawi",
                Country = "Malaysia",
                Duration = "5 Hours",
                Price = 42m,
                Currency = "USD",
                Category = "Scenic & Landmarks",
                Rating = 4.8,
                ReviewsCount = 325,
                MeetingPoint = "Pickup from Pantai Cenang, Kuah & Tanjung Rhu hotels",
                CancellationPolicy = "Free cancellation up to 24 hours prior.",
                Images = new List<string> { "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "World's steepest cable car over rainforest canopy", "Suspended curved SkyBridge ocean vista", "Duty-free Kuah town photo stop" },
                Itinerary = new List<TourItineraryItem>
                {
                    new TourItineraryItem { TimeSlot = "09:30", Title = "Oriental Village & SkyCab", Description = "Ascend 708m to top station overlooking Andaman islands." }
                },
                Inclusions = new List<string> { "Hotel pickup & drop-off", "Standard SkyCab + SkyDome passes" },
                Exclusions = new List<string> { "Meals" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Alex Tan", AuthorLocation = "Singapore", Rating = 4.8, Title = "Breathtaking 360 views", Comment = "Clear morning skies made the SkyBridge unforgettable.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-kl-petronas-aquaria",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Kuala Lumpur Petronas Towers & Aquaria KLCC Pass",
                Subtitle = "Skip-the-line 86th Floor Observation Deck Skybridge & 90m Oceanarium Tunnel",
                City = "Kuala Lumpur",
                Country = "Malaysia",
                Duration = "4 Hours",
                Price = 39m,
                Currency = "USD",
                Category = "City Landmarks",
                Rating = 4.9,
                ReviewsCount = 460,
                MeetingPoint = "KLCC Concourse / Downtown hotel pickup",
                CancellationPolicy = "Free cancellation up to 24 hours prior.",
                Images = new List<string> { "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Level 41/42 Skybridge & Level 86 Observation Deck", "Aquaria KLCC underwater shark walk", "Evening Lake Symphony fountain show" },
                Itinerary = new List<TourItineraryItem>
                {
                    new TourItineraryItem { TimeSlot = "14:00", Title = "Aquaria KLCC & Twin Towers", Description = "Combo timed admission without counter queues." }
                },
                Inclusions = new List<string> { "Petronas Twin Towers & Aquaria e-tickets" },
                Exclusions = new List<string> { "Food & drinks" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Priya Nair", AuthorLocation = "Penang, Malaysia", Rating = 4.9, Title = "Smooth combo pass", Comment = "QR entry at both attractions saved over an hour.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "act-genting-skyworlds",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Genting Highlands Awana SkyWay & SkyWorlds Day Pass",
                Subtitle = "Glass-floor gondola ride above tropical mountains & full theme park admission",
                City = "Genting Highlands",
                Country = "Malaysia",
                Duration = "9 Hours",
                Price = 62m,
                Currency = "USD",
                Category = "Theme Parks",
                Rating = 4.8,
                ReviewsCount = 340,
                MeetingPoint = "Kuala Lumpur City Center pickup",
                CancellationPolicy = "Free cancellation up to 48 hours prior.",
                Images = new List<string> { "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80" },
                Highlights = new List<string> { "Two-way Awana SkyWay cable car ticket", "Genting SkyWorlds 9-world outdoor theme park", "Chin Swee Caves Temple stop" },
                Itinerary = new List<TourItineraryItem>
                {
                    new TourItineraryItem { TimeSlot = "09:00", Title = "Genting Resort Ascent", Description = "Ride Awana SkyWay to 1,800m highland plateau." }
                },
                Inclusions = new List<string> { "2-way SkyWay gondola & 1-Day SkyWorlds ticket" },
                Exclusions = new List<string> { "Virtual Queue Express" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Kevin Chua", AuthorLocation = "Johor Bahru, Malaysia", Rating = 4.8, Title = "Great family mountain escape", Comment = "Cool highland weather and awesome rides.", Date = "October 2026" }
                }
            },
            // ==========================================
            // TECHNOHEAVEN (mytravel) - 3 B2B Tours (USD)
            // ==========================================
            new Tour
            {
                Id = "th-tour-jacobite",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Jacobite Steam Train & Highlands Excursion",
                Subtitle = "Scenic Glenfinnan Viaduct steam railway journey with Loch Shiel & Ben Nevis foothills",
                City = "Edinburgh",
                Country = "United Kingdom",
                Duration = "12 Hours",
                Price = 115m,
                Currency = "USD",
                Category = "Rail Heritage",
                Rating = 4.9,
                ReviewsCount = 310,
                MeetingPoint = "Edinburgh Waverley Station / Princes Street",
                CancellationPolicy = "Free cancellation up to 48 hours prior to departure.",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=1200&q=80"
                },
                Highlights = new List<string> { "Cross the iconic Glenfinnan Viaduct aboard steam train", "Visit Glencoe valley and Loch Lomond", "Reserved First-Class coach seating with commentary" },
                Itinerary = new List<TourItineraryItem>
                {
                    new TourItineraryItem { TimeSlot = "07:30", Title = "Departure from Edinburgh", Description = "Board executive luxury coach toward Fort William via Glencoe." },
                    new TourItineraryItem { TimeSlot = "10:15 - 12:30", Title = "Jacobite Steam Train Journey", Description = "Steam rail crossing over the 21-arch Glenfinnan Viaduct to Mallaig." },
                    new TourItineraryItem { TimeSlot = "15:30 - 19:30", Title = "Highlands Return Drive", Description = "Photo stops in Lochaber and Rannoch Moor returning to Edinburgh." }
                },
                Inclusions = new List<string> { "Roundtrip Jacobite Steam Train ticket", "Luxury Highland coach transfers", "Licensed Scottish tour guide" },
                Exclusions = new List<string> { "Lunch & refreshments onboard" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Claire Henderson", AuthorLocation = "Manchester, UK", Rating = 5.0, Title = "Magical Highland scenery", Comment = "Glenfinnan Viaduct crossing exceeded all expectations.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "th-tour-desert",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Luxury Arabian Nights Desert Safari",
                Subtitle = "Private 4x4 Land Cruiser dune bashing, sunset camel caravan, and gourmet Majlis BBQ dinner",
                City = "Dubai",
                Country = "United Arab Emirates",
                Duration = "6 Hours",
                Price = 75m,
                Currency = "USD",
                Category = "Desert Adventure",
                Rating = 4.9,
                ReviewsCount = 540,
                MeetingPoint = "Hotel pickup across Dubai (Downtown, Marina, Palm)",
                CancellationPolicy = "Free cancellation up to 24 hours prior to tour.",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1451337516015-6b6e9a44a8a3?auto=format&fit=crop&w=1200&q=80"
                },
                Highlights = new List<string> { "Private 4x4 Red Dunes expedition", "Falconry photography at sunset", "Five-star live grill & traditional Tanoura performance" },
                Itinerary = new List<TourItineraryItem>
                {
                    new TourItineraryItem { TimeSlot = "15:00", Title = "VIP Hotel Pickup", Description = "Private air-conditioned 4x4 Land Cruiser collection." },
                    new TourItineraryItem { TimeSlot = "16:15 - 18:00", Title = "Lahbab Red Dunes & Sunset", Description = "Exhilarating dune drive and falcon crest photoshoot." },
                    new TourItineraryItem { TimeSlot = "18:30 - 21:00", Title = "Private Majlis Dinner & Shows", Description = "Chef-curated BBQ dinner with live Arabian entertainment." }
                },
                Inclusions = new List<string> { "Hotel pickup & drop-off", "VIP reserved Majlis seating", "Live grill dinner buffet & soft beverages" },
                Exclusions = new List<string> { "Quad bike add-ons" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Vikram Mehta", AuthorLocation = "Mumbai, India", Rating = 4.9, Title = "Premium desert experience", Comment = "Much more refined than crowded standard desert camps.", Date = "October 2026" }
                }
            },
            new Tour
            {
                Id = "th-tour-louvre",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Abu Dhabi Grand Mosque & Louvre Tour",
                Subtitle = "Guided full-day cultural discovery featuring Sheikh Zayed Mosque and Louvre Abu Dhabi",
                City = "Abu Dhabi",
                Country = "United Arab Emirates",
                Duration = "8 Hours",
                Price = 89m,
                Currency = "USD",
                Category = "Culture & Architecture",
                Rating = 4.8,
                ReviewsCount = 290,
                MeetingPoint = "Hotel pickup from Dubai or Abu Dhabi",
                CancellationPolicy = "Free cancellation up to 24 hours prior to tour.",
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80"
                },
                Highlights = new List<string> { "Skip-the-line entry to Louvre Abu Dhabi", "Guided tour of Sheikh Zayed Grand Mosque", "Corniche waterfront drive & Emirates Palace photo stop" },
                Itinerary = new List<TourItineraryItem>
                {
                    new TourItineraryItem { TimeSlot = "09:00", Title = "Departure", Description = "Executive vehicle pickup toward Abu Dhabi." },
                    new TourItineraryItem { TimeSlot = "10:30 - 13:00", Title = "Sheikh Zayed Grand Mosque", Description = "Architectural walkthrough of marble domes and chandeliers." },
                    new TourItineraryItem { TimeSlot = "14:00 - 16:30", Title = "Louvre Abu Dhabi", Description = "Explore the iconic Rain of Light dome and global art galleries." }
                },
                Inclusions = new List<string> { "Louvre Abu Dhabi timed admission ticket", "Air-conditioned transport & licensed guide", "Bottled chilled water" },
                Exclusions = new List<string> { "Lunch & personal purchases" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Hannah Becker", AuthorLocation = "Munich, Germany", Rating = 4.8, Title = "World-class art and architecture", Comment = "Both landmarks in one well-paced day.", Date = "September 2026" }
                }
            }
        };

        AddMissingEntities(db, tours, t => t.Id, existingIds);
    }

    private static void SeedPackages(AppDbContext db)
    {
        var existingIds = new HashSet<string>(db.HolidayPackages.AsNoTracking().Select(p => p.Id), StringComparer.OrdinalIgnoreCase);

        var packages = new List<HolidayPackage>
        {
            new HolidayPackage
            {
                Id = "pkg-dubai-grand-delight",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Dubai Grand Delight: Stays, Desert Safari & Burj Khalifa",
                Subtitle = "5 Days / 4 Nights luxury holiday with private transfers, 4-Star stay, and Pure Veg & Jain dining care",
                DurationDays = 5,
                DurationNights = 4,
                Price = 34999m,
                Currency = "INR",
                Badge = "Bestseller",
                Rating = 4.9,
                ReviewsCount = 310,
                Destinations = new List<string> { "Dubai", "Abu Dhabi" },
                HotelsIncluded = new List<string> { "Al Khoory Executive Hotel Dubai (4 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrival in Dubai & Marina Dhow Cruise", Description = "Private transfer from Dubai International Airport (DXB). Check-in and evening luxury glass boat dinner cruise.", Meals = "Dinner (Pure Veg / Jain Buffet)", Hotel = "Al Khoory Executive Hotel" },
                        new DayItinerary { Day = 2, Title = "Dubai Half-Day City Tour & Burj Khalifa At the Top", Description = "Visit Dubai Frame, Jumeirah Mosque, and ascending Burj Khalifa 124th floor during sunset with Dubai Fountain show.", Meals = "Breakfast", Hotel = "Al Khoory Executive Hotel" },
                        new DayItinerary { Day = 3, Title = "Red Dune Evening Desert Safari with BBQ Dinner", Description = "Morning leisure for gold souk shopping. 15:00 4x4 Land Cruiser pickup for thrilling dune bashing and cultural shows.", Meals = "Breakfast, Dinner (Jain BBQ Buffet)", Hotel = "Al Khoory Executive Hotel" },
                        new DayItinerary { Day = 4, Title = "Abu Dhabi Day Tour: Grand Mosque & BAPS Hindu Mandir", Description = "Full-day excursion visiting Sheikh Zayed Grand Mosque, Louvre Abu Dhabi photo stop, and new BAPS Hindu Mandir.", Meals = "Breakfast, Lunch (Pure Veg)", Hotel = "Al Khoory Executive Hotel" },
                        new DayItinerary { Day = 5, Title = "Souvenir Shopping & Airport Departure", Description = "Breakfast at hotel, free time at Meena Bazaar or Mall of the Emirates, private transfer to DXB airport.", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "4 Nights in 4-Star Al Khoory Executive Hotel", "Daily breakfast with Jain options", "Dubai Airport private return transfers in Toyota Previa", "Burj Khalifa 124/125th floor tickets", "4x4 Desert safari with BBQ dinner", "Abu Dhabi full day tour with guide", "All UAE VAT & Tourism Dirham fees" },
                Exclusions = new List<string> { "International airfare", "Personal shopping expenses" },
                DepartureDates = new List<string> { "Every Friday & Sunday throughout 2026" },
                Terms = new List<string> { "Free cancellation up to 7 days before departure", "Passports must have 6 months validity from date of travel" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sanjay Kothari", AuthorLocation = "Surat, India", Rating = 5, Title = "Flawless arrangements by GujjuTours team", Comment = "Pure vegetarian food was readily available everywhere, and our driver was always on time.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-kashmir-paradise",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam Family Holiday",
                Subtitle = "6 Days / 5 Nights luxury Dal Lake houseboat, Gondola cable car ride & saffron valley trail",
                DurationDays = 6,
                DurationNights = 5,
                Price = 26500m,
                Currency = "INR",
                Badge = "Nature Scenic",
                Rating = 4.9,
                ReviewsCount = 240,
                Destinations = new List<string> { "Srinagar", "Gulmarg", "Pahalgam" },
                HotelsIncluded = new List<string> { "WelcomHeritage Gurkha Houseboat Dal Lake (1 Night)", "The Vintage Gulmarg (2 Nights)", "Pine N Peak Pahalgam (2 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrival Srinagar & Shikara Ride on Dal Lake", Description = "Pick-up from Srinagar airport, check-in to heritage cedarwood houseboat. 1-hour sunset Shikara ride.", Meals = "Dinner (Pure Veg Kashmiri Dum Aloo)", Hotel = "Gurkha Houseboat Srinagar" },
                        new DayItinerary { Day = 2, Title = "Srinagar Mughal Gardens to Gulmarg Meadow of Flowers", Description = "Visit Shalimar and Nishat Bagh, drive to Gulmarg through apple orchards and pine slopes.", Meals = "Breakfast, Dinner", Hotel = "The Vintage Gulmarg" },
                        new DayItinerary { Day = 3, Title = "Gulmarg Gondola Ride Phase 1 & 2 (Apharwat Peak)", Description = "Ascend to 13,780 ft on world's second-highest cable car. Snow activities and photography.", Meals = "Breakfast, Dinner", Hotel = "The Vintage Gulmarg" },
                        new DayItinerary { Day = 4, Title = "Gulmarg to Pahalgam Valley of Shepherds", Description = "Scenic drive via Pampore saffron fields and Awantipora ruins to Lidder River valley.", Meals = "Breakfast, Dinner", Hotel = "Pine N Peak Pahalgam" },
                        new DayItinerary { Day = 5, Title = "Betaab Valley, Aru Valley & Baisaran 'Mini Switzerland'", Description = "Pony trek and local sightseeing through pine meadows with snow-capped mountain backdrop.", Meals = "Breakfast, Dinner", Hotel = "Pine N Peak Pahalgam" },
                        new DayItinerary { Day = 6, Title = "Pahalgam to Srinagar Airport Departure", Description = "Drive back to Srinagar airport with stop for authentic dry fruits and Kashmiri kahwa.", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "5 Nights luxury accommodation", "Daily breakfast and dinner (100% vegetarian / Jain friendly)", "Private Innova Crysta for all 6 days", "Gondola Phase 1 & 2 tickets included", "1-Hour Shikara ride on Dal Lake" },
                Exclusions = new List<string> { "Pony riding charges in Baisaran", "Chain vehicle charges in winter if required" },
                DepartureDates = new List<string> { "Every Monday & Saturday" },
                Terms = new List<string> { "Free cancellation up to 10 days before tour start", "Thermal clothing recommended from October to March" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Nilesh Gandhi", AuthorLocation = "Ahmedabad, India", Rating = 5, Title = "A dream holiday for my family", Comment = "Gulmarg snow was incredible, and food was customized to our Gujarati tastes.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-kerala-backwaters-serenity",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Kerala Backwaters & Hill Serenity: Munnar, Thekkady & Alleppey",
                Subtitle = "5 Days / 4 Nights tea plantation walks, wildlife sanctuary, and luxury houseboat stay with Jain meals",
                DurationDays = 5,
                DurationNights = 4,
                Price = 22999m,
                Currency = "INR",
                Badge = "Nature Escape",
                Rating = 4.9,
                ReviewsCount = 220,
                Destinations = new List<string> { "Munnar", "Thekkady", "Alleppey", "Kochi" },
                HotelsIncluded = new List<string> { "Fragrant Nature Munnar (2 Nights)", "Elephant Court Thekkady (1 Night)", "Lakes & Lagoons Houseboat Alleppey (1 Night)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Cochin to Munnar: Waterfalls & Tea Hills", Description = "Pick-up from Cochin Airport. Stop at Cheeyappara waterfalls and drive into rolling mist-covered tea slopes.", Meals = "Dinner", Hotel = "Fragrant Nature Munnar" },
                        new DayItinerary { Day = 2, Title = "Munnar Sightseeing: Eravikulam & Tea Museum", Description = "Spot endangered Nilgiri Tahr at Eravikulam National Park and explore KDHP tea factory history.", Meals = "Breakfast, Dinner", Hotel = "Fragrant Nature Munnar" },
                        new DayItinerary { Day = 3, Title = "Munnar to Thekkady Spice Plantations", Description = "Scenic drive through Western Ghats. Evening spice plantation tour and Kathakali cultural show.", Meals = "Breakfast, Dinner", Hotel = "Elephant Court Thekkady" },
                        new DayItinerary { Day = 4, Title = "Thekkady to Alleppey Houseboat Check-in", Description = "Boarding private luxury houseboat in Alleppey. Sailing along emerald backwaters and palm channels.", Meals = "Breakfast, Lunch, Dinner (Fresh Kerala Sadhya)", Hotel = "Lakes & Lagoons Houseboat" },
                        new DayItinerary { Day = 5, Title = "Alleppey to Cochin Airport Drop-off", Description = "Morning cruise and disembarkation after breakfast. Transfer to Cochin Airport with Kochi Fort stroll.", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "4 Nights stays including private 1-bedroom AC houseboat", "Daily breakfast & dinner + full board on houseboat", "Dedicated AC private sedan for all transfers & sightseeing", "All state road taxes, parking, and driver allowances" },
                Exclusions = new List<string> { "Spice plantation entry ticket (₹150)", "Ayurvedic spa treatments" },
                DepartureDates = new List<string> { "Daily departures throughout 2026" },
                Terms = new List<string> { "Free cancellation up to 7 days prior to arrival", "No hidden charges" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Bhavna Zaveri", AuthorLocation = "Rajkot, India", Rating = 5, Title = "Wonderful green Kerala experience", Comment = "Houseboat cook prepared very tasty Jain meals for our family.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-royal-rajasthan",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Royal Rajasthan Heritage: Jaipur, Jodhpur & Udaipur Palace Trail",
                Subtitle = "6 Days / 5 Nights royal palace suites, sunset camel ride, and authentic Rajasthani vegetarian hospitality",
                DurationDays = 6,
                DurationNights = 5,
                Price = 28500m,
                Currency = "INR",
                Badge = "Heritage Classic",
                Rating = 4.9,
                ReviewsCount = 195,
                Destinations = new List<string> { "Jaipur", "Jodhpur", "Udaipur" },
                HotelsIncluded = new List<string> { "ITC Rajputana Jaipur (2 Nights)", "Ajit Bhawan Palace Jodhpur (1 Night)", "The Oberoi Udaivilas (2 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrival Jaipur: The Pink City", Description = "Welcome to Jaipur. Check-in to palace hotel. Evening visit to Birla Temple and Chokhi Dhani vegetarian cultural village.", Meals = "Dinner (Rajasthani Thali)", Hotel = "ITC Rajputana Jaipur" },
                        new DayItinerary { Day = 2, Title = "Amer Fort & Jaipur Royal Palaces", Description = "Morning jeep ride to Amer Fort, photo stop at Hawa Mahal, and guided tour of City Palace & Jantar Mantar.", Meals = "Breakfast", Hotel = "ITC Rajputana Jaipur" },
                        new DayItinerary { Day = 3, Title = "Jaipur to Jodhpur via Pushkar Brahma Temple", Description = "Drive to the Blue City with stop at holy Pushkar Lake and only Brahma Temple in India. Sunset view of Mehrangarh.", Meals = "Breakfast, Dinner", Hotel = "Ajit Bhawan Jodhpur" },
                        new DayItinerary { Day = 4, Title = "Mehrangarh Fort to Udaipur City of Lakes", Description = "Explore Mehrangarh Fort and Jaswant Thada, drive to Udaipur via intricate marble Ranakpur Jain Temple.", Meals = "Breakfast, Dinner", Hotel = "The Oberoi Udaivilas" },
                        new DayItinerary { Day = 5, Title = "Udaipur City Palace & Lake Pichola Boat Cruise", Description = "Visit City Palace museum, Saheliyon Ki Bari, and sunset royal boat ride on Lake Pichola.", Meals = "Breakfast", Hotel = "The Oberoi Udaivilas" },
                        new DayItinerary { Day = 6, Title = "Udaipur Airport Departure", Description = "Breakfast at hotel and private transfer to Maharana Pratap Airport (UDR).", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "5 Nights heritage palace hotel stays", "Daily breakfast and 3 royal dinners", "Private chauffeur-driven Innova Crysta throughout", "Lake Pichola boat cruise tickets", "Certified English/Hindi monument guides" },
                Exclusions = new List<string> { "Monument camera fees", "Personal shopping" },
                DepartureDates = new List<string> { "Every Thursday and Saturday" },
                Terms = new List<string> { "Free cancellation up to 10 days before travel", "Full refund guaranteed" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Vikram Sanghavi", AuthorLocation = "Mumbai, India", Rating = 5, Title = "Outstanding palaces and seamless service", Comment = "Ranakpur Jain temple stop was breathtaking.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-singapore-malaysia-twin",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Singapore & Kuala Lumpur Family Explorer",
                Subtitle = "6 Days / 5 Nights Universal Studios, Gardens by the Bay, Genting Cable Car, and Indian vegetarian dining",
                DurationDays = 6,
                DurationNights = 5,
                Price = 52999m,
                Currency = "INR",
                Badge = "Family Favorite",
                Rating = 4.8,
                ReviewsCount = 275,
                Destinations = new List<string> { "Singapore", "Kuala Lumpur", "Genting Highlands" },
                HotelsIncluded = new List<string> { "Orchard Hotel Singapore (3 Nights)", "EQ Kuala Lumpur (2 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrival Singapore & Night Safari", Description = "Arrival at Changi Airport. Evening tram ride and Creatures of the Night show at Night Safari.", Meals = "Dinner (Indian Veg)", Hotel = "Orchard Hotel Singapore" },
                        new DayItinerary { Day = 2, Title = "Universal Studios Sentosa Island", Description = "Full day thrilling rides at Universal Studios including Transformers 3D and Battlestar Galactica.", Meals = "Breakfast", Hotel = "Orchard Hotel Singapore" },
                        new DayItinerary { Day = 3, Title = "Gardens by the Bay & Marina Bay Sands SkyPark", Description = "Visit Flower Dome, Cloud Forest waterfall, and 57th floor Marina Bay observation deck.", Meals = "Breakfast", Hotel = "Orchard Hotel Singapore" },
                        new DayItinerary { Day = 4, Title = "Singapore to Kuala Lumpur & Petronas Towers", Description = "Luxury executive coach transfer to Kuala Lumpur. Evening photo stop at illuminated Petronas Twin Towers.", Meals = "Breakfast, Dinner", Hotel = "EQ Kuala Lumpur" },
                        new DayItinerary { Day = 5, Title = "Batu Caves & Genting Highlands Cable Car", Description = "Climb Lord Murugan steps at Batu Caves and ride Awana SkyWay glass-floor gondola into Genting.", Meals = "Breakfast", Hotel = "EQ Kuala Lumpur" },
                        new DayItinerary { Day = 6, Title = "KLIA Airport Departure", Description = "Breakfast at hotel and private transfer to Kuala Lumpur International Airport.", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "3 Nights 4-Star Singapore + 2 Nights 5-Star KL", "Daily breakfast + 2 Indian dinners", "Universal Studios 1-Day Pass", "Night Safari admission & tram", "Gardens by the Bay conservatories tickets", "Inter-city executive coach transfer" },
                Exclusions = new List<string> { "Malaysia tourism tax (MYR 10/night)", "Air tickets" },
                DepartureDates = new List<string> { "Every Wednesday & Sunday" },
                Terms = new List<string> { "Valid passport with 6 months validity", "Singapore & Malaysia tourist eVisas arranged by GujjuTours" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Alok Shah", AuthorLocation = "Vadodara, India", Rating = 4.9, Title = "Children loved Universal and Genting", Comment = "Pure veg Indian restaurants were arranged near our hotels.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-bali-tropical-jain",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Bali Tropical Delight with Guaranteed Pure Veg & Jain Dining",
                Subtitle = "5 Days / 4 Nights Ubud private pool villa, Kintamani volcano, Tanah Lot sunset, and daily Jain meals",
                DurationDays = 5,
                DurationNights = 4,
                Price = 39999m,
                Currency = "INR",
                Badge = "Jain Friendly",
                Rating = 4.9,
                ReviewsCount = 310,
                Destinations = new List<string> { "Ubud", "Seminyak", "Kintamani" },
                HotelsIncluded = new List<string> { "The Kayon Jungle Resort Ubud (2 Nights)", "W Bali Seminyak (2 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrival Bali & Ubud Private Villa Check-in", Description = "Warm Balinese flower garland welcome at DPS airport. Private transfer to luxury pool villa in Ubud valley.", Meals = "Dinner (Indian Veg / Jain)", Hotel = "The Kayon Jungle Resort" },
                        new DayItinerary { Day = 2, Title = "Kintamani Volcano, Coffee Plantation & Rice Terrace", Description = "Scenic view of Mount Batur active volcano and Tegalalang rice terraces with Bali swing experience.", Meals = "Breakfast, Lunch (Jain Thali), Dinner", Hotel = "The Kayon Jungle Resort" },
                        new DayItinerary { Day = 3, Title = "Ubud Monkey Forest to Seminyak Beach Resort", Description = "Visit sacred monkey sanctuary and transfer to vibrant Seminyak beachside luxury resort.", Meals = "Breakfast, Dinner", Hotel = "W Bali Seminyak" },
                        new DayItinerary { Day = 4, Title = "Water sports & Tanah Lot Sunset Ocean Temple", Description = "Banana boat and jet ski at Tanjung Benoa followed by sunset at dramatic Tanah Lot sea temple.", Meals = "Breakfast, Dinner", Hotel = "W Bali Seminyak" },
                        new DayItinerary { Day = 5, Title = "Souvenir Shopping & Airport Departure", Description = "Krisna Oleh Oleh handicraft shopping and private transfer to Denpasar Airport.", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "4 Nights in luxury 5-star pool villas & resorts", "Daily breakfast + 4 Indian vegetarian/Jain dinners", "Private air-conditioned vehicle with English-speaking Balinese chauffeur", "All temple entry tickets & sarong rentals", "Complimentary 1-hour Balinese massage for couple" },
                Exclusions = new List<string> { "Personal shopping", "Flight tickets" },
                DepartureDates = new List<string> { "Daily departures throughout the year" },
                Terms = new List<string> { "Free cancellation up to 14 days before arrival" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Mehul Parekh", AuthorLocation = "Surat, India", Rating = 5, Title = "First trip to Bali and was worried about food", Comment = "GujjuTours arranged warm Jain meals at every stop. Unbelievable service!", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-bali-island-explorer",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Bali & Nusa Penida: Island Explorer & Cliffside Villas",
                Subtitle = "6 Days / 5 Nights boutique jungle hideaway in Ubud & cliffside luxury villa in Uluwatu",
                DurationDays = 6,
                DurationNights = 5,
                Price = 580m,
                Currency = "USD",
                Badge = "Curated Boutique",
                Rating = 4.9,
                ReviewsCount = 280,
                Destinations = new List<string> { "Ubud", "Nusa Penida", "Uluwatu" },
                HotelsIncluded = new List<string> { "AYANA Resort & Spa Bali (3 Nights)", "Capella Ubud Rainforest Villa (2 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrival DPS & Ubud Rainforest Sanctuary", Description = "Private airport VIP transfer to Capella Ubud jungle retreat with private saltwater plunge pool.", Meals = "Welcome Drinks & Canapes", Hotel = "Capella Ubud" },
                        new DayItinerary { Day = 2, Title = "Sunrise Yoga, Organic Farm Lunch & Waterfalls", Description = "Morning yoga overlooking Wos River, organic garden farm tour, and private swim at Tibumana waterfall.", Meals = "Breakfast, Farm Lunch", Hotel = "Capella Ubud" },
                        new DayItinerary { Day = 3, Title = "Nusa Penida Island Private Speedboat Charter", Description = "Cruise across to Nusa Penida. Visit Kelingking Beach, Angel's Billabong, and manta ray snorkeling.", Meals = "Breakfast, Beach Picnic", Hotel = "AYANA Resort Bali" },
                        new DayItinerary { Day = 4, Title = "Uluwatu Clifftop Temple & Kecak Sunset Fire Dance", Description = "Explore 70-meter limestone clifftop temple and watch hypnotic Kecak dance as sun dips into Indian Ocean.", Meals = "Breakfast", Hotel = "AYANA Resort Bali" },
                        new DayItinerary { Day = 5, Title = "Rock Bar Sunset Experience & Thalasso Spa", Description = "Complimentary access to Aquatonic seawater therapy pool and reserved cliffside sunset table at Rock Bar.", Meals = "Breakfast, Seafood Dinner", Hotel = "AYANA Resort Bali" },
                        new DayItinerary { Day = 6, Title = "Depart Bali", Description = "Late checkout assistance and luxury private transfer to Denpasar Ngurah Rai Airport.", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "5 Nights in luxury 5-star handpicked boutique properties", "Daily artisan breakfasts", "Private luxury vehicle & English-speaking destination specialist", "Private Nusa Penida speedboat tour with snorkel gear", "Rock Bar VIP entrance and drink vouchers" },
                Exclusions = new List<string> { "International flights", "Personal expenditures" },
                DepartureDates = new List<string> { "Flexible departure any day" },
                Terms = new List<string> { "100% refund up to 14 days before departure" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Jessica Miller", AuthorLocation = "San Francisco, USA", Rating = 5, Title = "Absolute peak luxury experience", Comment = "Capella Ubud was enchanting and the private boat to Nusa Penida was first class.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-japan-golden-route",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Tokyo & Kyoto: Imperial Heritage & Bullet Train Odyssey",
                Subtitle = "7 Days / 6 Nights luxury boutique ryokan stays, Shinkansen bullet train & tea ceremony",
                DurationDays = 7,
                DurationNights = 6,
                Price = 1150m,
                Currency = "USD",
                Badge = "Signature Journey",
                Rating = 4.9,
                ReviewsCount = 340,
                Destinations = new List<string> { "Tokyo", "Mount Fuji", "Kyoto" },
                HotelsIncluded = new List<string> { "Aman Tokyo (3 Nights)", "Hoshinoya Kyoto Riverside Ryokan (3 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrive Tokyo & Aman Welcome", Description = "Private transfer from Haneda/Narita airport. Check-in to Aman Tokyo overlooking Imperial Palace gardens.", Meals = "Welcome Tea", Hotel = "Aman Tokyo" },
                        new DayItinerary { Day = 2, Title = "Tokyo Old & New: Asakusa & Shibuya Sky", Description = "Guided morning stroll at Senso-ji Temple and Nakamise, followed by sunset views at Shibuya Sky rooftop.", Meals = "Breakfast", Hotel = "Aman Tokyo" },
                        new DayItinerary { Day = 3, Title = "Mount Fuji Private Day Excursion", Description = "Private luxury chauffeur drive to Lake Kawaguchi and Chureito Pagoda for iconic Fuji photography.", Meals = "Breakfast, Kaiseki Lunch", Hotel = "Aman Tokyo" },
                        new DayItinerary { Day = 4, Title = "Shinkansen Bullet Train to Kyoto & Ryokan Arrival", Description = "Ride Nozomi Shinkansen in Green Car (1st Class) reaching Kyoto in 2 hours. Traditional boat transfer to Hoshinoya.", Meals = "Breakfast, Multi-Course Kaiseki Dinner", Hotel = "Hoshinoya Kyoto" },
                        new DayItinerary { Day = 5, Title = "Arashiyama Bamboo Grove & Golden Pavilion (Kinkaku-ji)", Description = "Private early morning access to bamboo paths before crowds, Tenryu-ji zen temple, and Kinkaku-ji.", Meals = "Breakfast, Dinner", Hotel = "Hoshinoya Kyoto" },
                        new DayItinerary { Day = 6, Title = "Fushimi Inari Torii Gates & Authentic Tea Ceremony", Description = "Hike through thousands of vermilion shrine gates followed by private matcha ceremony in 300-year-old teahouse.", Meals = "Breakfast, Dinner", Hotel = "Hoshinoya Kyoto" },
                        new DayItinerary { Day = 7, Title = "Depart Osaka / Tokyo", Description = "Private transfer to Osaka Kansai Airport (KIX) or return Shinkansen to Tokyo.", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "6 Nights luxury 5-star accommodation", "Daily breakfast + 3 Michelin-grade Kaiseki dinners", "First Class Shinkansen Green Car tickets", "Licensed English-speaking private cultural guides in Tokyo and Kyoto", "Luggage forward service between Tokyo and Kyoto" },
                Exclusions = new List<string> { "International flights", "Personal purchases" },
                DepartureDates = new List<string> { "Departures weekly on Tuesdays and Fridays" },
                Terms = new List<string> { "Free cancellation up to 21 days before departure" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Alexander Wright", AuthorLocation = "New York, USA", Rating = 5, Title = "Flawless execution throughout Japan", Comment = "Luggage forwarding was magical and Hoshinoya Kyoto was heaven on earth.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-thailand-twin-cities",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Bangkok & Phuket Tropical Highlights",
                Subtitle = "6 Days / 5 Nights boutique stays, private longtail canal tour, and Phi Phi luxury catamaran cruise",
                DurationDays = 6,
                DurationNights = 5,
                Price = 620m,
                Currency = "USD",
                Badge = "Bestseller",
                Rating = 4.8,
                ReviewsCount = 230,
                Destinations = new List<string> { "Bangkok", "Phuket" },
                HotelsIncluded = new List<string> { "The Standard, Bangkok Mahanakhon (2 Nights)", "COMO Point Yamu Phuket (3 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrival Bangkok & Chao Phraya Sunset Cruise", Description = "Private VIP transfer from BKK airport. Evening Chao Phraya luxury sunset cruise.", Meals = "Dinner", Hotel = "The Standard Bangkok" },
                        new DayItinerary { Day = 2, Title = "Grand Palace & Thonburi Canal Longtail Boat", Description = "Private morning tour of Emerald Buddha Temple and private wooden longtail boat through historic canals.", Meals = "Breakfast", Hotel = "The Standard Bangkok" },
                        new DayItinerary { Day = 3, Title = "Fly to Phuket & Clifftop Resort Check-in", Description = "Domestic flight to Phuket. Private transfer to COMO Point Yamu overlooking Phang Nga Bay.", Meals = "Breakfast", Hotel = "COMO Point Yamu Phuket" },
                        new DayItinerary { Day = 4, Title = "Phi Phi Islands & Maya Bay Speed Catamaran", Description = "Full day island excursion with reef snorkeling, Pileh Lagoon swimming, and beach buffet.", Meals = "Breakfast, Lunch", Hotel = "COMO Point Yamu Phuket" },
                        new DayItinerary { Day = 5, Title = "Phuket Old Town Culture & Spa Relaxation", Description = "Sino-Portuguese heritage shophouse walk, street food tasting, and signature 90-min Thai spa treatment.", Meals = "Breakfast", Hotel = "COMO Point Yamu Phuket" },
                        new DayItinerary { Day = 6, Title = "Depart Phuket", Description = "Private transfer to Phuket International Airport (HKT).", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "5 Nights 5-Star luxury accommodations", "Daily buffet breakfast", "Private airport transfers in both cities", "Domestic flight Bangkok to Phuket included", "Full-day Phi Phi Islands catamaran charter with lunch" },
                Exclusions = new List<string> { "International flights", "Alcoholic beverages" },
                DepartureDates = new List<string> { "Daily departures throughout 2026" },
                Terms = new List<string> { "Free cancellation up to 14 days before departure" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Claire Dupont", AuthorLocation = "Brussels, Belgium", Rating = 4.9, Title = "Best of city and tropical beach", Comment = "The Standard hotel design was incredible and COMO Phuket view was unforgettable.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-singapore-sentosa-luxury",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Singapore & Sentosa Island Luxury Discovery",
                Subtitle = "4 Days / 3 Nights Marina Bay Sands suite, private yacht charter to Southern Islands, and Michelin dining",
                DurationDays = 4,
                DurationNights = 3,
                Price = 690m,
                Currency = "USD",
                Badge = "Luxury Curated",
                Rating = 4.9,
                ReviewsCount = 175,
                Destinations = new List<string> { "Singapore", "Sentosa Island" },
                HotelsIncluded = new List<string> { "Marina Bay Sands (3 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrival Singapore & Infinity Pool Sunset", Description = "Changi Airport VIP lounge meet & greet with Mercedes transfer. Check-in to Sands Premier Suite and 57th floor pool swim.", Meals = "Welcome Cocktail", Hotel = "Marina Bay Sands" },
                        new DayItinerary { Day = 2, Title = "Gardens by the Bay & Private Sunset Yacht Charter", Description = "Morning Cloud Forest tour. 16:30 private 40ft catamaran cruise around Lazarus and St John islands with champagne.", Meals = "Breakfast, Sunset Canapes", Hotel = "Marina Bay Sands" },
                        new DayItinerary { Day = 3, Title = "Sentosa S.E.A. Aquarium & Michelin Dining at Candlenut", Description = "Explore Sentosa marine habitats followed by an extraordinary dinner at 1-Michelin-star Candlenut.", Meals = "Breakfast, Dinner (Michelin)", Hotel = "Marina Bay Sands" },
                        new DayItinerary { Day = 4, Title = "Jewel Changi & Departure", Description = "Private transfer to Changi Jewel with Vortex indoor waterfall fast-track access.", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "3 Nights in Marina Bay Sands Premier Suite", "Daily champagne breakfast at Spago", "Private 4-hour yacht charter with crew and refreshments", "Airport Mercedes S-Class round-trip transfers", "All attraction admissions" },
                Exclusions = new List<string> { "Personal shopping", "Gratuities" },
                DepartureDates = new List<string> { "Daily departures year round" },
                Terms = new List<string> { "Free cancellation up to 7 days before departure" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Thomas Becker", AuthorLocation = "Frankfurt, Germany", Rating = 5, Title = "Spectacular stay in Singapore", Comment = "Infinity pool is iconic and the private yacht cruise was top tier.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-vietnam-wonders",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Vietnam Wonders: Hanoi, Ha Long Bay & Da Nang",
                Subtitle = "7 Days / 6 Nights overnight luxury junk cruise, Ba Na Hills Golden Bridge, and Hoi An lantern tour",
                DurationDays = 7,
                DurationNights = 6,
                Price = 780m,
                Currency = "USD",
                Badge = "Top Choice",
                Rating = 4.9,
                ReviewsCount = 260,
                Destinations = new List<string> { "Hanoi", "Ha Long Bay", "Da Nang", "Hoi An" },
                HotelsIncluded = new List<string> { "Sofitel Legend Metropole Hanoi (2 Nights)", "Paradise Grand Cruise Ha Long Bay (1 Night)", "InterContinental Danang Sun Peninsula (3 Nights)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrival Hanoi: French Quarter Walk", Description = "Private transfer from Noi Bai airport to colonial icon Sofitel Metropole. Evening street food walk with local foodie guide.", Meals = "Street Food Dinner", Hotel = "Sofitel Metropole Hanoi" },
                        new DayItinerary { Day = 2, Title = "Ha Long Bay Luxury Cruise Embarkation", Description = "Limousine transfer to Ha Long Bay. Board 5-star cruiser, kayak through limestone caves and watch sunset over emerald sea.", Meals = "Breakfast, Lunch, Seafood Banquet Dinner", Hotel = "Paradise Grand Cruise" },
                        new DayItinerary { Day = 3, Title = "Sunrise Tai Chi & Fly to Da Nang", Description = "Morning Tai Chi on sundeck, visit Dark & Bright cave, disembark and fly to Da Nang. Check in to InterContinental resort.", Meals = "Brunch", Hotel = "InterContinental Danang" },
                        new DayItinerary { Day = 4, Title = "Ba Na Hills & Golden Giant Hands Bridge", Description = "Ride cable car above misty peaks to walk the Golden Bridge. Explore French castle village.", Meals = "Breakfast, Buffet Lunch", Hotel = "InterContinental Danang" },
                        new DayItinerary { Day = 5, Title = "Hoi An Ancient Lantern Town & Cooking Class", Description = "Afternoon basket boat ride in coconut forest and evening walking tour of lantern-lit UNESCO old town.", Meals = "Breakfast, Cooking Class Dinner", Hotel = "InterContinental Danang" },
                        new DayItinerary { Day = 6, Title = "Day at Leisure on Private Beach", Description = "Full day relaxation at Monkey Bay private beach or Mi Sol spa.", Meals = "Breakfast", Hotel = "InterContinental Danang" },
                        new DayItinerary { Day = 7, Title = "Depart Da Nang", Description = "Private transfer to Da Nang International Airport (DAD).", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "6 Nights luxury accommodations including 5-star Ha Long cruise", "Daily breakfast + 5 gourmet meals", "Domestic flight Hanoi to Da Nang included", "All private guided tours and entry fees", "Limousine transfers throughout" },
                Exclusions = new List<string> { "International airfare", "Visa fees ($25 USD)" },
                DepartureDates = new List<string> { "Every Monday and Thursday" },
                Terms = new List<string> { "Free cancellation up to 14 days prior to travel" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Rachel Green", AuthorLocation = "Toronto, Canada", Rating = 5, Title = "Ha Long Bay cruise was out of this world", Comment = "InterContinental in Da Nang is one of the best hotels on earth.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "pkg-maldives-overwater-retreat",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Maldives Romantic Overwater Villa Escape",
                Subtitle = "5 Days / 4 Nights all-inclusive luxury lagoon villa with seaplane transfers and private sandbank dining",
                DurationDays = 5,
                DurationNights = 4,
                Price = 1280m,
                Currency = "USD",
                Badge = "Honeymoon Special",
                Rating = 5,
                ReviewsCount = 190,
                Destinations = new List<string> { "Maldives", "South Ari Atoll" },
                HotelsIncluded = new List<string> { "Sun Siyam Iru Fushi (4 Nights Overwater Villa)" },
                Images = new List<string> { "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                DayWiseItinerary = new List<DayItinerary>
                {
                        new DayItinerary { Day = 1, Title = "Arrive Male & Scenic 45-Min Seaplane Flight", Description = "Meet representative at Velana International Airport (MLE). Soar over coral atolls on seaplane to Sun Siyam resort.", Meals = "All-Inclusive Dinner", Hotel = "Sun Siyam Iru Fushi" },
                        new DayItinerary { Day = 2, Title = "House Reef Snorkeling & Floating Breakfast", Description = "Private floating breakfast in your overwater plunge pool. Afternoon snorkeling with reef sharks and rays.", Meals = "Breakfast, Lunch, Dinner", Hotel = "Sun Siyam Iru Fushi" },
                        new DayItinerary { Day = 3, Title = "Sunset Dolphin Cruise & Champagne", Description = "Sail on traditional Dhoni boat accompanied by leaping spinner dolphins during tropical golden hour.", Meals = "Breakfast, Lunch, Dinner", Hotel = "Sun Siyam Iru Fushi" },
                        new DayItinerary { Day = 4, Title = "Private Sandbank Lunch & Couples Spa Treatment", Description = "Castaway boat trip to private deserted white sandbank for private lunch and 60-min beachfront massage.", Meals = "Breakfast, Sandbank Lunch, Dinner", Hotel = "Sun Siyam Iru Fushi" },
                        new DayItinerary { Day = 5, Title = "Seaplane Return to Male & Departure", Description = "Breakfast overlooking lagoon and return seaplane flight to Male for homeward flight.", Meals = "Breakfast", Hotel = "Checkout" }
                },
                Inclusions = new List<string> { "4 Nights in Water Villa with private direct lagoon ladder", "All-Inclusive meal plan (breakfast, lunch, dinner, premium drinks)", "Return seaplane transfers ($520 value per couple included)", "Sunset dolphin cruise and sandbank trip", "Snorkeling equipment rental throughout stay" },
                Exclusions = new List<string> { "Motorized water sports (jet ski)", "Maldives Green Tax ($6/night)" },
                DepartureDates = new List<string> { "Daily departures year round" },
                Terms = new List<string> { "Free cancellation up to 14 days before check-in" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Daniel & Laura Cooper", AuthorLocation = "Chicago, USA", Rating = 5, Title = "Absolute paradise for our honeymoon", Comment = "The water was glowing turquoise and staff attended to every detail.", Date = "October 2026" }
                }
            },
            // ==========================================
            // TECHNOHEAVEN (mytravel) - 4 B2B Packages (USD)
            // ==========================================
            new HolidayPackage
            {
                Id = "th-pkg-vietnam",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Amazing Vietnam 6 Nights Explorer",
                Subtitle = "7 Days / 6 Nights private B2B tour through Hanoi, Ha Long Bay Overnight Cruise & Da Nang",
                DurationDays = 7,
                DurationNights = 6,
                Price = 799m,
                Currency = "USD",
                Badge = "Top B2B Seller",
                Rating = 4.9,
                ReviewsCount = 185,
                Destinations = new List<string> { "Hanoi", "Ha Long Bay", "Da Nang" },
                HotelsIncluded = new List<string> { "5-Star Boutique Hotels & Luxury Ha Long Cruise" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80"
                },
                DayWiseItinerary = new List<DayItinerary>
                {
                    new DayItinerary { Day = 1, Title = "Arrive Hanoi & Old Quarter Tour", Description = "Private VIP pickup and evening cyclo discovery.", Meals = "Welcome Dinner", Hotel = "Melia Hanoi" },
                    new DayItinerary { Day = 2, Title = "Ha Long Bay Luxury Junk Cruise", Description = "Sail amidst limestone karsts and visit Sung Sot Cave.", Meals = "Breakfast, Lunch, Dinner", Hotel = "Ambassador Cruise" },
                    new DayItinerary { Day = 5, Title = "Da Nang & Ba Na Hills Golden Bridge", Description = "Fly to Da Nang and ride the cable car to the Golden Bridge.", Meals = "Breakfast, Lunch", Hotel = "Pullman Danang Beach Resort" }
                },
                Inclusions = new List<string> { "6 Nights accommodation with daily breakfast", "Overnight Ha Long Bay cruise", "Private English-speaking guide & airport transfers" },
                Exclusions = new List<string> { "International airfare" },
                DepartureDates = new List<string> { "Daily guaranteed departures" },
                Terms = new List<string> { "Free cancellation up to 14 days prior" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Oliver Reed", AuthorLocation = "London, UK", Rating = 5.0, Title = "Seamless B2B holiday", Comment = "Every hotel and internal transfer ran on schedule.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "th-pkg-france",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Luxury France & French Riviera Escape",
                Subtitle = "6 Days / 5 Nights Paris private Seine cruise, Louvre skip-the-line & Nice Mediterranean Riviera",
                DurationDays = 6,
                DurationNights = 5,
                Price = 1249m,
                Currency = "USD",
                Badge = "European Luxury",
                Rating = 4.9,
                ReviewsCount = 142,
                Destinations = new List<string> { "Paris", "Nice", "Monaco" },
                HotelsIncluded = new List<string> { "5-Star Parisian & Cote d'Azur Properties" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80"
                },
                DayWiseItinerary = new List<DayItinerary>
                {
                    new DayItinerary { Day = 1, Title = "Paris Arrival & Champs-Elysees", Description = "Executive Mercedes arrival and Eiffel Tower illuminated dinner cruise.", Meals = "Dinner", Hotel = "Hotel du Collectionneur Paris" },
                    new DayItinerary { Day = 3, Title = "TGV High-Speed to Nice & Cannes", Description = "Scenic Mediterranean coastline promenade and Old Nice exploration.", Meals = "Breakfast", Hotel = "Hyatt Regency Nice" }
                },
                Inclusions = new List<string> { "5 Nights luxury accommodation", "First-Class TGV rail Paris to Nice", "Louvre & Eiffel Summit timed tickets" },
                Exclusions = new List<string> { "Schengen visa fee" },
                DepartureDates = new List<string> { "Every Wednesday & Saturday" },
                Terms = new List<string> { "Free cancellation up to 14 days prior" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Amelie Laurent", AuthorLocation = "Geneva, Switzerland", Rating = 4.9, Title = "Effortless Paris & Riviera", Comment = "First-class TGV and private transfers saved hours.", Date = "September 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "th-pkg-india",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Royal Rajasthan & Golden Triangle",
                Subtitle = "5 Days / 4 Nights Delhi heritage, Taj Mahal sunrise & Jaipur Amber Fort Palace experience",
                DurationDays = 5,
                DurationNights = 4,
                Price = 699m,
                Currency = "USD",
                Badge = "Heritage Circuit",
                Rating = 4.8,
                ReviewsCount = 210,
                Destinations = new List<string> { "New Delhi", "Agra", "Jaipur" },
                HotelsIncluded = new List<string> { "5-Star Taj & Oberoi Trident Heritage Stays" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80"
                },
                DayWiseItinerary = new List<DayItinerary>
                {
                    new DayItinerary { Day = 1, Title = "Delhi Imperial Architecture", Description = "Explore Humayun's Tomb, India Gate, and Old Delhi rickshaw ride.", Meals = "Breakfast, Dinner", Hotel = "Taj Palace New Delhi" },
                    new DayItinerary { Day = 2, Title = "Agra Taj Mahal Sunrise", Description = "Private guided Taj Mahal sunrise and Agra Fort tour.", Meals = "Breakfast", Hotel = "ITC Mughal Agra" },
                    new DayItinerary { Day = 4, Title = "Jaipur Pink City Palaces", Description = "Amber Fort jeep ascent, Hawa Mahal, and Royal City Palace.", Meals = "Breakfast, Gala Dinner", Hotel = "Rambagh Heritage Wing" }
                },
                Inclusions = new List<string> { "Private air-conditioned SUV & chauffeur", "Monument entry fees & expert local guides", "Daily gourmet breakfast" },
                Exclusions = new List<string> { "Tips & personal items" },
                DepartureDates = new List<string> { "Daily departures" },
                Terms = new List<string> { "Free cancellation up to 7 days prior" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Robert King", AuthorLocation = "Boston, USA", Rating = 4.9, Title = "Unforgettable Taj sunrise", Comment = "Our guide arrived early and secured clear photo vantage points.", Date = "October 2026" }
                }
            },
            new HolidayPackage
            {
                Id = "th-pkg-uk",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Scottish Highlands & Edinburgh Heritage",
                Subtitle = "6 Days / 5 Nights Edinburgh Royal Mile, Loch Ness cruise, Glencoe & Isle of Skye expedition",
                DurationDays = 6,
                DurationNights = 5,
                Price = 1099m,
                Currency = "USD",
                Badge = "Signature Britain",
                Rating = 4.9,
                ReviewsCount = 175,
                Destinations = new List<string> { "Edinburgh", "Inverness", "Isle of Skye" },
                HotelsIncluded = new List<string> { "Luxury Highland Lodges & Princes Street Hotels" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80"
                },
                DayWiseItinerary = new List<DayItinerary>
                {
                    new DayItinerary { Day = 1, Title = "Edinburgh Castle & Royal Mile", Description = "Priority entrance to Edinburgh Castle and evening whisky pairing.", Meals = "Dinner", Hotel = "The Balmoral Edinburgh" },
                    new DayItinerary { Day = 3, Title = "Glenfinnan Viaduct & Skye", Description = "Drive through Glencoe Valley across to Portree harbor.", Meals = "Breakfast, Dinner", Hotel = "Cuillin Hills Hotel" }
                },
                Inclusions = new List<string> { "5 Nights boutique luxury accommodation", "Full Scottish breakfast daily", "Jacobite steam rail & Loch Ness boat charter" },
                Exclusions = new List<string> { "International flights" },
                DepartureDates = new List<string> { "Every Monday & Friday" },
                Terms = new List<string> { "Free cancellation up to 14 days prior" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Fiona Campbell", AuthorLocation = "Toronto, Canada", Rating = 5.0, Title = "Pure Highland magic", Comment = "Dramatic landscapes and curated boutique hotels every night.", Date = "October 2026" }
                }
            }
        };

        AddMissingEntities(db, packages, p => p.Id, existingIds);
    }

private static void SeedVehicles(AppDbContext db)
    {
        var vehicles = new List<TransferVehicleMaster>
        {
            new TransferVehicleMaster
            {
                Id = "veh-sedan",
                Name = "Sedan (Dzire / Etios)",
                Category = "Sedan",
                Seats = 4,
                Luggage = 3,
                Ac = true,
                Image = "/images/vehicles/sedan/exterior-sedan-dzire.jpg",
                Gallery = new List<string>
                {
                    "/images/vehicles/sedan/interior-cabin.jpg",
                    "/images/vehicles/sedan/luggage-boot.jpg",
                    "/images/vehicles/sedan/rear-profile.jpg"
                },
                Features = new List<string> { "Chauffeur Driven", "Air Conditioning", "Bottled Water", "Luggage Carrier" },
                BaseRatePerKm = 14.0m,
                MinimumFare = 1400.0m
            },
            new TransferVehicleMaster
            {
                Id = "veh-ertiga",
                Name = "Maruti Ertiga",
                Category = "Ertiga",
                Seats = 6,
                Luggage = 3,
                Ac = true,
                Image = "/images/vehicles/ertiga/exterior-mpv-ertiga.jpg",
                Gallery = new List<string>
                {
                    "/images/vehicles/ertiga/interior-passenger-seating.jpg",
                    "/images/vehicles/ertiga/luggage-carrier.jpg",
                    "/images/vehicles/ertiga/dashboard-cabin.jpg"
                },
                Features = new List<string> { "Spacious Seating", "Rear AC Vents", "Budget Friendly", "Family MPV" },
                BaseRatePerKm = 16.0m,
                MinimumFare = 1900.0m
            },
            new TransferVehicleMaster
            {
                Id = "veh-innova-crysta",
                Name = "SUV (Innova Crysta)",
                Category = "SUV",
                Seats = 6,
                Luggage = 4,
                Ac = true,
                Image = "/images/vehicles/innova-crysta/exterior-suv-innova.jpg",
                Gallery = new List<string>
                {
                    "/images/vehicles/innova-crysta/interior-captain-seats.jpg",
                    "/images/vehicles/innova-crysta/luggage-space.jpg",
                    "/images/vehicles/innova-crysta/side-profile.jpg"
                },
                Features = new List<string> { "Captain Seats", "Dual AC", "Premium Comfort", "Highway Cruiser" },
                BaseRatePerKm = 20.0m,
                MinimumFare = 2600.0m
            },
            new TransferVehicleMaster
            {
                Id = "veh-innova-hycross",
                Name = "MPV (Innova Hycross)",
                Category = "MPV",
                Seats = 7,
                Luggage = 4,
                Ac = true,
                Image = "/images/vehicles/innova-hycross/exterior-mpv-hycross.jpg",
                Gallery = new List<string>
                {
                    "/images/vehicles/innova-hycross/interior-ottoman-lounge.jpg",
                    "/images/vehicles/innova-hycross/panoramic-cabin.jpg",
                    "/images/vehicles/innova-hycross/luggage-boot.jpg"
                },
                Features = new List<string> { "Ottoman Lounge", "Panoramic Cabin", "Hybrid Smooth Ride", "Executive Luxury" },
                BaseRatePerKm = 24.0m,
                MinimumFare = 3400.0m
            },
            new TransferVehicleMaster
            {
                Id = "veh-toyota-hiace",
                Name = "Toyota Hiace Commuter",
                Category = "Van",
                Seats = 10,
                Luggage = 8,
                Ac = true,
                Image = "/images/vehicles/toyota-hiace/exterior-van-hiace.jpg",
                Gallery = new List<string>
                {
                    "/images/vehicles/toyota-hiace/interior-commuter-rows.jpg",
                    "/images/vehicles/toyota-hiace/luggage-rear.jpg",
                    "/images/vehicles/toyota-hiace/side-van-profile.jpg"
                },
                Features = new List<string> { "High Roof", "Group Touring", "Ample Luggage Bay", "Individual AC Vents" },
                BaseRatePerKm = 32.0m,
                MinimumFare = 4800.0m
            },
            new TransferVehicleMaster
            {
                Id = "veh-tempo-traveller",
                Name = "Tempo Traveller",
                Category = "Minibus",
                Seats = 14,
                Luggage = 12,
                Ac = true,
                Image = "/images/vehicles/tempo-traveller/exterior-minibus-tempo.jpg",
                Gallery = new List<string>
                {
                    "/images/vehicles/tempo-traveller/interior-pushback-seats.jpg",
                    "/images/vehicles/tempo-traveller/aisle-spacious.jpg",
                    "/images/vehicles/tempo-traveller/luggage-compartment.jpg"
                },
                Features = new List<string> { "Pushback Reclining Seats", "Spacious Aisle", "Separate Luggage Booth", "Tour Guide Mic" },
                BaseRatePerKm = 38.0m,
                MinimumFare = 6400.0m
            },
            new TransferVehicleMaster
            {
                Id = "veh-luxury",
                Name = "Luxury Chauffeur (Mercedes / BMW)",
                Category = "Luxury",
                Seats = 4,
                Luggage = 3,
                Ac = true,
                Image = "/images/vehicles/luxury/exterior-luxury-mercedes.jpg",
                Gallery = new List<string>
                {
                    "/images/vehicles/luxury/interior-leather-executive.jpg",
                    "/images/vehicles/luxury/rear-console-cockpit.jpg",
                    "/images/vehicles/luxury/luggage-boot-space.jpg"
                },
                Features = new List<string> { "Executive Leather", "VIP Uniformed Chauffeur", "Chilled Refreshments", "Noise Cancellation" },
                BaseRatePerKm = 45.0m,
                MinimumFare = 8200.0m
            }
        };

        foreach (var v in vehicles)
        {
            var existing = db.Vehicles.Find(v.Id);
            if (existing == null)
            {
                db.Vehicles.Add(v);
            }
            else
            {
                existing.Name = v.Name;
                existing.Category = v.Category;
                existing.Seats = v.Seats;
                existing.Luggage = v.Luggage;
                existing.Ac = v.Ac;
                existing.Image = v.Image;
                existing.Gallery = v.Gallery;
                existing.Features = v.Features;
                existing.BaseRatePerKm = v.BaseRatePerKm;
                existing.MinimumFare = v.MinimumFare;
            }
        }
    }

    private static void SeedTransferVehicleMedia(AppDbContext db)
    {
        try
        {
            var existingMedia = db.TransferVehicleMedias.ToList();
            var existingLookup = existingMedia.ToDictionary(m => $"{m.EntityId}_{m.Role}_{m.SortOrder}");

            var mediaList = new List<TransferVehicleMedia>
            {
                // ==========================================
                // VEHICLE MEDIA (7 vehicles x 4 images = 28)
                // ==========================================
                new TransferVehicleMedia { EntityId = "veh-sedan", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/vehicles/sedan/exterior-sedan-dzire.jpg", Alt = "Sedan Exterior Front Dzire", Subject = "Sedan Car Exterior" },
                new TransferVehicleMedia { EntityId = "veh-sedan", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/vehicles/sedan/interior-cabin.jpg", Alt = "Sedan Cabin Interior", Subject = "Sedan Interior" },
                new TransferVehicleMedia { EntityId = "veh-sedan", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/vehicles/sedan/luggage-boot.jpg", Alt = "Sedan Boot Space", Subject = "Sedan Luggage" },
                new TransferVehicleMedia { EntityId = "veh-sedan", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/vehicles/sedan/rear-profile.jpg", Alt = "Sedan Rear Profile", Subject = "Sedan Rear" },

                new TransferVehicleMedia { EntityId = "veh-ertiga", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/vehicles/ertiga/exterior-mpv-ertiga.jpg", Alt = "Maruti Ertiga MPV Exterior", Subject = "Ertiga MPV Exterior" },
                new TransferVehicleMedia { EntityId = "veh-ertiga", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/vehicles/ertiga/interior-passenger-seating.jpg", Alt = "Ertiga Passenger Seating", Subject = "Ertiga Seating" },
                new TransferVehicleMedia { EntityId = "veh-ertiga", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/vehicles/ertiga/luggage-carrier.jpg", Alt = "Ertiga Luggage Carrier", Subject = "Ertiga Luggage" },
                new TransferVehicleMedia { EntityId = "veh-ertiga", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/vehicles/ertiga/dashboard-cabin.jpg", Alt = "Ertiga Dashboard Cabin", Subject = "Ertiga Dashboard" },

                new TransferVehicleMedia { EntityId = "veh-innova-crysta", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/vehicles/innova-crysta/exterior-suv-innova.jpg", Alt = "Toyota Innova Crysta Exterior", Subject = "Innova Crysta Exterior" },
                new TransferVehicleMedia { EntityId = "veh-innova-crysta", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/vehicles/innova-crysta/interior-captain-seats.jpg", Alt = "Innova Crysta Captain Seats", Subject = "Innova Captain Seats" },
                new TransferVehicleMedia { EntityId = "veh-innova-crysta", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/vehicles/innova-crysta/luggage-space.jpg", Alt = "Innova Crysta Boot Space", Subject = "Innova Luggage" },
                new TransferVehicleMedia { EntityId = "veh-innova-crysta", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/vehicles/innova-crysta/side-profile.jpg", Alt = "Innova Crysta Side Profile", Subject = "Innova Profile" },

                new TransferVehicleMedia { EntityId = "veh-innova-hycross", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/vehicles/innova-hycross/exterior-mpv-hycross.jpg", Alt = "Toyota Innova Hycross Hybrid", Subject = "Innova Hycross Exterior" },
                new TransferVehicleMedia { EntityId = "veh-innova-hycross", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/vehicles/innova-hycross/interior-ottoman-lounge.jpg", Alt = "Innova Hycross Ottoman Lounge", Subject = "Innova Ottoman Lounge" },
                new TransferVehicleMedia { EntityId = "veh-innova-hycross", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/vehicles/innova-hycross/panoramic-cabin.jpg", Alt = "Innova Hycross Panoramic Cabin", Subject = "Innova Panoramic" },
                new TransferVehicleMedia { EntityId = "veh-innova-hycross", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/vehicles/innova-hycross/luggage-boot.jpg", Alt = "Innova Hycross Boot Luggage", Subject = "Innova Luggage" },

                new TransferVehicleMedia { EntityId = "veh-toyota-hiace", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/vehicles/toyota-hiace/exterior-van-hiace.jpg", Alt = "Toyota Hiace Commuter Van", Subject = "Hiace Van Exterior" },
                new TransferVehicleMedia { EntityId = "veh-toyota-hiace", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/vehicles/toyota-hiace/interior-commuter-rows.jpg", Alt = "Hiace Commuter Passenger Rows", Subject = "Hiace Passenger Rows" },
                new TransferVehicleMedia { EntityId = "veh-toyota-hiace", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/vehicles/toyota-hiace/luggage-rear.jpg", Alt = "Hiace Rear Luggage Bay", Subject = "Hiace Rear Luggage" },
                new TransferVehicleMedia { EntityId = "veh-toyota-hiace", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/vehicles/toyota-hiace/side-van-profile.jpg", Alt = "Hiace High Roof Profile", Subject = "Hiace Profile" },

                new TransferVehicleMedia { EntityId = "veh-tempo-traveller", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/vehicles/tempo-traveller/exterior-minibus-tempo.jpg", Alt = "Force Tempo Traveller Minibus", Subject = "Tempo Traveller Exterior" },
                new TransferVehicleMedia { EntityId = "veh-tempo-traveller", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/vehicles/tempo-traveller/interior-pushback-seats.jpg", Alt = "Tempo Traveller Pushback Seats", Subject = "Tempo Pushback Seats" },
                new TransferVehicleMedia { EntityId = "veh-tempo-traveller", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/vehicles/tempo-traveller/aisle-spacious.jpg", Alt = "Tempo Traveller Spacious Aisle", Subject = "Tempo Aisle" },
                new TransferVehicleMedia { EntityId = "veh-tempo-traveller", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/vehicles/tempo-traveller/luggage-compartment.jpg", Alt = "Tempo Traveller Luggage Booth", Subject = "Tempo Luggage" },

                new TransferVehicleMedia { EntityId = "veh-luxury", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/vehicles/luxury/exterior-luxury-mercedes.jpg", Alt = "Mercedes-Benz E-Class Luxury Sedan", Subject = "Mercedes Luxury Exterior" },
                new TransferVehicleMedia { EntityId = "veh-luxury", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/vehicles/luxury/interior-leather-executive.jpg", Alt = "Executive Leather Interior", Subject = "Luxury Leather Interior" },
                new TransferVehicleMedia { EntityId = "veh-luxury", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/vehicles/luxury/rear-console-cockpit.jpg", Alt = "Rear Executive Cockpit", Subject = "Luxury Cockpit" },
                new TransferVehicleMedia { EntityId = "veh-luxury", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/vehicles/luxury/luggage-boot-space.jpg", Alt = "Executive Luggage Boot Space", Subject = "Luxury Luggage Boot" },

                // ==========================================
                // ROUTE MEDIA (12 routes x 5 images = 60)
                // ==========================================
                new TransferVehicleMedia { EntityId = "trf-ahmedabad-statue-unity", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-ahmedabad-statue-unity/1-exterior.jpg", Alt = "Ahmedabad to Kevadia Transfer Vehicle", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-ahmedabad-statue-unity", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-ahmedabad-statue-unity/2-interior.jpg", Alt = "Kevadia Transfer Cabin Interior", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-ahmedabad-statue-unity", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-ahmedabad-statue-unity/3-luggage.jpg", Alt = "Luggage Assistance at Ahmedabad Airport", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-ahmedabad-statue-unity", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-ahmedabad-statue-unity/4-pickup.jpg", Alt = "Chauffeur Meet and Greet at AMD Terminal", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-ahmedabad-statue-unity", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-ahmedabad-statue-unity/5-route.jpg", Alt = "Statue of Unity Expressway Route", Subject = "Route Highway" },

                new TransferVehicleMedia { EntityId = "trf-cochin-airport-munnar", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-cochin-airport-munnar/1-exterior.jpg", Alt = "Cochin to Munnar Hill Highway Vehicle", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-cochin-airport-munnar", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-cochin-airport-munnar/2-interior.jpg", Alt = "Munnar Transfer Cabin Interior", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-cochin-airport-munnar", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-cochin-airport-munnar/3-luggage.jpg", Alt = "Luggage Boot Space for Munnar Trip", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-cochin-airport-munnar", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-cochin-airport-munnar/4-pickup.jpg", Alt = "Cochin Airport Terminal Pickup", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-cochin-airport-munnar", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-cochin-airport-munnar/5-route.jpg", Alt = "Western Ghats Tea Plantation Route", Subject = "Route Hills" },

                new TransferVehicleMedia { EntityId = "trf-delhi-agra-expressway", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-delhi-agra-expressway/1-exterior.jpg", Alt = "Yamuna Expressway Chauffeur Vehicle", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-delhi-agra-expressway", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-delhi-agra-expressway/2-interior.jpg", Alt = "Agra Expressway Sedan Interior", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-delhi-agra-expressway", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-delhi-agra-expressway/3-luggage.jpg", Alt = "Family Luggage Assistance", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-delhi-agra-expressway", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-delhi-agra-expressway/4-pickup.jpg", Alt = "Delhi IGI Airport Meet and Greet", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-delhi-agra-expressway", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-delhi-agra-expressway/5-route.jpg", Alt = "Taj Mahal Expressway View", Subject = "Route Highway" },

                new TransferVehicleMedia { EntityId = "trf-dubai-airport-downtown", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-dubai-airport-downtown/1-exterior.jpg", Alt = "Dubai Airport Luxury Transfer Vehicle", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-dubai-airport-downtown", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-dubai-airport-downtown/2-interior.jpg", Alt = "Dubai Transfer Executive Cabin", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-dubai-airport-downtown", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-dubai-airport-downtown/3-luggage.jpg", Alt = "DXB Airport Luggage Trolley Transfer", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-dubai-airport-downtown", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-dubai-airport-downtown/4-pickup.jpg", Alt = "DXB Arrivals Terminal Chauffeur", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-dubai-airport-downtown", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-dubai-airport-downtown/5-route.jpg", Alt = "Sheikh Zayed Road Downtown Skyline", Subject = "Route City" },

                new TransferVehicleMedia { EntityId = "trf-dubai-abu-dhabi-intercity", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-dubai-abu-dhabi-intercity/1-exterior.jpg", Alt = "Dubai to Abu Dhabi Intercity Transfer Car", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-dubai-abu-dhabi-intercity", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-dubai-abu-dhabi-intercity/2-interior.jpg", Alt = "Abu Dhabi Intercity Cabin Comfort", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-dubai-abu-dhabi-intercity", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-dubai-abu-dhabi-intercity/3-luggage.jpg", Alt = "Intercity Luggage Space", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-dubai-abu-dhabi-intercity", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-dubai-abu-dhabi-intercity/4-pickup.jpg", Alt = "Hotel Lobby Chauffeur Pickup", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-dubai-abu-dhabi-intercity", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-dubai-abu-dhabi-intercity/5-route.jpg", Alt = "Sheikh Zayed Mosque Abu Dhabi Route", Subject = "Route Landmark" },

                new TransferVehicleMedia { EntityId = "trf-goa-airport-resorts", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-goa-airport-resorts/1-exterior.jpg", Alt = "Goa Airport Beach Resort Transfer", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-goa-airport-resorts", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-goa-airport-resorts/2-interior.jpg", Alt = "Goa Transfer AC Cabin", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-goa-airport-resorts", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-goa-airport-resorts/3-luggage.jpg", Alt = "Goa Beach Holiday Luggage", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-goa-airport-resorts", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-goa-airport-resorts/4-pickup.jpg", Alt = "Dabolim / Mopa Airport Exit Pickup", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-goa-airport-resorts", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-goa-airport-resorts/5-route.jpg", Alt = "Goa Coastal Coconut Grove Road", Subject = "Route Coast" },

                new TransferVehicleMedia { EntityId = "trf-jaipur-airport-city", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-jaipur-airport-city/1-exterior.jpg", Alt = "Jaipur Heritage Transfer Vehicle", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-jaipur-airport-city", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-jaipur-airport-city/2-interior.jpg", Alt = "Jaipur City Transfer Cabin", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-jaipur-airport-city", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-jaipur-airport-city/3-luggage.jpg", Alt = "Jaipur Heritage Hotel Luggage Drop", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-jaipur-airport-city", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-jaipur-airport-city/4-pickup.jpg", Alt = "Jaipur Airport Terminal Pickup", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-jaipur-airport-city", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-jaipur-airport-city/5-route.jpg", Alt = "Amer Fort Road Heritage Route", Subject = "Route Heritage" },

                new TransferVehicleMedia { EntityId = "trf-mumbai-pune-expressway", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-mumbai-pune-expressway/1-exterior.jpg", Alt = "Mumbai to Pune Expressway Chauffeur", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-mumbai-pune-expressway", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-mumbai-pune-expressway/2-interior.jpg", Alt = "Expressway Cruiser Cabin", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-mumbai-pune-expressway", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-mumbai-pune-expressway/3-luggage.jpg", Alt = "Executive Luggage Capacity", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-mumbai-pune-expressway", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-mumbai-pune-expressway/4-pickup.jpg", Alt = "Mumbai BOM Airport Pickup", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-mumbai-pune-expressway", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-mumbai-pune-expressway/5-route.jpg", Alt = "Khandala Ghats Expressway Route", Subject = "Route Hills" },

                new TransferVehicleMedia { EntityId = "trf-ahmedabad-somnath-dwarka", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-ahmedabad-somnath-dwarka/1-exterior.jpg", Alt = "Saurashtra Pilgrimage Tour Vehicle", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-ahmedabad-somnath-dwarka", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-ahmedabad-somnath-dwarka/2-interior.jpg", Alt = "Pilgrimage Long-Haul Cabin", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-ahmedabad-somnath-dwarka", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-ahmedabad-somnath-dwarka/3-luggage.jpg", Alt = "Multi-Day Pilgrimage Luggage Bay", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-ahmedabad-somnath-dwarka", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-ahmedabad-somnath-dwarka/4-pickup.jpg", Alt = "Ahmedabad Station / Airport Pickup", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-ahmedabad-somnath-dwarka", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-ahmedabad-somnath-dwarka/5-route.jpg", Alt = "Somnath & Dwarka Coastal Highway", Subject = "Route Pilgrimage" },

                new TransferVehicleMedia { EntityId = "trf-bali-denpasar-ubud", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-bali-denpasar-ubud/1-exterior.jpg", Alt = "Bali DPS to Ubud Private Transfer", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-bali-denpasar-ubud", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-bali-denpasar-ubud/2-interior.jpg", Alt = "Bali Transfer Cabin Interior", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-bali-denpasar-ubud", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-bali-denpasar-ubud/3-luggage.jpg", Alt = "Resort Luggage Transfer", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-bali-denpasar-ubud", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-bali-denpasar-ubud/4-pickup.jpg", Alt = "Denpasar International Arrivals Pickup", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-bali-denpasar-ubud", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-bali-denpasar-ubud/5-route.jpg", Alt = "Ubud Tropical Forest Highway", Subject = "Route Tropics" },

                new TransferVehicleMedia { EntityId = "trf-bangkok-suvarnabhumi-pattaya", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/1-exterior.jpg", Alt = "Bangkok to Pattaya Express Transfer", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-bangkok-suvarnabhumi-pattaya", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/2-interior.jpg", Alt = "Motorway Transfer Cabin", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-bangkok-suvarnabhumi-pattaya", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/3-luggage.jpg", Alt = "Holiday Luggage Storage", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-bangkok-suvarnabhumi-pattaya", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/4-pickup.jpg", Alt = "Suvarnabhumi BKK Meeting Point", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-bangkok-suvarnabhumi-pattaya", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/5-route.jpg", Alt = "Bangkok-Chonburi Motorway 7", Subject = "Route Highway" },

                new TransferVehicleMedia { EntityId = "trf-singapore-changi-hotel", Module = "TRANSFER", Role = "main", SortOrder = 0, Url = "/images/transfers/trf-singapore-changi-hotel/1-exterior.jpg", Alt = "Singapore Changi Airport VIP Transfer", Subject = "Route Exterior" },
                new TransferVehicleMedia { EntityId = "trf-singapore-changi-hotel", Module = "TRANSFER", Role = "gallery", SortOrder = 1, Url = "/images/transfers/trf-singapore-changi-hotel/2-interior.jpg", Alt = "Changi VIP Chauffeur Interior", Subject = "Route Interior" },
                new TransferVehicleMedia { EntityId = "trf-singapore-changi-hotel", Module = "TRANSFER", Role = "gallery", SortOrder = 2, Url = "/images/transfers/trf-singapore-changi-hotel/3-luggage.jpg", Alt = "Changi Baggage Belt Delivery", Subject = "Route Luggage" },
                new TransferVehicleMedia { EntityId = "trf-singapore-changi-hotel", Module = "TRANSFER", Role = "gallery", SortOrder = 3, Url = "/images/transfers/trf-singapore-changi-hotel/4-pickup.jpg", Alt = "Changi Jewel / Terminal 3 Pickup", Subject = "Route Pickup" },
                new TransferVehicleMedia { EntityId = "trf-singapore-changi-hotel", Module = "TRANSFER", Role = "gallery", SortOrder = 4, Url = "/images/transfers/trf-singapore-changi-hotel/5-route.jpg", Alt = "East Coast Parkway Marina Bay Route", Subject = "Route City" }
            };

            foreach (var item in mediaList)
            {
                var key = $"{item.EntityId}_{item.Role}_{item.SortOrder}";
                if (existingLookup.TryGetValue(key, out var existing))
                {
                    existing.Url = item.Url;
                    existing.Alt = item.Alt;
                    existing.Subject = item.Subject;
                    existing.IsActive = true;
                    existingLookup.Remove(key);
                }
                else
                {
                    item.IsActive = true;
                    db.TransferVehicleMedias.Add(item);
                }
            }

            // In accordance with Rule 2: Replaced or obsolete images are set isActive = false, never deleted
            foreach (var unused in existingLookup.Values)
            {
                unused.IsActive = false;
            }
            db.SaveChanges();
        }
        catch { }
    }

    private static void SeedTransfers(AppDbContext db)
    {
        // 1. Ensure schema columns exist
        try
        {
            var ensureColsSql = @"
                IF COL_LENGTH('TransferServices', 'DistanceKm') IS NULL ALTER TABLE TransferServices ADD DistanceKm INT NOT NULL DEFAULT 0;
                IF COL_LENGTH('TransferServices', 'DurationMinutes') IS NULL ALTER TABLE TransferServices ADD DurationMinutes INT NOT NULL DEFAULT 0;
                IF OBJECT_ID('Vehicles', 'U') IS NULL CREATE TABLE Vehicles (
                    Id NVARCHAR(450) PRIMARY KEY,
                    Name NVARCHAR(MAX) NULL,
                    Category NVARCHAR(MAX) NULL,
                    Seats INT NOT NULL DEFAULT 4,
                    Luggage INT NOT NULL DEFAULT 3,
                    Ac BIT NOT NULL DEFAULT 1,
                    [Image] NVARCHAR(MAX) NULL,
                    Gallery NVARCHAR(MAX) NULL,
                    Features NVARCHAR(MAX) NULL,
                    BaseRatePerKm DECIMAL(18,2) NOT NULL DEFAULT 14,
                    MinimumFare DECIMAL(18,2) NOT NULL DEFAULT 1200
                );
            ";
            db.Database.ExecuteSqlRaw(ensureColsSql);
        }
        catch { }

        // 2. Remove obsolete or bad demo records
        try
        {
            var badIds = new[] { "th-trf-dxb-vip", "th-trf-lhr-exec" };
            var badRecords = db.TransferServices.Where(t => badIds.Contains(t.Id)).ToList();
            if (badRecords.Count > 0)
            {
                db.TransferServices.RemoveRange(badRecords);
                db.SaveChanges();
            }
        }
        catch { }

        // Helper to construct vehicle options with graduated pricing
        List<TransferVehicle> MakeVehicleOptions(decimal pSedan, decimal pErtiga, decimal pInnova, decimal pHycross, decimal pHiace, decimal pTempo, decimal pLuxury)
        {
            return new List<TransferVehicle>
            {
                new TransferVehicle
                {
                    Id = "veh-opt-sedan",
                    VehicleModel = "Sedan (Dzire / Etios)",
                    Category = "Sedan",
                    MaxPax = 4,
                    MaxBags = 3,
                    Price = pSedan,
                    Currency = "INR",
                    ImageUrl = "/images/vehicles/sedan/exterior-sedan-dzire.jpg",
                    Features = new List<string> { "Air Conditioning", "4 Passenger Seats", "3 Large Luggage Bags", "Toll Taxes Included" }
                },
                new TransferVehicle
                {
                    Id = "veh-opt-ertiga",
                    VehicleModel = "Maruti Ertiga",
                    Category = "Ertiga",
                    MaxPax = 6,
                    MaxBags = 3,
                    Price = pErtiga,
                    Currency = "INR",
                    ImageUrl = "/images/vehicles/ertiga/exterior-mpv-ertiga.jpg",
                    Features = new List<string> { "Dual Air Conditioning", "6 Passenger Capacity", "Roof Luggage Carrier", "Child Friendly" }
                },
                new TransferVehicle
                {
                    Id = "veh-opt-innova-crysta",
                    VehicleModel = "SUV (Innova Crysta)",
                    Category = "SUV",
                    MaxPax = 6,
                    MaxBags = 4,
                    Price = pInnova,
                    Currency = "INR",
                    ImageUrl = "/images/vehicles/innova-crysta/exterior-suv-innova.jpg",
                    Features = new List<string> { "Captain Seats", "High Ground Clearance", "Highway Comfort", "Bottled Water Provided" }
                },
                new TransferVehicle
                {
                    Id = "veh-opt-innova-hycross",
                    VehicleModel = "MPV (Innova Hycross)",
                    Category = "MPV",
                    MaxPax = 7,
                    MaxBags = 4,
                    Price = pHycross,
                    Currency = "INR",
                    ImageUrl = "/images/vehicles/innova-hycross/exterior-mpv-hycross.jpg",
                    Features = new List<string> { "Ottoman Reclining Lounge", "Hybrid Smooth Acceleration", "Panoramic Cabin", "USB Fast Chargers" }
                },
                new TransferVehicle
                {
                    Id = "veh-opt-toyota-hiace",
                    VehicleModel = "Toyota Hiace Commuter",
                    Category = "Van",
                    MaxPax = 10,
                    MaxBags = 8,
                    Price = pHiace,
                    Currency = "INR",
                    ImageUrl = "/images/vehicles/toyota-hiace/exterior-van-hiace.jpg",
                    Features = new List<string> { "High Roof Spacious Walkthrough", "10 Passenger Seats", "Large Rear Luggage Boot", "Individual AC Vents" }
                },
                new TransferVehicle
                {
                    Id = "veh-opt-tempo-traveller",
                    VehicleModel = "Tempo Traveller",
                    Category = "Minibus",
                    MaxPax = 14,
                    MaxBags = 12,
                    Price = pTempo,
                    Currency = "INR",
                    ImageUrl = "/images/vehicles/tempo-traveller/exterior-minibus-tempo.jpg",
                    Features = new List<string> { "Pushback 2x1 Recliners", "Tour Guide Audio Mic", "Dedicated Luggage Box", "Extra Legroom" }
                },
                new TransferVehicle
                {
                    Id = "veh-opt-luxury",
                    VehicleModel = "Luxury Chauffeur (Mercedes / BMW)",
                    Category = "Luxury",
                    MaxPax = 4,
                    MaxBags = 3,
                    Price = pLuxury,
                    Currency = "INR",
                    ImageUrl = "/images/vehicles/luxury/exterior-luxury-mercedes.jpg",
                    Features = new List<string> { "Uniformed English-Speaking Chauffeur", "Chilled Wet Towels & Evian", "Noise Canceling Quiet Ride", "VIP Terminal Assistance" }
                }
            };
        }

        var transfers = new List<TransferService>
        {
            new TransferService
            {
                Id = "trf-ahmedabad-statue-unity",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Ahmedabad Airport to Statue of Unity (Kevadia)",
                Route = "Sardar Vallabhbhai Patel Airport (AMD) ⇄ Kevadia / Statue of Unity Stays",
                City = "Ahmedabad",
                Country = "India",
                TransferType = "INTERCITY",
                From = new TransferLocation { Name = "Sardar Vallabhbhai Patel International Airport (AMD)", City = "Ahmedabad", Code = "AMD" },
                To = new TransferLocation { Name = "Statue of Unity Tent City / Hotels", City = "Kevadia", Code = "KEV" },
                Distance = "195 km",
                Duration = "3 hrs 30 mins",
                DistanceKm = 195,
                DurationMinutes = 210,
                Price = 3400m,
                Currency = "INR",
                Badge = "Top Choice",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "Gujarati", "Hindi", "English" },
                Inclusions = new List<string> { "Fuel and All Toll Taxes", "Airport Parking Fee", "Chauffeur Allowance", "Doorstep Drop to Kevadia Tent City" },
                Exclusions = new List<string> { "Statue of Unity Entry Tickets", "Personal Meals & Sightseeing detours" },
                LuggageRules = "1 Suitcase (up to 28 inches) + 1 Carry-on per passenger.",
                CancellationPolicy = "Free cancellation up to 12 hours before scheduled pickup.",
                Rating = 4.9,
                ReviewsCount = 214,
                Images = new List<string>
                {
                    "/images/transfers/trf-ahmedabad-statue-unity/1-exterior.jpg",
                    "/images/transfers/trf-ahmedabad-statue-unity/2-interior.jpg",
                    "/images/transfers/trf-ahmedabad-statue-unity/3-luggage.jpg",
                    "/images/transfers/trf-ahmedabad-statue-unity/4-pickup.jpg",
                    "/images/transfers/trf-ahmedabad-statue-unity/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(3400m, 4200m, 5400m, 6500m, 8900m, 11500m, 14800m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Chirag Shah", AuthorLocation = "Ahmedabad, India", Rating = 5.0, Title = "Flawless trip to Statue of Unity", Comment = "Driver arrived 15 mins early at AMD terminal. Vehicle was pristine and drove very safely on the Vadodara expressway.", Date = "October 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-cochin-airport-munnar",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Cochin Airport (COK) to Munnar Hill Station Private Transfer",
                Route = "Cochin International Airport (COK) ⇄ Munnar Tea Gardens / Resorts",
                City = "Cochin",
                Country = "India",
                TransferType = "INTERCITY",
                From = new TransferLocation { Name = "Cochin International Airport (COK)", City = "Cochin", Code = "COK" },
                To = new TransferLocation { Name = "Munnar Hill Station Resorts", City = "Munnar", Code = "MUN" },
                Distance = "110 km",
                Duration = "3 hrs 30 mins",
                DistanceKm = 110,
                DurationMinutes = 210,
                Price = 2800m,
                Currency = "INR",
                Badge = "Scenic Route",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "Malayalam", "English", "Hindi" },
                Inclusions = new List<string> { "Fuel, Tolls & Interstate Hill Permits", "Airport Terminal Meet & Greet", "Waterfall Photo Stops Enroute" },
                Exclusions = new List<string> { "Tea Museum Entry Fees", "Personal Gratuities" },
                LuggageRules = "1 Medium Bag + 1 Backpack per seat.",
                CancellationPolicy = "Free cancellation up to 6 hours before arrival.",
                Rating = 4.8,
                ReviewsCount = 188,
                Images = new List<string>
                {
                    "/images/transfers/trf-cochin-airport-munnar/1-exterior.jpg",
                    "/images/transfers/trf-cochin-airport-munnar/2-interior.jpg",
                    "/images/transfers/trf-cochin-airport-munnar/3-luggage.jpg",
                    "/images/transfers/trf-cochin-airport-munnar/4-pickup.jpg",
                    "/images/transfers/trf-cochin-airport-munnar/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(2800m, 3500m, 4500m, 5600m, 7800m, 9900m, 12500m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Ritu Menon", AuthorLocation = "Bengaluru, India", Rating = 4.8, Title = "Great hill driving experience", Comment = "Experienced driver for the ghat roads with Cheeyappara waterfall stop.", Date = "September 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-delhi-agra-expressway",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Delhi Airport (DEL) to Agra Taj Mahal Express Highway Transfer",
                Route = "Indira Gandhi International Airport (DEL) ⇄ Agra City / Taj Mahal Hotels",
                City = "Delhi",
                Country = "India",
                TransferType = "INTERCITY",
                From = new TransferLocation { Name = "Indira Gandhi International Airport (DEL)", City = "New Delhi", Code = "DEL" },
                To = new TransferLocation { Name = "Agra City / Taj East Gate Hotels", City = "Agra", Code = "AGR" },
                Distance = "210 km",
                Duration = "3 hrs 15 mins",
                DistanceKm = 210,
                DurationMinutes = 195,
                Price = 3600m,
                Currency = "INR",
                Badge = "Fastest Express",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "Hindi", "English" },
                Inclusions = new List<string> { "Yamuna Expressway Tolls Included", "Airport Parking Paid", "Air-Conditioned Express Ride" },
                Exclusions = new List<string> { "Taj Mahal Entry Tickets", "State Monument Guides" },
                LuggageRules = "1 Large Suitcase + 1 Cabin Handbag per passenger.",
                CancellationPolicy = "Free cancellation up to 6 hours before scheduled flight arrival.",
                Rating = 4.9,
                ReviewsCount = 326,
                Images = new List<string>
                {
                    "/images/transfers/trf-delhi-agra-expressway/1-exterior.jpg",
                    "/images/transfers/trf-delhi-agra-expressway/2-interior.jpg",
                    "/images/transfers/trf-delhi-agra-expressway/3-luggage.jpg",
                    "/images/transfers/trf-delhi-agra-expressway/4-pickup.jpg",
                    "/images/transfers/trf-delhi-agra-expressway/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(3600m, 4500m, 5800m, 6900m, 9500m, 12200m, 15500m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Marcus Weber", AuthorLocation = "Frankfurt, Germany", Rating = 5.0, Title = "Smooth direct transit to Agra", Comment = "Took the Yamuna expressway right from T3 arrivals, seamless ride.", Date = "November 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-dubai-airport-downtown",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Dubai Airport (DXB) to Downtown / Marina Private Transfer",
                Route = "Dubai International Airport (DXB) ⇄ Downtown / Dubai Marina / Palm Jumeirah",
                City = "Dubai",
                Country = "United Arab Emirates",
                TransferType = "AIRPORT",
                From = new TransferLocation { Name = "Dubai International Airport (DXB)", City = "Dubai", Code = "DXB" },
                To = new TransferLocation { Name = "Downtown Dubai / Palm Jumeirah / Marina", City = "Dubai", Code = "DXB-DT" },
                Distance = "18 km",
                Duration = "25 mins",
                DistanceKm = 18,
                DurationMinutes = 25,
                Price = 2400m,
                Currency = "INR",
                Badge = "Bestseller",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "English", "Hindi", "Arabic" },
                Inclusions = new List<string> { "Salik Tolls Included", "DXB Terminal Gate Nameboard Meet & Greet", "Complimentary 60 Min Flight Delay Wait" },
                Exclusions = new List<string> { "Extra Stops not scheduled in advance" },
                LuggageRules = "1 Suitcase (up to 30 kg) + 1 Cabin Trolley per seat.",
                CancellationPolicy = "Free cancellation up to 6 hours before flight touchdown.",
                Rating = 4.9,
                ReviewsCount = 412,
                Images = new List<string>
                {
                    "/images/transfers/trf-dubai-airport-downtown/1-exterior.jpg",
                    "/images/transfers/trf-dubai-airport-downtown/2-interior.jpg",
                    "/images/transfers/trf-dubai-airport-downtown/3-luggage.jpg",
                    "/images/transfers/trf-dubai-airport-downtown/4-pickup.jpg",
                    "/images/transfers/trf-dubai-airport-downtown/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(2400m, 3100m, 4200m, 5200m, 6800m, 8900m, 11000m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Haresh Savani", AuthorLocation = "Surat, India", Rating = 5.0, Title = "Driver was holding nameboard right at arrivals", Comment = "Very smooth after a long flight, vehicle was spotless.", Date = "October 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-dubai-abu-dhabi-intercity",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Dubai to Abu Dhabi City & Grand Mosque Chauffeur Transfer",
                Route = "Dubai Hotels / Residence ⇄ Abu Dhabi City / Yas Island / Saadiyat",
                City = "Dubai",
                Country = "United Arab Emirates",
                TransferType = "INTERCITY",
                From = new TransferLocation { Name = "Dubai City Centre Hotels", City = "Dubai", Code = "DXB-CT" },
                To = new TransferLocation { Name = "Abu Dhabi Corniche / Yas Island", City = "Abu Dhabi", Code = "AUH" },
                Distance = "140 km",
                Duration = "1 hr 30 mins",
                DistanceKm = 140,
                DurationMinutes = 90,
                Price = 4800m,
                Currency = "INR",
                Badge = "Intercity Special",
                MeetAndGreet = true,
                FlightTracking = false,
                FreeWaitingMinutes = 30,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "English", "Hindi", "Arabic" },
                Inclusions = new List<string> { "All Interstate Tolls Included", "Hotel Lobby Pickup", "Chilled Mineral Water" },
                Exclusions = new List<string> { "Theme Park Tickets (Ferrari World / Warner Bros)" },
                LuggageRules = "2 Large Bags per vehicle option minimum.",
                CancellationPolicy = "Free cancellation up to 12 hours prior to pickup.",
                Rating = 4.8,
                ReviewsCount = 275,
                Images = new List<string>
                {
                    "/images/transfers/trf-dubai-abu-dhabi-intercity/1-exterior.jpg",
                    "/images/transfers/trf-dubai-abu-dhabi-intercity/2-interior.jpg",
                    "/images/transfers/trf-dubai-abu-dhabi-intercity/3-luggage.jpg",
                    "/images/transfers/trf-dubai-abu-dhabi-intercity/4-pickup.jpg",
                    "/images/transfers/trf-dubai-abu-dhabi-intercity/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(4800m, 5900m, 7500m, 8900m, 11500m, 14500m, 18500m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sunita Joshi", AuthorLocation = "Mumbai, India", Rating = 5.0, Title = "Great ride to Sheikh Zayed Mosque", Comment = "Clean vehicle and prompt hotel pickup in Dubai Downtown.", Date = "October 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-goa-airport-resorts",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Goa Dabolim / Mopa Airport to Candolim & Beach Resorts",
                Route = "Goa Airport (GOI / GOX) ⇄ Candolim / Calangute / Baga / Cavelossim",
                City = "Goa",
                Country = "India",
                TransferType = "AIRPORT",
                From = new TransferLocation { Name = "Goa Airport (GOI / GOX)", City = "Goa", Code = "GOI" },
                To = new TransferLocation { Name = "North & South Goa Beach Resorts", City = "Goa", Code = "GOA-BCH" },
                Distance = "42 km",
                Duration = "50 mins",
                DistanceKm = 42,
                DurationMinutes = 50,
                Price = 1800m,
                Currency = "INR",
                Badge = "Beach Holiday",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "English", "Hindi", "Konkani" },
                Inclusions = new List<string> { "Air-Conditioned Travel", "Airport Tolls & Parking", "Flight Tracking Support" },
                Exclusions = new List<string> { "Extra Waiting over 60 mins" },
                LuggageRules = "1 Large Suitcase + 1 Backpack per passenger.",
                CancellationPolicy = "Free cancellation up to 6 hours before flight arrival.",
                Rating = 4.7,
                ReviewsCount = 350,
                Images = new List<string>
                {
                    "/images/transfers/trf-goa-airport-resorts/1-exterior.jpg",
                    "/images/transfers/trf-goa-airport-resorts/2-interior.jpg",
                    "/images/transfers/trf-goa-airport-resorts/3-luggage.jpg",
                    "/images/transfers/trf-goa-airport-resorts/4-pickup.jpg",
                    "/images/transfers/trf-goa-airport-resorts/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(1800m, 2400m, 3200m, 4100m, 5800m, 7500m, 9800m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Kunal Varma", AuthorLocation = "Pune, India", Rating = 4.7, Title = "Punctual driver at Mopa airport", Comment = "Smooth transit to Candolim, AC was ice cold.", Date = "November 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-jaipur-airport-city",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Jaipur Airport (JAI) to Heritage City & Amer Fort",
                Route = "Jaipur International Airport (JAI) ⇄ Bani Park / C-Scheme / Amer / Old City",
                City = "Jaipur",
                Country = "India",
                TransferType = "AIRPORT",
                From = new TransferLocation { Name = "Jaipur International Airport (JAI)", City = "Jaipur", Code = "JAI" },
                To = new TransferLocation { Name = "Old City / Amer Heritage Resorts", City = "Jaipur", Code = "JAI-CT" },
                Distance = "20 km",
                Duration = "35 mins",
                DistanceKm = 20,
                DurationMinutes = 35,
                Price = 1400m,
                Currency = "INR",
                Badge = "Heritage Gate",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "Hindi", "English" },
                Inclusions = new List<string> { "Terminal Meet & Greet", "All Taxes & City Parking", "Uniformed Driver" },
                Exclusions = new List<string> { "Monument Entry Tickets" },
                LuggageRules = "Standard 1 check-in + 1 carry-on per passenger.",
                CancellationPolicy = "Free cancellation up to 6 hours prior to arrival.",
                Rating = 4.8,
                ReviewsCount = 165,
                Images = new List<string>
                {
                    "/images/transfers/trf-jaipur-airport-city/1-exterior.jpg",
                    "/images/transfers/trf-jaipur-airport-city/2-interior.jpg",
                    "/images/transfers/trf-jaipur-airport-city/3-luggage.jpg",
                    "/images/transfers/trf-jaipur-airport-city/4-pickup.jpg",
                    "/images/transfers/trf-jaipur-airport-city/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(1400m, 1900m, 2600m, 3400m, 4800m, 6400m, 8200m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Pooja Trivedi", AuthorLocation = "Vadodara, India", Rating = 4.9, Title = "Great reception at Jaipur", Comment = "Polite driver who helped with all heavy suitcases to hotel reception.", Date = "October 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-mumbai-pune-expressway",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Mumbai Airport (BOM) to Pune Expressway Private Chauffeur",
                Route = "Chhatrapati Shivaji Maharaj Airport (BOM) ⇄ Pune City / Hinjewadi / Koregaon",
                City = "Mumbai",
                Country = "India",
                TransferType = "INTERCITY",
                From = new TransferLocation { Name = "Chhatrapati Shivaji Maharaj International Airport (BOM)", City = "Mumbai", Code = "BOM" },
                To = new TransferLocation { Name = "Pune City / Hinjewadi IT Park / Koregaon Park", City = "Pune", Code = "PNQ" },
                Distance = "155 km",
                Duration = "3 hrs 15 mins",
                DistanceKm = 155,
                DurationMinutes = 195,
                Price = 3200m,
                Currency = "INR",
                Badge = "Expressway Direct",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "Marathi", "Hindi", "English" },
                Inclusions = new List<string> { "Mumbai-Pune Expressway Toll Included", "Terminal 2 Pickup", "Bottled Water" },
                Exclusions = new List<string> { "Food court snacks during ghat stop" },
                LuggageRules = "1 Suitcase + 1 Laptop bag per traveler.",
                CancellationPolicy = "Free cancellation up to 6 hours before flight arrival.",
                Rating = 4.9,
                ReviewsCount = 298,
                Images = new List<string>
                {
                    "/images/transfers/trf-mumbai-pune-expressway/1-exterior.jpg",
                    "/images/transfers/trf-mumbai-pune-expressway/2-interior.jpg",
                    "/images/transfers/trf-mumbai-pune-expressway/3-luggage.jpg",
                    "/images/transfers/trf-mumbai-pune-expressway/4-pickup.jpg",
                    "/images/transfers/trf-mumbai-pune-expressway/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(3200m, 3900m, 5200m, 6400m, 8600m, 10900m, 13900m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sanjay Kulkarni", AuthorLocation = "Pune, India", Rating = 5.0, Title = "Best way to travel BOM to Pune", Comment = "Direct non-stop transit to Hinjewadi, driver handled expressway traffic gracefully.", Date = "November 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-ahmedabad-somnath-dwarka",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Ahmedabad to Somnath & Dwarka Pilgrimage Circuit Transfer",
                Route = "Ahmedabad Airport / Railway Station ⇄ Somnath Jyotirlinga & Dwarka Temple",
                City = "Ahmedabad",
                Country = "India",
                TransferType = "INTERCITY",
                From = new TransferLocation { Name = "Ahmedabad City / Airport", City = "Ahmedabad", Code = "AMD" },
                To = new TransferLocation { Name = "Dwarka & Somnath Temple Hotels", City = "Dwarka", Code = "DWK" },
                Distance = "410 km",
                Duration = "7 hrs 30 mins",
                DistanceKm = 410,
                DurationMinutes = 450,
                Price = 6500m,
                Currency = "INR",
                Badge = "Pilgrimage Circuit",
                MeetAndGreet = true,
                FlightTracking = false,
                FreeWaitingMinutes = 30,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "Gujarati", "Hindi" },
                Inclusions = new List<string> { "Multi-Day Circuit Chauffeur", "Highway Tolls & State Taxes", "Dedicated Driver Allowances" },
                Exclusions = new List<string> { "Temple VIP Darshan Passes", "Hotel Accommodations" },
                LuggageRules = "2 Medium Bags per person.",
                CancellationPolicy = "Free cancellation up to 24 hours prior to travel.",
                Rating = 4.9,
                ReviewsCount = 382,
                Images = new List<string>
                {
                    "/images/transfers/trf-ahmedabad-somnath-dwarka/1-exterior.jpg",
                    "/images/transfers/trf-ahmedabad-somnath-dwarka/2-interior.jpg",
                    "/images/transfers/trf-ahmedabad-somnath-dwarka/3-luggage.jpg",
                    "/images/transfers/trf-ahmedabad-somnath-dwarka/4-pickup.jpg",
                    "/images/transfers/trf-ahmedabad-somnath-dwarka/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(6500m, 7800m, 9800m, 11900m, 15500m, 19800m, 24500m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Nilesh Patel", AuthorLocation = "Surat, India", Rating = 5.0, Title = "Peaceful pilgrimage journey with family", Comment = "Driver was vegetarian, polite, and knew all the best pure-veg food stops enroute to Somnath.", Date = "October 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-bali-denpasar-ubud",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Bali Ngurah Rai Airport (DPS) to Ubud & Seminyak Private Chauffeur",
                Route = "Denpasar Airport (DPS) ⇄ Ubud Culture Centre / Seminyak / Canggu",
                City = "Bali",
                Country = "Indonesia",
                TransferType = "AIRPORT",
                From = new TransferLocation { Name = "Ngurah Rai International Airport (DPS)", City = "Denpasar", Code = "DPS" },
                To = new TransferLocation { Name = "Ubud / Seminyak / Canggu Resorts", City = "Bali", Code = "DPS-UB" },
                Distance = "38 km",
                Duration = "1 hr 15 mins",
                DistanceKm = 38,
                DurationMinutes = 75,
                Price = 2200m,
                Currency = "INR",
                Badge = "Island Welcome",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "English", "Indonesian" },
                Inclusions = new List<string> { "Mandala Toll Road Fee Included", "Flower Garland Greeting on Arrival", "AC Tropical MPV" },
                Exclusions = new List<string> { "Personal Gratuities" },
                LuggageRules = "1 Large Case + 1 Beach Tote per traveler.",
                CancellationPolicy = "Free cancellation up to 6 hours before arrival.",
                Rating = 4.8,
                ReviewsCount = 240,
                Images = new List<string>
                {
                    "/images/transfers/trf-bali-denpasar-ubud/1-exterior.jpg",
                    "/images/transfers/trf-bali-denpasar-ubud/2-interior.jpg",
                    "/images/transfers/trf-bali-denpasar-ubud/3-luggage.jpg",
                    "/images/transfers/trf-bali-denpasar-ubud/4-pickup.jpg",
                    "/images/transfers/trf-bali-denpasar-ubud/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(2200m, 2800m, 3600m, 4500m, 6200m, 7900m, 9900m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Aarav Mehta", AuthorLocation = "Ahmedabad, India", Rating = 4.8, Title = "Warm welcome in Bali", Comment = "Driver waited patiently even after our flight arrived 45 mins late at DPS.", Date = "November 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-bangkok-suvarnabhumi-pattaya",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Bangkok Suvarnabhumi Airport (BKK) to Pattaya Beach City",
                Route = "Suvarnabhumi Airport (BKK) ⇄ Pattaya City / Jomtien / Naklua Resorts",
                City = "Bangkok",
                Country = "Thailand",
                TransferType = "INTERCITY",
                From = new TransferLocation { Name = "Suvarnabhumi International Airport (BKK)", City = "Bangkok", Code = "BKK" },
                To = new TransferLocation { Name = "Pattaya Beach Hotels & Jomtien", City = "Pattaya", Code = "PTY" },
                Distance = "125 km",
                Duration = "1 hr 40 mins",
                DistanceKm = 125,
                DurationMinutes = 100,
                Price = 3100m,
                Currency = "INR",
                Badge = "Tropical Express",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "English", "Thai" },
                Inclusions = new List<string> { "Highway Motorway 7 Tolls Included", "Airport Gate 3 Meet & Greet", "Spacious Van Comfort" },
                Exclusions = new List<string> { "Additional city sightseeing stops" },
                LuggageRules = "1 Large Bag + 1 Handbag per passenger.",
                CancellationPolicy = "Free cancellation up to 6 hours before flight landing.",
                Rating = 4.8,
                ReviewsCount = 285,
                Images = new List<string>
                {
                    "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/1-exterior.jpg",
                    "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/2-interior.jpg",
                    "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/3-luggage.jpg",
                    "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/4-pickup.jpg",
                    "/images/transfers/trf-bangkok-suvarnabhumi-pattaya/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(3100m, 3800m, 4900m, 5900m, 7900m, 9900m, 12900m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Deepak Somani", AuthorLocation = "Jaipur, India", Rating = 4.8, Title = "Easy direct connection to Pattaya", Comment = "Clean vehicle, safe driver, reached our hotel in under 1.5 hours.", Date = "October 2026" }
                }
            },
            new TransferService
            {
                Id = "trf-singapore-changi-hotel",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Singapore Changi Airport (SIN) to Marina Bay & Sentosa",
                Route = "Changi Airport (Terminals 1-4) ⇄ Marina Bay / Orchard / Sentosa Island",
                City = "Singapore",
                Country = "Singapore",
                TransferType = "AIRPORT",
                From = new TransferLocation { Name = "Singapore Changi International Airport (SIN)", City = "Singapore", Code = "SIN" },
                To = new TransferLocation { Name = "Marina Bay Sands / Orchard Road / Sentosa", City = "Singapore", Code = "SIN-MBS" },
                Distance = "22 km",
                Duration = "25 mins",
                DistanceKm = 22,
                DurationMinutes = 25,
                Price = 3400m,
                Currency = "INR",
                Badge = "Lion City VIP",
                MeetAndGreet = true,
                FlightTracking = true,
                FreeWaitingMinutes = 60,
                TollsIncluded = true,
                DriverLanguages = new List<string> { "English", "Mandarin", "Hindi" },
                Inclusions = new List<string> { "ERP Highway Tolls Included", "Changi Terminal Arrivals Chauffeur", "Sentosa Island Entry Gantry Fee Included" },
                Exclusions = new List<string> { "Tips & personal shopping detours" },
                LuggageRules = "1 Large Case + 1 Carry-on bag per seat.",
                CancellationPolicy = "Free cancellation up to 6 hours before flight arrival.",
                Rating = 4.9,
                ReviewsCount = 420,
                Images = new List<string>
                {
                    "/images/transfers/trf-singapore-changi-hotel/1-exterior.jpg",
                    "/images/transfers/trf-singapore-changi-hotel/2-interior.jpg",
                    "/images/transfers/trf-singapore-changi-hotel/3-luggage.jpg",
                    "/images/transfers/trf-singapore-changi-hotel/4-pickup.jpg",
                    "/images/transfers/trf-singapore-changi-hotel/5-route.jpg"
                },
                VehicleTypes = MakeVehicleOptions(3400m, 4200m, 5500m, 6800m, 8900m, 11500m, 14500m),
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Kavita Rao", AuthorLocation = "Hyderabad, India", Rating = 5.0, Title = "Punctual and courteous Changi pickup", Comment = "Driver was waiting at T3 with a name board, assisted with our luggage right to Marina Bay Sands lobby.", Date = "October 2026" }
                }
            }
        };

        foreach (var trf in transfers)
        {
            var existing = db.TransferServices.Find(trf.Id);
            if (existing == null)
            {
                db.TransferServices.Add(trf);
            }
            else
            {
                existing.Title = trf.Title;
                existing.Route = trf.Route;
                existing.City = trf.City;
                existing.Country = trf.Country;
                existing.TransferType = trf.TransferType;
                existing.From = trf.From;
                existing.To = trf.To;
                existing.Distance = trf.Distance;
                existing.Duration = trf.Duration;
                existing.DistanceKm = trf.DistanceKm;
                existing.DurationMinutes = trf.DurationMinutes;
                existing.Price = trf.Price;
                existing.Currency = trf.Currency;
                existing.Badge = trf.Badge;
                existing.MeetAndGreet = trf.MeetAndGreet;
                existing.FlightTracking = trf.FlightTracking;
                existing.FreeWaitingMinutes = trf.FreeWaitingMinutes;
                existing.TollsIncluded = trf.TollsIncluded;
                existing.DriverLanguages = trf.DriverLanguages;
                existing.Inclusions = trf.Inclusions;
                existing.Exclusions = trf.Exclusions;
                existing.LuggageRules = trf.LuggageRules;
                existing.CancellationPolicy = trf.CancellationPolicy;
                existing.Rating = trf.Rating;
                existing.ReviewsCount = trf.ReviewsCount;
                existing.Images = trf.Images;
                existing.VehicleTypes = trf.VehicleTypes;
                existing.Reviews = trf.Reviews;
            }
        }
    }

    private static void SeedVisas(AppDbContext db)
    {
        var existingIds = new HashSet<string>(db.VisaServices.AsNoTracking().Select(v => v.Id), StringComparer.OrdinalIgnoreCase);

        var visas = new List<VisaService>
        {
            new VisaService
            {
                Id = "visa-uae-dubai",
                BrandId = "wanderly",
                IsDemo = true,
                Country = "United Arab Emirates",
                Title = "Dubai / UAE Express Tourist eVisa",
                Description = "Fast-track, 100% paperless electronic visa issued directly through GDRFA / ICP immigration. Trusted by over 25,000 Indian tourists and family travelers.",
                HeroImage = "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 99,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "uae-30-single", Name = "30-Day Express Tourist eVisa", ProcessingTime = "24 to 48 Hours", Fees = 6800m, Currency = "INR", Validity = "60 Days from issue", StayDuration = "30 Days", EntryType = "Single Entry" },
                        new VisaTypeDetail { Id = "uae-60-single", Name = "60-Day Leisure Long-Stay eVisa", ProcessingTime = "48 to 72 Hours", Fees = 11500m, Currency = "INR", Validity = "60 Days from issue", StayDuration = "60 Days", EntryType = "Single Entry" },
                        new VisaTypeDetail { Id = "uae-30-multi", Name = "30-Day Multiple Entry eVisa", ProcessingTime = "2 to 3 Working Days", Fees = 14200m, Currency = "INR", Validity = "60 Days from issue", StayDuration = "30 Days Total", EntryType = "Multiple Entry" }
                },
                DocumentsRequired = new List<string> { "Colour scan of Passport Front and Back pages (minimum 6 months validity)", "Passport-sized photograph with clear white background", "Confirmed round-trip flight booking (GujjuTours can assist with dummy tickets)", "PAN Card copy of primary applicant" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Is physical passport submission required?", Answer = "No! The UAE tourist visa is 100% electronic. You simply print the PDF eVisa sent to your email and present it at airport immigration." },
                        new FaqItem { Question = "Can minor children apply without parents?", Answer = "Children under 18 must apply alongside their father or mother with birth certificate copies attached." }
                }
            },
            new VisaService
            {
                Id = "visa-singapore-tourist",
                BrandId = "wanderly",
                IsDemo = true,
                Country = "Singapore",
                Title = "Singapore Tourist eVisa (Level 1 Authorized Submission)",
                Description = "Official electronic submission via Singapore ICA authorized visa agent. Delivered as electronic PDF with QR verification.",
                HeroImage = "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 99,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "sg-tourist-30", Name = "30-Day Multiple Entry Tourist Visa", ProcessingTime = "3 to 4 Working Days", Fees = 2900m, Currency = "INR", Validity = "Up to 2 Years", StayDuration = "Up to 30 Days per entry", EntryType = "Multiple Entry" }
                },
                DocumentsRequired = new List<string> { "Passport scan front & back", "Singapore Form 14A duly signed", "Two studio photos (35x45mm, matte finish)", "Covering letter explaining travel purpose", "Bank statement of past 3 months" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "How long is the Singapore visa valid for?", Answer = "Singapore immigration grants multiple entry validity ranging from 1 month up to 2 years at officer discretion." }
                }
            },
            new VisaService
            {
                Id = "visa-thailand-evisa",
                BrandId = "wanderly",
                IsDemo = true,
                Country = "Thailand",
                Title = "Thailand Tourist eVisa & Fast-Track Assistance",
                Description = "Electronic tourist visa pre-approval bypassing long airport queues at Bangkok and Phuket.",
                HeroImage = "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.8,
                SuccessRate = 99,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "th-evisa-60", Name = "60-Day Single Entry Tourist eVisa", ProcessingTime = "3 to 5 Working Days", Fees = 3200m, Currency = "INR", Validity = "90 Days", StayDuration = "60 Days", EntryType = "Single Entry" }
                },
                DocumentsRequired = new List<string> { "Passport bio page scan", "Photograph taken within 6 months", "Confirmed hotel booking voucher", "Flight itinerary" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Can Indian passport holders get Visa On Arrival?", Answer = "Yes, Visa On Arrival is available, but applying for eVisa in advance avoids the 1-2 hour queue at airport immigration." }
                }
            },
            new VisaService
            {
                Id = "visa-malaysia-evisa",
                BrandId = "wanderly",
                IsDemo = true,
                Country = "Malaysia",
                Title = "Malaysia eNTRI / Tourist eVisa",
                Description = "Official electronic travel authorization for Indian tourists visiting Kuala Lumpur and Penang.",
                HeroImage = "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.8,
                SuccessRate = 98,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "my-evisa-30", Name = "30-Day Single Entry Tourist eVisa", ProcessingTime = "2 to 3 Working Days", Fees = 2400m, Currency = "INR", Validity = "90 Days", StayDuration = "30 Days", EntryType = "Single Entry" }
                },
                DocumentsRequired = new List<string> { "Passport bio page scan", "White background digital photo", "Confirmed flight return ticket", "Hotel booking confirmation" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Is physical biometric appointment required?", Answer = "No, Malaysia tourist visa is completely online and received via email." }
                }
            },
            new VisaService
            {
                Id = "visa-vietnam-evisa",
                BrandId = "wanderly",
                IsDemo = true,
                Country = "Vietnam",
                Title = "Vietnam 30-Day / 90-Day Electronic Tourist Visa",
                Description = "Direct electronic visa approved by Vietnam Immigration Department with QR code verification.",
                HeroImage = "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 99,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "vn-evisa-30", Name = "30-Day Single Entry eVisa", ProcessingTime = "3 Working Days", Fees = 2100m, Currency = "INR", Validity = "30 Days", StayDuration = "30 Days", EntryType = "Single Entry" },
                        new VisaTypeDetail { Id = "vn-evisa-90", Name = "90-Day Multiple Entry eVisa", ProcessingTime = "3 to 4 Working Days", Fees = 4200m, Currency = "INR", Validity = "90 Days", StayDuration = "90 Days", EntryType = "Multiple Entry" }
                },
                DocumentsRequired = new List<string> { "Clear passport scan", "Square digital photo without spectacles" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Can I enter through any airport in Vietnam?", Answer = "Yes, the eVisa is accepted at all 8 international airports including Hanoi, Da Nang, and Ho Chi Minh City." }
                }
            },
            new VisaService
            {
                Id = "visa-sri-lanka-eta",
                BrandId = "wanderly",
                IsDemo = true,
                Country = "Sri Lanka",
                Title = "Sri Lanka Electronic Travel Authorization (ETA)",
                Description = "Fast-track electronic clearance issued within 24 hours for holidaymakers visiting Colombo, Kandy and Bentota.",
                HeroImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 100,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "lk-eta-30", Name = "30-Day Double Entry Tourist ETA", ProcessingTime = "12 to 24 Hours", Fees = 3600m, Currency = "INR", Validity = "180 Days", StayDuration = "30 Days", EntryType = "Double Entry" }
                },
                DocumentsRequired = new List<string> { "Passport bio page copy", "Travel dates" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Can I extend my stay in Sri Lanka?", Answer = "Yes, ETA holders can extend their stay up to 270 days at the Department of Immigration in Colombo." }
                }
            },
            new VisaService
            {
                Id = "visa-indonesia-voa",
                BrandId = "travelpro",
                IsDemo = true,
                Country = "Indonesia",
                Title = "Indonesia Bali Electronic Visa on Arrival (e-VOA)",
                Description = "Official electronic Visa on Arrival avoiding airport queues at Denpasar (DPS) and Jakarta (CGK).",
                HeroImage = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 100,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "id-evoa-30", Name = "30-Day e-VOA Tourist Clearance", ProcessingTime = "24 Hours", Fees = 45m, Currency = "USD", Validity = "90 Days to enter", StayDuration = "30 Days (Extendable)", EntryType = "Single Entry" }
                },
                DocumentsRequired = new List<string> { "Passport photo page with min 6 months validity", "Digital personal photo", "Return air ticket" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Can the 30-day e-VOA be extended in Bali?", Answer = "Yes, it can be extended online for an additional 30 days without visiting immigration." }
                }
            },
            new VisaService
            {
                Id = "visa-japan-tourist",
                BrandId = "travelpro",
                IsDemo = true,
                Country = "Japan",
                Title = "Japan Short-Term Single / Double Entry Tourist eVisa",
                Description = "Digital tourist visa for eligible international passport holders visiting Tokyo, Kyoto and Osaka.",
                HeroImage = "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 98,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "jp-evisa-90", Name = "90-Day Short-Term Tourist Visa", ProcessingTime = "5 Working Days", Fees = 55m, Currency = "USD", Validity = "90 Days", StayDuration = "Up to 90 Days", EntryType = "Single Entry" }
                },
                DocumentsRequired = new List<string> { "Valid passport scan", "Proof of financial stability (recent bank statement)", "Travel schedule / hotel bookings" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "How is the Japan eVisa verified at the airport?", Answer = "You display the 'Visa Issuance Notice' on your smartphone browser at airline check-in." }
                }
            },
            new VisaService
            {
                Id = "visa-singapore-entry",
                BrandId = "travelpro",
                IsDemo = true,
                Country = "Singapore",
                Title = "Singapore Electronic Arrival & Tourist Visa",
                Description = "Fast-track electronic submission for leisure and business travelers visiting Singapore.",
                HeroImage = "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 99,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "sg-evisa-intl", Name = "Singapore Tourist eVisa Service", ProcessingTime = "2 to 3 Working Days", Fees = 35m, Currency = "USD", Validity = "Up to 2 Years", StayDuration = "30 Days per visit", EntryType = "Multiple Entry" }
                },
                DocumentsRequired = new List<string> { "Passport bio page", "Digital photo with white background", "Hotel details" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Do US or EU passport holders need a visa?", Answer = "US and EU passport holders enjoy 90-day visa-free entry but must complete the SG Arrival Card." }
                }
            },
            new VisaService
            {
                Id = "visa-thailand-tourist",
                BrandId = "travelpro",
                IsDemo = true,
                Country = "Thailand",
                Title = "Thailand 60-Day Tourist eVisa Service",
                Description = "Official electronic tourist visa pre-cleared by Royal Thai Embassy with direct PDF delivery.",
                HeroImage = "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.8,
                SuccessRate = 99,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "th-tourist-60-intl", Name = "60-Day Single Entry eVisa", ProcessingTime = "3 to 4 Working Days", Fees = 48m, Currency = "USD", Validity = "90 Days", StayDuration = "60 Days", EntryType = "Single Entry" }
                },
                DocumentsRequired = new List<string> { "Passport valid for 6 months", "Financial proof ($700 USD per person)", "Flight & stay voucher" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Can this visa be extended while inside Thailand?", Answer = "Yes, it can be extended for an extra 30 days at any local Thai immigration office for 1,900 THB." }
                }
            },
            new VisaService
            {
                Id = "visa-vietnam-multi-entry",
                BrandId = "travelpro",
                IsDemo = true,
                Country = "Vietnam",
                Title = "Vietnam 90-Day Multiple Entry Tourist eVisa",
                Description = "Flexible 90-day electronic visa allowing multiple entries across Vietnam, Cambodia and Laos trips.",
                HeroImage = "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 99,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "vn-multi-90", Name = "90-Day Multiple Entry eVisa", ProcessingTime = "3 Working Days", Fees = 65m, Currency = "USD", Validity = "90 Days", StayDuration = "90 Days", EntryType = "Multiple Entry" }
                },
                DocumentsRequired = new List<string> { "Passport bio scan", "Digital portrait without glasses" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Can I enter via land border crossings?", Answer = "Yes, the 90-day eVisa is valid for 33 international entry ports including land borders with Laos and Cambodia." }
                }
            },
            new VisaService
            {
                Id = "visa-uae-tourist-intl",
                BrandId = "travelpro",
                IsDemo = true,
                Country = "United Arab Emirates",
                Title = "UAE Dubai 30/60 Days Multi-Country Tourist Visa",
                Description = "Electronic tourist visa for international visitors stopping over or holidaying in Dubai and Abu Dhabi.",
                HeroImage = "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 99,
                VisaTypes = new List<VisaTypeDetail>
                {
                        new VisaTypeDetail { Id = "uae-intl-30", Name = "30-Day Tourist Visa with COVID Insurance", ProcessingTime = "24 to 36 Hours", Fees = 89m, Currency = "USD", Validity = "60 Days to enter", StayDuration = "30 Days", EntryType = "Single Entry" }
                },
                DocumentsRequired = new List<string> { "Passport scan with 6 months validity", "Passport photo" },
                Faqs = new List<FaqItem>
                {
                        new FaqItem { Question = "Is health insurance included?", Answer = "Yes, basic medical and emergency insurance approved by UAE immigration is included in the fee." }
                }
            },
            // ==========================================
            // TECHNOHEAVEN (mytravel) - 2 B2B Visas (USD)
            // ==========================================
            new VisaService
            {
                Id = "th-visa-uae",
                BrandId = "mytravel",
                IsDemo = true,
                Country = "United Arab Emirates",
                Title = "UAE 30-Day & 60-Day Tourist e-Visa",
                Description = "Express B2B electronic UAE entry permit with medical insurance coverage and priority immigration processing.",
                HeroImage = "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 99,
                VisaTypes = new List<VisaTypeDetail>
                {
                    new VisaTypeDetail { Id = "th-uae-30", Name = "30-Day Single Entry Tourist e-Visa", ProcessingTime = "24 to 48 Hours", Fees = 95m, Currency = "USD", Validity = "60 Days from Issue", StayDuration = "30 Days", EntryType = "Single Entry" },
                    new VisaTypeDetail { Id = "th-uae-60", Name = "60-Day Multi-Entry Business Visa", ProcessingTime = "48 to 72 Hours", Fees = 165m, Currency = "USD", Validity = "60 Days from Issue", StayDuration = "60 Days", EntryType = "Multiple Entry" }
                },
                DocumentsRequired = new List<string> { "High-resolution Passport Front & Back Scan", "Digital Passport-Size Color Photo", "Confirmed Hotel Reservation / Sponsor Details" },
                Faqs = new List<FaqItem>
                {
                    new FaqItem { Question = "How fast is Express UAE e-Visa processed?", Answer = "B2B applications submitted before 1:00 PM GST are typically approved within 24 working hours." }
                }
            },
            new VisaService
            {
                Id = "th-visa-uk",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "UK Standard Visitor & Business Visa",
                Description = "End-to-end B2B UK visa concierge covering VFS biometric slot scheduling, document verification, and invitation letters.",
                Country = "United Kingdom",
                HeroImage = "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
                Rating = 4.9,
                SuccessRate = 98,
                VisaTypes = new List<VisaTypeDetail>
                {
                    new VisaTypeDetail { Id = "th-uk-std6m", Name = "6-Month Multiple Entry Standard Visitor", ProcessingTime = "10 to 15 Working Days", Fees = 185m, Currency = "USD", Validity = "6 Months", StayDuration = "Up to 180 Days", EntryType = "Multiple Entry" },
                    new VisaTypeDetail { Id = "th-uk-prio", Name = "Priority 5-Day Express Visitor Concierge", ProcessingTime = "5 Working Days", Fees = 495m, Currency = "USD", Validity = "6 Months", StayDuration = "Up to 180 Days", EntryType = "Multiple Entry" }
                },
                DocumentsRequired = new List<string> { "Valid Passport with 2 Blank Pages", "6-Month Certified Bank Statements", "Employment / Business Registration Letter", "Flight & Hotel Reservation" },
                Faqs = new List<FaqItem>
                {
                    new FaqItem { Question = "Does the fee include priority VFS slot scheduling?", Answer = "Yes, our concierge handles application filing and biometric appointment booking." }
                }
            }
        };

        AddMissingEntities(db, visas, v => v.Id, existingIds);
    }

    private static void SeedRestaurants(AppDbContext db)
    {
        var existingIds = new HashSet<string>(db.RestaurantItems.AsNoTracking().Select(r => r.Id), StringComparer.OrdinalIgnoreCase);

        var restaurants = new List<RestaurantItem>
        {
            new RestaurantItem
            {
                Id = "rest-rasoi-ghar-dubai",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Rasoi Ghar Restaurant Dubai",
                Cuisine = "100% Pure Vegetarian & Jain Gujarati/Rajasthani Thali",
                City = "Dubai",
                Country = "United Arab Emirates",
                PriceLevel = "₹₹ (Moderate)",
                Address = "Zainal Mohebi Plaza, Sheikh Khalifa Bin Zayed St, Karama, Dubai",
                OpeningHours = "12:00 PM – 3:30 PM, 7:00 PM – 11:30 PM",
                Phone = "+971 4 388 5711",
                Rating = 4.9,
                ReviewsCount = 420,
                Images = new List<string> { "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Unlimited Grand Royal Thali served in bronze katoris", "Daily changing menu with Dal Baati Churma, Gujarati Kadi, and Khichdi", "100% No Onion, No Garlic, No Root vegetables Jain counter", "Freshly baked Phulkas and hot Jalebi with Rabdi" },
                Features = new List<string> { "100% Pure Vegetarian", "Strict Jain Separation", "Free Valet Parking", "Family Seating & Kids Highchairs" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Bhavik Doshi", AuthorLocation = "Ahmedabad, India", Rating = 5, Title = "Tasted just like home in Gujarat", Comment = "Exceptional service by staff. They ensure every item served is strictly Jain compliant.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-maharaja-bhog-dubai",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Maharaja Bhog Dubai",
                Cuisine = "Royal Vegetarian Feast & Unlimited Gujarati-Rajasthani Thali",
                City = "Dubai",
                Country = "United Arab Emirates",
                PriceLevel = "₹₹ (Moderate)",
                Address = "Hamsah A Building, Ansar Gallery, Al Karama, Dubai",
                OpeningHours = "12:00 PM – 3:30 PM, 7:00 PM – 11:30 PM",
                Phone = "+971 4 396 4999",
                Rating = 4.8,
                ReviewsCount = 380,
                Images = new List<string> { "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Royal 30-item Thali", "Kesari Shrikhand", "Dal Baati Churma", "Paneer Lababdar", "Moong Dal Halwa" },
                Features = new List<string> { "100% Pure Vegetarian", "Special Jain Thali", "Traditional Bronze Dinnerware", "Valet Parking" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Rakesh Zaveri", AuthorLocation = "Surat, India", Rating = 4.9, Title = "Royal treatment and endless food", Comment = "Staff kept serving hot puries and sweets until we couldn't eat another bite.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-kailash-parbat-dubai",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Kailash Parbat Dubai",
                Cuisine = "Authentic Sindhi Specialties, Mumbai Chaat & Jain Dining",
                City = "Dubai",
                Country = "United Arab Emirates",
                PriceLevel = "₹₹ (Moderate)",
                Address = "Al Seef St, Bur Dubai & Dubai Marina, Dubai",
                OpeningHours = "11:00 AM – 11:30 PM",
                Phone = "+971 4 396 0663",
                Rating = 4.8,
                ReviewsCount = 350,
                Images = new List<string> { "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Pani Puri with Mineral Water", "Sindhi Kadi Chawal", "Chole Bhature", "Sev Puri", "Kulfi Falooda" },
                Features = new List<string> { "Pure Vegetarian", "Custom Jain Preparations", "Outdoor Seating Facing Creek", "Takeaway & Delivery" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Nidhi Mehta", AuthorLocation = "Mumbai, India", Rating = 4.8, Title = "Best chaat in Dubai", Comment = "Felt like being back in Mumbai. Crisp puris and fresh chutneys.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-govindas-bangkok",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Govinda's Pure Vegetarian Bangkok",
                Cuisine = "100% Satvik & Jain Italian / North Indian Vegetarian",
                City = "Bangkok",
                Country = "Thailand",
                PriceLevel = "₹₹ (Moderate)",
                Address = "Sukhumvit Soi 22, Klongtoey, Bangkok",
                OpeningHours = "11:30 AM – 3:00 PM, 6:00 PM – 11:00 PM",
                Phone = "+66 2 663 4970",
                Rating = 4.9,
                ReviewsCount = 290,
                Images = new List<string> { "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Wood-fired Jain Pizzas without onion/garlic", "Creamy Dal Makhani", "Homemade Eggless Gnocchi", "Paneer Tikka" },
                Features = new List<string> { "100% Pure Vegetarian", "Eggless Kitchen", "Dedicated Jain Menu", "Walking Distance to Asok BTS" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Manoj Sanghvi", AuthorLocation = "Rajkot, India", Rating = 5, Title = "A savior for Jain travelers in Bangkok", Comment = "The wood fired pizza with Jain tomato sauce was fantastic.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-shiv-sagar-dubai",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Shiv Sagar Dubai",
                Cuisine = "Iconic Mumbai Fast Food, Pav Bhaji & South Indian",
                City = "Dubai",
                Country = "United Arab Emirates",
                PriceLevel = "₹ (Budget-Friendly)",
                Address = "Park Regis Building, Karama, Dubai",
                OpeningHours = "08:00 AM – 11:30 PM",
                Phone = "+971 4 396 7080",
                Rating = 4.8,
                ReviewsCount = 410,
                Images = new List<string> { "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Jain Special Pav Bhaji (Made with banana and tomato)", "Crisp Masala Dosa with Sambar", "Veg Triple Schezwan Fried Rice", "Falooda" },
                Features = new List<string> { "Pure Veg", "Quick Service", "Breakfast Special Idli/Vada", "Jain Friendly" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Ketan Shah", AuthorLocation = "Vadodara, India", Rating = 4.9, Title = "Best Jain pav bhaji in UAE", Comment = "Tastes identical to Chowpatty Mumbai. Super fast service.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-navratna-colombo",
                BrandId = "wanderly",
                IsDemo = true,
                Name = "Navratna Pure Vegetarian Colombo",
                Cuisine = "Fine Dining North & South Indian Jain Cuisine",
                City = "Colombo",
                Country = "Sri Lanka",
                PriceLevel = "₹₹ (Moderate)",
                Address = "Taj Samudra, Galle Face Centre Rd, Colombo",
                OpeningHours = "12:30 PM – 3:00 PM, 7:00 PM – 11:00 PM",
                Phone = "+94 11 244 6622",
                Rating = 4.9,
                ReviewsCount = 270,
                Images = new List<string> { "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Shahi Paneer Jain Style", "Dum Biryani with Mint Raita", "Saffron Rasmalai", "South Indian Filter Coffee" },
                Features = new List<string> { "Fine Dining", "Pure Veg Cert", "Ocean View Ambiance", "Private Dining Rooms" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Pooja Parikh", AuthorLocation = "Ahmedabad, India", Rating = 5, Title = "Luxury dining facing the ocean in Colombo", Comment = "The Jain curries were delicious and non-greasy.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-locavore-bali",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Locavore NXT Ubud Bali",
                Cuisine = "Hyper-Local Contemporary Indonesian Gastronomy",
                City = "Bali",
                Country = "Indonesia",
                PriceLevel = "$$$$ (Fine Dining)",
                Address = "Jl. Dewisita No. 10, Ubud, Bali",
                OpeningHours = "6:00 PM – 11:00 PM (Tue - Sat)",
                Phone = "+62 361 977 733",
                Rating = 4.9,
                ReviewsCount = 380,
                Images = new List<string> { "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "16-course modern Indonesian tasting menu celebrating indigenous farmers", "Heritage Balinese heirloom rice infused with galangal and coconut", "Fermented wild mountain berries with tropical cacao", "Natural wine and artisanal botanical cocktail pairing" },
                Features = new List<string> { "Asia's 50 Best Restaurants", "Zero-Waste Kitchen", "Open Kitchen Counter", "Reservation Required 3 Weeks in Advance" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Liam Henderson", AuthorLocation = "Sydney, Australia", Rating = 5, Title = "Mind-blowing culinary art", Comment = "Every course tells a story of an Indonesian island. Best dinner in Southeast Asia.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-supanniga-bangkok",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Supanniga Eating Room Bangkok",
                Cuisine = "Chao Phraya Riverside Heritage Thai Recipes",
                City = "Bangkok",
                Country = "Thailand",
                PriceLevel = "$$ (Moderate)",
                Address = "392/25-26 Maha Rat Rd, Phra Borom Maha Ratchawang, Bangkok",
                OpeningHours = "11:30 AM – 10:00 PM",
                Phone = "+66 2 015 4224",
                Rating = 4.8,
                ReviewsCount = 320,
                Images = new List<string> { "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Grandmother's Massaman Curry with slow-cooked beef", "Crispy Catfish with green mango salad", "Pad Thai with river prawns", "Mango Sticky Rice" },
                Features = new List<string> { "Wat Arun Sunset View", "Outdoor Riverside Deck", "Cocktail Bar", "Vegetarian Thai Options" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Amelia Clark", AuthorLocation = "London, UK", Rating = 4.9, Title = "Wat Arun view at sunset is breathtaking", Comment = "The Massaman curry was the best I've tasted in Bangkok.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-candlenut-singapore",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Candlenut Singapore",
                Cuisine = "World's First Michelin-Starred Peranakan & Straits Kitchen",
                City = "Singapore",
                Country = "Singapore",
                PriceLevel = "$$$ (Upscale)",
                Address = "17A Dempsey Rd, Singapore 249676",
                OpeningHours = "12:00 PM – 3:00 PM, 6:00 PM – 10:00 PM",
                Phone = "+65 1800 304 2288",
                Rating = 4.9,
                ReviewsCount = 410,
                Images = new List<string> { "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Ayam Buah Keluak (black nut curry)", "Blue Swimmer Crab Curry with turmeric and galangal", "Kueh Salat dessert", "Westholme Wagyu Rendang" },
                Features = new List<string> { "1 Michelin Star", "Lush Dempsey Hill Forest Setting", "Ah-ma-kase Tasting Menu", "Sommelier Wine List" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Julian Wong", AuthorLocation = "Singapore", Rating = 5, Title = "Peranakan cooking elevated to fine art", Comment = "Chef Malcolm Lee's Buah Keluak is unmatched anywhere.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-narisawa-tokyo",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Narisawa Tokyo",
                Cuisine = "Innovative Satoyama Gastronomy & Japanese Forest Cuisine",
                City = "Tokyo",
                Country = "Japan",
                PriceLevel = "$$$$ (Fine Dining)",
                Address = "2 Chome-6-15 Minamiaoyama, Minato City, Tokyo",
                OpeningHours = "12:00 PM – 3:00 PM, 6:00 PM – 9:30 PM",
                Phone = "+81 3 5785 1790",
                Rating = 4.9,
                ReviewsCount = 450,
                Images = new List<string> { "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "'Bread of the Forest' baked live at the table", "Satoyama Scenery seasonal soup", "Charcoal-grilled Kobe Beef", "Kiso cedarwood smoked cedar fish" },
                Features = new List<string> { "2 Michelin Stars", "Sustainable Gastronomy Pioneer", "World's 50 Best Legend", "Japanese Sake Pairings" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Frederic Laurent", AuthorLocation = "Geneva, Switzerland", Rating = 5, Title = "An unforgettable sensory journey", Comment = "Chef Yoshihiro Narisawa brings the Japanese forest directly to the plate.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-blue-elephant-phuket",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Blue Elephant Royal Thai Phuket",
                Cuisine = "Royal Thai Cuisine in Historic Sino-Portuguese Mansion",
                City = "Phuket",
                Country = "Thailand",
                PriceLevel = "$$$ (Upscale)",
                Address = "96 Krabi Road, Tambon Talat Nuea, Phuket Town",
                OpeningHours = "11:30 AM – 10:30 PM",
                Phone = "+66 76 354 355",
                Rating = 4.8,
                ReviewsCount = 360,
                Images = new List<string> { "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Royal Green Curry with chicken dumplings", "Black Pepper Crab Phuket style", "Tom Kha Gai in young coconut", "Crispy Duck with tamarind sauce" },
                Features = new List<string> { "1903 Phra Pitak Chinprada Mansion", "Cooking School Onsite", "Lush Governor's Gardens", "Classic High Ceilings" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Hannah Scott", AuthorLocation = "Auckland, New Zealand", Rating = 4.9, Title = "Stunning mansion and exceptional food", Comment = "The history of the mansion and the presentation of dishes made it magical.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "rest-morning-glory-hoian",
                BrandId = "travelpro",
                IsDemo = true,
                Name = "Morning Glory Signature Hoi An & Da Nang",
                Cuisine = "Authentic Central Vietnamese Heritage Street Cuisine",
                City = "Da Nang",
                Country = "Vietnam",
                PriceLevel = "$$ (Moderate)",
                Address = "106 Nguyen Thai Hoc St, Old Town, Hoi An / Da Nang",
                OpeningHours = "10:00 AM – 10:00 PM",
                Phone = "+84 235 3241 555",
                Rating = 4.8,
                ReviewsCount = 390,
                Images = new List<string> { "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80", "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80" },
                MenuHighlights = new List<string> { "Cao Lau noodles with heritage smoked pork", "White Rose dumplings (Banh Bao Banh Vac)", "Crispy Banh Xeo pancakes with fresh herbs", "Lemongrass Chicken Claypot" },
                Features = new List<string> { "Historic French-Colonial Shophouse", "Open Street Food Cooking Theater", "Vegetarian Buddhist Options", "Craft Local Beer" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Lucia Rossi", AuthorLocation = "Milan, Italy", Rating = 4.9, Title = "Best Cao Lau in all of Vietnam", Comment = "The open kitchen shows the noodles being freshly prepared. Incredible flavors.", Date = "October 2026" }
                }
            },
            // ==========================================
            // TECHNOHEAVEN (mytravel) - 3 Fine Dining & Hospitality Venues (USD)
            // ==========================================
            new RestaurantItem
            {
                Id = "th-rest-ossiano-dubai",
                BrandId = "mytravel",
                IsDemo = true,
                Name = "Ossiano Underwater Dining, Atlantis",
                Cuisine = "Progressive Coastal Michelin Tasting Menu",
                City = "Dubai",
                Country = "United Arab Emirates",
                PriceLevel = "$$$$ (Ultra Fine Dining)",
                Address = "Atlantis The Palm, Crescent Rd, Palm Jumeirah, Dubai",
                OpeningHours = "06:00 PM – 11:30 PM",
                Phone = "+971 4 426 2626",
                Rating = 4.9,
                ReviewsCount = 415,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"
                },
                MenuHighlights = new List<string> { "11-Course Underwater Degustation Menu", "Oscietra Caviar & Hokkaido Scallop", "Sommelier Wine Pairing" },
                Features = new List<string> { "Floor-to-Ceiling Ambassador Lagoon View", "Michelin Starred", "VIP Corporate Dining" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Richard Thornton", AuthorLocation = "Zurich, Switzerland", Rating = 5.0, Title = "Extraordinary underwater setting", Comment = "Floor-to-ceiling aquarium tables with refined tasting courses.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "th-rest-sketch-london",
                BrandId = "mytravel",
                IsDemo = true,
                Name = "Sketch Mayfair Gallery & Lecture Room",
                Cuisine = "Contemporary European Haute Cuisine & Afternoon Tea",
                City = "London",
                Country = "United Kingdom",
                PriceLevel = "$$$$ (Luxury Dining)",
                Address = "9 Conduit Street, Mayfair, London W1S 2XG",
                OpeningHours = "11:30 AM – 11:45 PM",
                Phone = "+44 20 7659 4500",
                Rating = 4.8,
                ReviewsCount = 520,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
                },
                MenuHighlights = new List<string> { "Three-Michelin-Starred Lecture Room Menu", "Signature Mayfair Champagne Afternoon Tea", "Artisan Patisserie Selection" },
                Features = new List<string> { "3 Michelin Stars", "Mayfair Private Dining Suites", "Dedicated Sommelier" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Evelyn Brooks", AuthorLocation = "London, UK", Rating = 4.9, Title = "Mayfair culinary icon", Comment = "Flawless service and bespoke art interiors for VIP guests.", Date = "October 2026" }
                }
            },
            new RestaurantItem
            {
                Id = "th-rest-kikunoi-kyoto",
                BrandId = "mytravel",
                IsDemo = true,
                Name = "Kikunoi Honten Kaiseki, Kyoto",
                Cuisine = "Traditional Imperial Japanese Kaiseki",
                City = "Kyoto",
                Country = "Japan",
                PriceLevel = "$$$$ (Three Michelin Stars)",
                Address = "459 Shimokawaracho, Higashiyama Ward, Kyoto",
                OpeningHours = "12:00 PM – 09:30 PM",
                Phone = "+81 75 561 0015",
                Rating = 5.0,
                ReviewsCount = 280,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
                },
                MenuHighlights = new List<string> { "Seasonal Kyoto Kaiseki 10-Course", "Matsutake & Wagyu Dashi", "Matcha Tea Ceremony Dessert" },
                Features = new List<string> { "Private Tatami Garden Suites", "English Concierge Menu", "Advance Corporate Booking" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Arthur Pendelton", AuthorLocation = "San Francisco, USA", Rating = 5.0, Title = "Masterpiece of Kyoto dining", Comment = "Private garden tatami room was extraordinary.", Date = "September 2026" }
                }
            }
        };

        foreach (var r in restaurants)
        {
            var existing = db.RestaurantItems.Find(r.Id);
            if (existing == null)
            {
                db.RestaurantItems.Add(r);
            }
            else
            {
                existing.Images = r.Images;
            }
        }
    }

    private static void SeedFlightOffers(AppDbContext db)
    {
        var existingIds = new HashSet<string>(db.FlightOffers.AsNoTracking().Select(f => f.Id), StringComparer.OrdinalIgnoreCase);

        var flights = new List<FlightOffer>
        {
            new FlightOffer
            {
                Id = "flt-ek501-bom-dxb",
                BrandId = "wanderly",
                IsDemo = true,
                Airline = "Emirates",
                FlightNumber = "EK 501",
                OriginCity = "Mumbai",
                DestinationCity = "Dubai",
                OriginAirport = "Chhatrapati Shivaji Maharaj International (BOM)",
                DestinationAirport = "Dubai International Airport (DXB)",
                DepartureTime = "04:30 AM",
                ArrivalTime = "06:15 AM",
                Duration = "3h 15m",
                Stops = "Non-Stop",
                CabinClass = "Economy",
                Price = 18500m,
                Currency = "INR",
                BaggageAllowance = "30 Kg Check-in + 7 Kg Cabin",
                MealIncluded = "Complimentary Pure Veg & Jain Meal Support",
                AvailableSeats = 18,
                AirlineLogo = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=300&q=80",
                Inclusions = new List<string> { "In-flight ICE Entertainment", "Complimentary Hot Meals", "Free Seat Selection", "USB Charging at Every Seat" }
            },
            new FlightOffer
            {
                Id = "flt-ai995-del-dxb",
                BrandId = "wanderly",
                IsDemo = true,
                Airline = "Air India",
                FlightNumber = "AI 995",
                OriginCity = "Delhi",
                DestinationCity = "Dubai",
                OriginAirport = "Indira Gandhi International (DEL)",
                DestinationAirport = "Dubai International Airport (DXB)",
                DepartureTime = "09:15 AM",
                ArrivalTime = "11:45 AM",
                Duration = "4h 00m",
                Stops = "Non-Stop",
                CabinClass = "Economy",
                Price = 16900m,
                Currency = "INR",
                BaggageAllowance = "25 Kg Check-in + 7 Kg Cabin",
                MealIncluded = "Complimentary Hot Indian Breakfast",
                AvailableSeats = 24,
                AirlineLogo = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=300&q=80",
                Inclusions = new List<string> { "Beverage Service", "Indian Vegetarian Thali Meal", "Priority Baggage" }
            },
            new FlightOffer
            {
                Id = "flt-6e1401-amd-dxb",
                BrandId = "wanderly",
                IsDemo = true,
                Airline = "IndiGo",
                FlightNumber = "6E 1401",
                OriginCity = "Ahmedabad",
                DestinationCity = "Dubai",
                OriginAirport = "Sardar Vallabhbhai Patel International (AMD)",
                DestinationAirport = "Dubai International Airport (DXB)",
                DepartureTime = "18:20 PM",
                ArrivalTime = "20:10 PM",
                Duration = "3h 20m",
                Stops = "Non-Stop",
                CabinClass = "Economy",
                Price = 14200m,
                Currency = "INR",
                BaggageAllowance = "20 Kg Check-in + 7 Kg Cabin",
                MealIncluded = "Pre-booked Jain Sandwich & Juice",
                AvailableSeats = 12,
                AirlineLogo = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=300&q=80",
                Inclusions = new List<string> { "Direct Flight", "Web Check-in Assistance", "Direct Terminal 1 Entry" }
            },
            new FlightOffer
            {
                Id = "flt-mh195-bom-kul",
                BrandId = "travelpro",
                IsDemo = true,
                Airline = "Malaysia Airlines",
                FlightNumber = "MH 195",
                OriginCity = "Mumbai",
                DestinationCity = "Kuala Lumpur",
                OriginAirport = "Chhatrapati Shivaji Maharaj International (BOM)",
                DestinationAirport = "Kuala Lumpur International (KUL)",
                DepartureTime = "23:25 PM",
                ArrivalTime = "07:15 AM",
                Duration = "5h 20m",
                Stops = "Non-Stop",
                CabinClass = "Economy",
                Price = 22400m,
                Currency = "INR",
                BaggageAllowance = "30 Kg Check-in + 7 Kg Cabin",
                MealIncluded = "Full Hot Meal with Vegetarian Asian Choices",
                AvailableSeats = 16,
                AirlineLogo = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=300&q=80",
                Inclusions = new List<string> { "Overnight Flight", "Seatback Screens", "Pillow & Blanket Kit" }
            },
            new FlightOffer
            {
                Id = "flt-ak9327-kul-lgk",
                BrandId = "travelpro",
                IsDemo = true,
                Airline = "AirAsia",
                FlightNumber = "AK 9327",
                OriginCity = "Kuala Lumpur",
                DestinationCity = "Langkawi",
                OriginAirport = "Kuala Lumpur International Terminal 2 (klia2)",
                DestinationAirport = "Langkawi International Airport (LGK)",
                DepartureTime = "10:15 AM",
                ArrivalTime = "11:20 AM",
                Duration = "1h 05m",
                Stops = "Non-Stop",
                CabinClass = "Economy",
                Price = 38m,
                Currency = "USD",
                BaggageAllowance = "20 Kg Checked + 7 Kg Cabin",
                MealIncluded = "Santan Malaysian Snack Box",
                AvailableSeats = 32,
                AirlineLogo = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=300&q=80",
                Inclusions = new List<string> { "Express Island Shuttle Flight", "Low Carbon Fleet", "Instant Boarding Pass" }
            },
            // ==========================================
            // TECHNOHEAVEN (mytravel) - 3 B2B Executive Flights (USD)
            // ==========================================
            new FlightOffer
            {
                Id = "th-flt-ek501",
                BrandId = "mytravel",
                IsDemo = true,
                Airline = "Emirates",
                FlightNumber = "EK 501",
                OriginCity = "London",
                DestinationCity = "Dubai",
                OriginAirport = "London Heathrow Airport (LHR)",
                DestinationAirport = "Dubai International Airport (DXB)",
                DepartureTime = "09:10 AM",
                ArrivalTime = "07:55 PM",
                Duration = "6h 45m",
                Stops = "Non-Stop",
                CabinClass = "Business Class",
                Price = 2450m,
                Currency = "USD",
                BaggageAllowance = "40 Kg Checked + 2 Cabin Bags",
                MealIncluded = "Gourmet Multi-Course & Onboard Lounge",
                AvailableSeats = 12,
                AirlineLogo = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=300&q=80",
                Inclusions = new List<string> { "Chauffeur-Drive Airport Transfer", "Emirates Business Lounge Access", "Lie-Flat Suite Seat" }
            },
            new FlightOffer
            {
                Id = "th-flt-ba106",
                BrandId = "mytravel",
                IsDemo = true,
                Airline = "British Airways",
                FlightNumber = "BA 106",
                OriginCity = "Dubai",
                DestinationCity = "London",
                OriginAirport = "Dubai International Airport (DXB)",
                DestinationAirport = "London Heathrow Airport (LHR)",
                DepartureTime = "02:15 AM",
                ArrivalTime = "06:45 AM",
                Duration = "7h 30m",
                Stops = "Non-Stop",
                CabinClass = "Club World",
                Price = 2190m,
                Currency = "USD",
                BaggageAllowance = "46 Kg Checked + 2 Cabin Bags",
                MealIncluded = "A La Carte Dining & High Tea",
                AvailableSeats = 14,
                AirlineLogo = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80",
                Inclusions = new List<string> { "Club Suite Direct Aisle Access", "Galleries Lounge Access", "Fast-Track Immigration" }
            },
            new FlightOffer
            {
                Id = "th-flt-sq321",
                BrandId = "mytravel",
                IsDemo = true,
                Airline = "Singapore Airlines",
                FlightNumber = "SQ 321",
                OriginCity = "London",
                DestinationCity = "Singapore",
                OriginAirport = "London Heathrow Airport (LHR)",
                DestinationAirport = "Singapore Changi Airport (SIN)",
                DepartureTime = "10:05 PM",
                ArrivalTime = "06:15 PM",
                Duration = "13h 10m",
                Stops = "Non-Stop",
                CabinClass = "Business Class",
                Price = 3120m,
                Currency = "USD",
                BaggageAllowance = "40 Kg Checked + 7 Kg Cabin",
                MealIncluded = "Book The Cook Michelin Dining",
                AvailableSeats = 8,
                AirlineLogo = "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=300&q=80",
                Inclusions = new List<string> { "SilverKris Lounge Access", "Book The Cook Meal Selection", "Unlimited High-Speed Wi-Fi" }
            }
        };

        AddMissingEntities(db, flights, f => f.Id, existingIds);
    }

    private static void SeedCruises(AppDbContext db)
    {
        var existingIds = new HashSet<string>(db.Cruises.AsNoTracking().Select(c => c.Id), StringComparer.OrdinalIgnoreCase);

        var cruises = new List<Cruise>
        {
            new Cruise
            {
                Id = "cruise-dubai-marina-glass-dhow",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Dubai Marina Luxury Glass Dhow Cruise & Jain Buffet",
                Subtitle = "Illuminated evening cruise through Dubai Marina, JBR, and Ain Dubai with live Tanoura",
                CruiseLine = "Lotus & Dhow Luxury Charters",
                ShipName = "Al Mansoor Luxury Glass Dhow",
                DeparturePort = "Dubai Marina Pier 7",
                City = "Dubai",
                Country = "United Arab Emirates",
                DurationDays = 1,
                DurationNights = 0,
                Price = 2650m,
                Currency = "INR",
                Badge = "Bestseller Evening Cruise",
                Rating = 4.8,
                ReviewsCount = 390,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                },
                PortsOfCall = new List<string> { "Dubai Marina Pier 7", "JBR The Beach Lagoon", "Bluewaters & Ain Dubai", "Dubai Harbour" },
                Inclusions = new List<string> { "2-Hour Marina Canal Cruise", "Unlimited 5-Star International & Jain Buffet", "Red Carpet Welcome Drink", "Live Tanoura Dance Performance", "Fully Air-Conditioned Lower Deck & Open Upper Deck" },
                Exclusions = new List<string> { "Hotel transfers (available as add-on)", "Alcoholic beverages" },
                SailingDates = new List<string> { "Daily 18:30 Sunset Sail", "Daily 20:30 Starlight Sail" },
                CabinTypes = new List<CruiseCabinType>
                {
                    new CruiseCabinType { Id = "cab-lower-deck", Name = "Lower Deck Glass Saloon", Occupancy = "Tables of 2 to 8", Deck = "Main Deck", Size = "Panoramic Glass", PricePerPerson = 2650m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Air Conditioned", "Buffet Access", "Window Seats" } },
                    new CruiseCabinType { Id = "cab-upper-sky", Name = "Upper Open Sky Deck", Occupancy = "Tables of 2 to 8", Deck = "Sky Deck", Size = "Open Air Panoramic", PricePerPerson = 3200m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Unobstructed Views", "Live Entertainment Front Row", "Skyline Photo Ops" } }
                },
                Itinerary = new List<CruiseItineraryDay>
                {
                    new CruiseItineraryDay { Day = 1, Port = "Dubai Marina Pier 7", Arrive = "20:00", Depart = "20:30", Activity = "Welcome drinks & red carpet boarding" },
                    new CruiseItineraryDay { Day = 1, Port = "Ain Dubai Bluewaters", Arrive = "21:15", Depart = "21:45", Activity = "Tanoura dance & gourmet Jain dinner under lit skyline" },
                    new CruiseItineraryDay { Day = 1, Port = "Dubai Marina Pier 7", Arrive = "22:30", Depart = "22:30", Activity = "Disembarkation with souvenir photos" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Prashant Shah", AuthorLocation = "Mumbai, India", Rating = 5, Title = "Spectacular views and delicious Jain food", Comment = "Seeing Dubai Marina towers lit up while eating hot fresh vegetarian food was magical.", Date = "October 2026" }
                }
            },
            new Cruise
            {
                Id = "cruise-alleppey-houseboat",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Alleppey Backwaters Private Houseboat Day Cruise & Sadhya",
                Subtitle = "Glide along emerald canals, paddy fields, and tranquil lagoons with fresh vegetarian lunch",
                CruiseLine = "Kerala Heritage Houseboats",
                ShipName = "Kettuvallam Royal Heritage 02",
                DeparturePort = "Punnamada Finishing Point Jetty",
                City = "Alleppey",
                Country = "India",
                DurationDays = 1,
                DurationNights = 0,
                Price = 7500m,
                Currency = "INR",
                Badge = "Private Exclusive Sail",
                Rating = 4.9,
                ReviewsCount = 280,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80"
                },
                PortsOfCall = new List<string> { "Punnamada Lake", "Vembanad Open Waters", "Kainakary Village Canals", "R-Block Paddy Fields" },
                Inclusions = new List<string> { "Private Exclusive Houseboat with Captain & Cook", "Traditional 24-dish Kerala Vegetarian Sadhya on Banana Leaf", "Afternoon Tea with Banana Fritters & Chai", "Village walking stopover" },
                Exclusions = new List<string> { "Personal transfers to jetty" },
                SailingDates = new List<string> { "Daily Departures at 11:30 AM" },
                CabinTypes = new List<CruiseCabinType>
                {
                    new CruiseCabinType { Id = "cab-day-deck", Name = "Private Day Cruise Open Deck", Occupancy = "Up to 6 Guests", Deck = "Main Lounge", Size = "45 sq.m", PricePerPerson = 7500m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Cushioned Cane Sofas", "Dining Table", "Private Restroom" } },
                    new CruiseCabinType { Id = "cab-ac-bedroom", Name = "1-Bedroom AC Luxury Suite (Overnight option)", Occupancy = "2 Adults", Deck = "Lower Deck", Size = "28 sq.m", PricePerPerson = 12500m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Queen Bed", "Split AC", "Ensuite Bathroom" } }
                },
                Itinerary = new List<CruiseItineraryDay>
                {
                    new CruiseItineraryDay { Day = 1, Port = "Punnamada Jetty", Arrive = "11:30", Depart = "12:00", Activity = "Tender coconut welcome & sailing into Vembanad Lake" },
                    new CruiseItineraryDay { Day = 1, Port = "Kainakary", Arrive = "13:30", Depart = "15:00", Activity = "Traditional vegetarian feast served while anchored" },
                    new CruiseItineraryDay { Day = 1, Port = "Punnamada Jetty", Arrive = "17:30", Depart = "17:30", Activity = "Sunset return with hot tea & snacks" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Nilesh Mehta", AuthorLocation = "Rajkot, India", Rating = 5, Title = "Peaceful backwaters and heartwarming hospitality", Comment = "Cook made fresh Jain food separately without any root vegetables. Unforgettable experience.", Date = "October 2026" }
                }
            },
            new Cruise
            {
                Id = "cruise-halong-paradise",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Paradise Grand Luxury Cruise Ha Long Bay",
                Subtitle = "Overnight 5-star boutique junk sailing among 2,000 limestone islets with gourmet dining and kayaking",
                CruiseLine = "Paradise Vietnam Cruises",
                ShipName = "Paradise Grand Explorer",
                DeparturePort = "Tuan Chau International Marina",
                City = "Hanoi",
                Country = "Vietnam",
                DurationDays = 2,
                DurationNights = 1,
                Price = 18500m,
                Currency = "INR",
                Badge = "5★ Luxury Sailing",
                Rating = 4.9,
                ReviewsCount = 310,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
                },
                PortsOfCall = new List<string> { "Tuan Chau Marina", "Sung Sot Surprise Cave", "Ti Top Island Beach", "Luon Cave Lagoon" },
                Inclusions = new List<string> { "1 Night 5-Star Balcony Stateroom", "Full Board Gourmet Meals (Lunch, Banquet Dinner, Breakfast, Brunch)", "Bamboo Boat / Kayak Excursion in Luon Cave", "Sunrise Tai Chi Class on Sundeck", "Cooking Demonstration" },
                Exclusions = new List<string> { "Limousine transfer Hanoi-Halong (available as add-on)", "Spa treatments" },
                SailingDates = new List<string> { "Every Tuesday, Thursday, Saturday" },
                CabinTypes = new List<CruiseCabinType>
                {
                    new CruiseCabinType { Id = "cab-grand-balcony", Name = "Grand Balcony Stateroom", Occupancy = "2 Adults", Deck = "Deck 2", Size = "32 sq.m", PricePerPerson = 18500m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Private Sea View Balcony", "Bathtub Facing Bay", "Minibar", "Safety Box" } },
                    new CruiseCabinType { Id = "cab-captain-suite", Name = "Captain's Panoramic Suite", Occupancy = "2 Adults, 1 Child", Deck = "Deck 3 Bow", Size = "50 sq.m", PricePerPerson = 28000m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "180-Degree Forward Glass View", "Private Sundeck Area", "Jacuzzi", "Butler Service" } }
                },
                Itinerary = new List<CruiseItineraryDay>
                {
                    new CruiseItineraryDay { Day = 1, Port = "Tuan Chau Marina", Arrive = "11:30", Depart = "12:15", Activity = "Embarkation and welcome lunch sailing into Ha Long Bay" },
                    new CruiseItineraryDay { Day = 1, Port = "Sung Sot Cave", Arrive = "14:30", Depart = "16:00", Activity = "Guided cave exploration and kayaking" },
                    new CruiseItineraryDay { Day = 2, Port = "Ti Top Island", Arrive = "07:30", Depart = "09:00", Activity = "Hike to panoramic summit and morning swim" },
                    new CruiseItineraryDay { Day = 2, Port = "Tuan Chau Marina", Arrive = "11:00", Depart = "11:00", Activity = "Farewell buffet brunch and disembarkation" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sneha Kapadia", AuthorLocation = "Baroda, India", Rating = 5, Title = "Ha Long Bay cruise was out of this world", Comment = "Unreal scenery. Staff prepared customized vegetarian noodles and spring rolls every meal.", Date = "October 2026" }
                }
            },
            new Cruise
            {
                Id = "cruise-langkawi-sunset-catamaran",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Langkawi Sunset Dinner Cruise with Saltwater Jacuzzi Net",
                Subtitle = "Sail through Andaman archipelago, enjoy natural saltwater jacuzzi, and barbecue dinner",
                CruiseLine = "Crystal Yacht Holidays Langkawi",
                ShipName = "Crystal Twin Catamaran 48",
                DeparturePort = "Awana Porto Malai Jetty, Langkawi",
                City = "Langkawi",
                Country = "Malaysia",
                DurationDays = 1,
                DurationNights = 0,
                Price = 72m,
                Currency = "USD",
                Badge = "Top Langkawi Experience",
                Rating = 4.9,
                ReviewsCount = 410,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80"
                },
                PortsOfCall = new List<string> { "Porto Malai Marina", "Dayang Bunting Marine Channel", "Beras Basah Coast", "Pulau Singa Besar" },
                Inclusions = new List<string> { "3.5-Hour Luxury Catamaran Sunset Sail", "Saltwater Jacuzzi Net Trawling Behind Boat", "Gourmet BBQ Dinner with Fresh Salads & Seafood", "Free-Flow Soft Drinks & Tropical Punch", "Hotel Transfers in Langkawi" },
                Exclusions = new List<string> { "Waterproof cameras / GoPro footage" },
                SailingDates = new List<string> { "Daily 16:30 PM to 20:00 PM" },
                CabinTypes = new List<CruiseCabinType>
                {
                    new CruiseCabinType { Id = "cab-catamaran-deck", Name = "Sunset Catamaran Deck Pass", Occupancy = "Adults / Children", Deck = "Catamaran Trampoline & Deck", Size = "Outdoor Open", PricePerPerson = 72m, Currency = "USD", ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Trampoline Net Seating", "Jacuzzi Net Access", "Dinner Buffet" } }
                },
                Itinerary = new List<CruiseItineraryDay>
                {
                    new CruiseItineraryDay { Day = 1, Port = "Porto Malai", Arrive = "16:30", Depart = "17:00", Activity = "Boarding and safety briefing" },
                    new CruiseItineraryDay { Day = 1, Port = "Andaman Strait", Arrive = "17:30", Depart = "19:00", Activity = "Saltwater jacuzzi netting in warm sea & BBQ dinner" },
                    new CruiseItineraryDay { Day = 1, Port = "Porto Malai", Arrive = "20:00", Depart = "20:00", Activity = "Sunset views over southern islands and hotel return" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Alvin Tan", AuthorLocation = "Singapore", Rating = 5, Title = "Best thing we did in Langkawi", Comment = "Floating in the jacuzzi net with a cold drink while watching the golden sunset was unforgettable.", Date = "October 2026" }
                }
            }
,
            new Cruise
            {
                Id = "cruise-cordelia-mumbai-goa-lakshadweep",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Cordelia Cruises: Mumbai - Goa - Lakshadweep Voyage",
                Subtitle = "The Empress • Arabian Sea Island Cruise with Pure Veg & Jain Dining",
                CruiseLine = "Cordelia Cruises",
                ShipName = "The Empress",
                DeparturePort = "Mumbai Port Trust, India",
                City = "Mumbai",
                Country = "India",
                DurationDays = 6,
                DurationNights = 5,
                Price = 38500m,
                Currency = "INR",
                Badge = "Pure Veg Dining",
                Rating = 4.9,
                ReviewsCount = 420,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1599640842225-85d111c60e6b?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80"
                },
                PortsOfCall = new List<string> { "Mumbai", "Goa (Mormugao)", "Lakshadweep (Kadmat)", "At Sea", "Mumbai" },
                Inclusions = new List<string> { "All 5-Star Gourmet Buffet Meals (Dedicated Pure Veg & Jain Counters)", "Access to All Broadway Theater Shows & Live Music", "Swimming Pools, Jacuzzis & Rock Climbing Wall", "Fitness Center & Jogging Track", "Port Taxes & Gratuities Included" },
                Exclusions = new List<string> { "Shore excursions at Goa and Kadmat", "Spa wellness treatments", "Personal expenses" },
                SailingDates = new List<string> { "Weekly departures on Mondays & Saturdays" },
                CabinTypes = new List<CruiseCabinType>
                {
                    new CruiseCabinType { Id = "cab-interior", Name = "Interior Stateroom", Occupancy = "2 Guests", Deck = "Deck 3-5", Size = "15 sq.m", PricePerPerson = 38500m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Twin/Queen Bed", "Ensuite Shower", "Interactive TV", "Safety Locker" } },
                    new CruiseCabinType { Id = "cab-oceanview", Name = "Ocean View Stateroom", Occupancy = "2-3 Guests", Deck = "Deck 4-7", Size = "18 sq.m", PricePerPerson = 49500m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Picture Window Sea View", "Seating Sofa", "Room Service", "Mini Bar" } },
                    new CruiseCabinType { Id = "cab-balcony", Name = "Mini Suite with Private Balcony", Occupancy = "2-4 Guests", Deck = "Deck 8-10", Size = "27 sq.m", PricePerPerson = 72000m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Private Teak Balcony", "Bathtub", "Priority Check-in", "Butler Service" } }
                },
                Itinerary = new List<CruiseItineraryDay>
                {
                    new CruiseItineraryDay { Day = 1, Port = "Mumbai Port Trust", Arrive = "12:00", Depart = "16:30", Activity = "Embarkation, welcome live band, and sunset sailaway over Mumbai Harbour" },
                    new CruiseItineraryDay { Day = 2, Port = "Mormugao, Goa", Arrive = "09:00", Depart = "18:00", Activity = "Goa shore excursions, pristine beach walks, and evening pool deck party" },
                    new CruiseItineraryDay { Day = 3, Port = "Kadmat Island, Lakshadweep", Arrive = "08:00", Depart = "17:00", Activity = "Crystal lagoon snorkeling, coral reef glass-bottom boat tour & coconut grove walk" },
                    new CruiseItineraryDay { Day = 4, Port = "Cruising at Sea", Arrive = "00:00", Depart = "23:59", Activity = "Broadway theatrical performance, gala dinner with Jain culinary showcase & casino" },
                    new CruiseItineraryDay { Day = 5, Port = "Mumbai Port Trust", Arrive = "08:00", Depart = "08:00", Activity = "Gourmet buffet breakfast and relaxed disembarkation at Mumbai terminal" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Kunal Patel", AuthorLocation = "Ahmedabad, India", Rating = 5, Title = "Best pure veg cruise ever", Comment = "The Jain food counter was exceptional with wide varieties, live music every night was world class.", Date = "October 2026" }
                }
            },
            new Cruise
            {
                Id = "cruise-genting-dream-singapore",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Genting Dream: Singapore - Penang - Phuket Sailing",
                Subtitle = "Genting Dream • Halal & Jain Certified Galleys with Waterslides & Shows",
                CruiseLine = "Resorts World Cruises",
                ShipName = "Genting Dream",
                DeparturePort = "Marina Bay Cruise Centre, Singapore",
                City = "Singapore",
                Country = "Singapore",
                DurationDays = 5,
                DurationNights = 4,
                Price = 42000m,
                Currency = "INR",
                Badge = "Family Bestseller",
                Rating = 4.8,
                ReviewsCount = 380,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1599640842225-85d111c60e6b?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                },
                PortsOfCall = new List<string> { "Singapore", "Penang", "Phuket", "At Sea", "Singapore" },
                Inclusions = new List<string> { "Full Board Dining (Halal & Jain Certified)", "Waterslide Park with 6 Different Slides & Ropes Course", "Zouk Beach Club & Nightly Production Shows", "Port Charges and Gratuities" },
                Exclusions = new List<string> { "Shore excursions in Penang and Phuket", "Specialty dining", "Wi-Fi packages" },
                SailingDates = new List<string> { "Departures every Sunday & Wednesday" },
                CabinTypes = new List<CruiseCabinType>
                {
                    new CruiseCabinType { Id = "gd-interior", Name = "Interior Stateroom", Occupancy = "2-4 Guests", Deck = "Deck 5, 8-11", Size = "14 sq.m", PricePerPerson = 42000m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Custom Bedding", "Smart TV", "Ensuite Shower", "Safe" } },
                    new CruiseCabinType { Id = "gd-balcony", Name = "Balcony Stateroom", Occupancy = "2-4 Guests", Deck = "Deck 9-13", Size = "20 sq.m", PricePerPerson = 58000m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Private Balcony", "Ocean Front View", "Complimentary High Speed Wi-Fi" } }
                },
                Itinerary = new List<CruiseItineraryDay>
                {
                    new CruiseItineraryDay { Day = 1, Port = "Singapore (Marina Bay)", Arrive = "13:00", Depart = "19:00", Activity = "Boarding at Marina Bay, welcome feast and sail through the Malacca Strait" },
                    new CruiseItineraryDay { Day = 2, Port = "Penang, Malaysia", Arrive = "15:00", Depart = "22:00", Activity = "Explore UNESCO heritage streets of George Town, street art & colonial piers" },
                    new CruiseItineraryDay { Day = 3, Port = "Phuket, Thailand", Arrive = "08:00", Depart = "19:00", Activity = "Patong beach tour, island hopping to James Bond island or Phi Phi" },
                    new CruiseItineraryDay { Day = 4, Port = "Cruising at Sea", Arrive = "00:00", Depart = "23:59", Activity = "Zodiac Theatre magic show, waterslide races and farewell captain's dinner" },
                    new CruiseItineraryDay { Day = 5, Port = "Singapore (Marina Bay)", Arrive = "07:00", Depart = "07:00", Activity = "Breakfast and morning arrival in Singapore" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Rakesh Shah", AuthorLocation = "Surat, India", Rating = 5, Title = "Spectacular family sailing", Comment = "Kids loved the waterslides and we got pure vegetarian dining easily throughout the cruise.", Date = "October 2026" }
                }
            },
            new Cruise
            {
                Id = "cruise-costa-toscana-dubai",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Costa Toscana: Dubai, Abu Dhabi & Muscat Arabian Gulf",
                Subtitle = "Costa Toscana • Ultra Luxury Mega Ship with Colosseo Acrobatics & Fine Dining",
                CruiseLine = "Costa Cruises",
                ShipName = "Costa Toscana",
                DeparturePort = "Port Rashid Terminal 3, Dubai, UAE",
                City = "Dubai",
                Country = "UAE",
                DurationDays = 8,
                DurationNights = 7,
                Price = 65000m,
                Currency = "INR",
                Badge = "Luxury Ocean Cruise",
                Rating = 4.9,
                ReviewsCount = 512,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1593699445053-71589592104b?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80"
                },
                PortsOfCall = new List<string> { "Dubai (Port Rashid)", "Abu Dhabi", "Doha, Qatar", "Muscat, Oman", "Dubai" },
                Inclusions = new List<string> { "Italian & International Fine Dining with Dedicated Vegetarian Selections", "Colosseo Central Show Area with Acrobatic Spectaculars", "Solemio Spa Thalassotherapy Pool Access", "Overnight Hotel-in-Port Stay in Dubai & Muscat Harbour", "All Port Authority Taxes and Daily Maritime Gratuities" },
                Exclusions = new List<string> { "Ferrari World tour", "Specialty drinks packages", "Personal insurance" },
                SailingDates = new List<string> { "Weekly departures on Fridays from Dubai" },
                CabinTypes = new List<CruiseCabinType>
                {
                    new CruiseCabinType { Id = "ct-interior", Name = "Standard Classic Cabin", Occupancy = "2 Guests", Deck = "Deck 4-7", Size = "16 sq.m", PricePerPerson = 65000m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Interactive TV", "Ensuite Marble Shower", "Personal Safe" } },
                    new CruiseCabinType { Id = "ct-balcony", Name = "Balcony Stateroom with Sea Terrace", Occupancy = "2 Guests", Deck = "Deck 8-12", Size = "26 sq.m", PricePerPerson = 84000m, Currency = "INR", ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Private Terrace", "Sun Loungers", "Breakfast In Bed" } }
                },
                Itinerary = new List<CruiseItineraryDay>
                {
                    new CruiseItineraryDay { Day = 1, Port = "Dubai (Port Rashid)", Arrive = "12:00", Depart = "22:00", Activity = "Embarkation, Italian welcome aperitivo, and panoramic sail past Burj Al Arab" },
                    new CruiseItineraryDay { Day = 2, Port = "Abu Dhabi", Arrive = "08:00", Depart = "21:00", Activity = "Visit Sheikh Zayed Grand Mosque, Yas Island & Louvre Abu Dhabi" },
                    new CruiseItineraryDay { Day = 3, Port = "Doha, Qatar", Arrive = "08:00", Depart = "18:00", Activity = "Souq Waqif discovery, Katara Cultural Village & traditional dhow harbor" },
                    new CruiseItineraryDay { Day = 4, Port = "Cruising at Sea", Arrive = "00:00", Depart = "23:59", Activity = "Pool deck relaxation, Colosseo acrobatic show & gourmet Italian 5-course dinner" },
                    new CruiseItineraryDay { Day = 5, Port = "Muscat, Oman", Arrive = "07:00", Depart = "23:59", Activity = "Sultan Qaboos Grand Mosque, Mutrah Souk & dolphin watching catamaran excursion" },
                    new CruiseItineraryDay { Day = 6, Port = "Dubai (Port Rashid)", Arrive = "13:00", Depart = "23:59", Activity = "Arrival back in Dubai with overnight stay on board, evening Marina walk" },
                    new CruiseItineraryDay { Day = 7, Port = "Dubai (Port Rashid)", Arrive = "00:00", Depart = "23:59", Activity = "Day trip to Dubai Mall & Burj Khalifa, farewell white party on lido deck" },
                    new CruiseItineraryDay { Day = 8, Port = "Dubai (Port Rashid)", Arrive = "08:00", Depart = "08:00", Activity = "Breakfast and relaxed disembarkation" }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Meera Desai", AuthorLocation = "Vadodara, India", Rating = 5, Title = "Unbelievable luxury", Comment = "Costa Toscana is like a floating palace. The Colosseo acrobatics show was jaw-dropping.", Date = "October 2026" }
                }
            },
            // ==========================================
            // TECHNOHEAVEN (mytravel) - 2 B2B Luxury Cruises (USD)
            // ==========================================
            new Cruise
            {
                Id = "th-cruise-mediterranean",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Mediterranean Capitals & Amalfi Coast Explorer",
                Subtitle = "7 Nights sailing Barcelona, Marseille, Genoa, Rome Civitavecchia & Naples",
                CruiseLine = "MSC Yacht Club",
                ShipName = "MSC World Europa",
                DeparturePort = "Port of Barcelona Terminal",
                City = "Barcelona",
                Country = "Spain",
                DurationDays = 8,
                DurationNights = 7,
                Price = 1290m,
                Currency = "USD",
                Badge = "Yacht Club B2B",
                Rating = 4.9,
                ReviewsCount = 340,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1599640842225-85d111c60e6b?auto=format&fit=crop&w=1200&q=80"
                },
                PortsOfCall = new List<string> { "Barcelona", "Marseille", "Genoa", "Rome (Civitavecchia)", "Naples", "Barcelona" },
                Inclusions = new List<string> { "24-Hour Private Butler & Concierge", "Priority Embarkation", "All-Inclusive Drinks & Thermal Spa", "Michelin Specialty Dining" },
                Exclusions = new List<string> { "Shore excursions & flights" },
                SailingDates = new List<string> { "Every Sunday Year-Round" },
                CabinTypes = new List<CruiseCabinType>
                {
                    new CruiseCabinType { Id = "th-ct-deluxe", Name = "Deluxe Balcony Suite", Occupancy = "2 Guests", Deck = "Deck 11-14", Size = "28 sq.m", PricePerPerson = 1290m, Currency = "USD", ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Private Balcony", "Breakfast In Suite", "Spa Access" } }
                },
                Itinerary = new List<CruiseItineraryDay>
                {
                    new CruiseItineraryDay { Day = 1, Port = "Barcelona", Arrive = "10:00", Depart = "18:00", Activity = "Priority Yacht Club check-in and champagne sailaway." },
                    new CruiseItineraryDay { Day = 4, Port = "Rome (Civitavecchia)", Arrive = "07:00", Depart = "19:00", Activity = "Private Vatican Museums and Colosseum VIP transfer." }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Julian Vance", AuthorLocation = "London, UK", Rating = 5.0, Title = "Exceptional Mediterranean voyage", Comment = "Private Yacht Club dining room felt like a private yacht.", Date = "October 2026" }
                }
            },
            new Cruise
            {
                Id = "th-cruise-arabian-gulf",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Dubai & Arabian Gulf Executive Winter Voyage",
                Subtitle = "4 Nights Port Rashid Dubai, Sir Bani Yas Wildlife Reserve & Abu Dhabi",
                CruiseLine = "Royal Caribbean International",
                ShipName = "Anthem of the Seas",
                DeparturePort = "Port Rashid Dubai Cruise Terminal",
                City = "Dubai",
                Country = "United Arab Emirates",
                DurationDays = 5,
                DurationNights = 4,
                Price = 690m,
                Currency = "USD",
                Badge = "Winter B2B Special",
                Rating = 4.8,
                ReviewsCount = 265,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1593699445053-71589592104b?auto=format&fit=crop&w=1200&q=80"
                },
                PortsOfCall = new List<string> { "Dubai", "Abu Dhabi", "Sir Bani Yas Island", "Dubai" },
                Inclusions = new List<string> { "Full-Board Gourmet Dining", "North Star Viewing Capsule", "Broadway Evening Productions" },
                Exclusions = new List<string> { "Gratuities & shore tours" },
                SailingDates = new List<string> { "Every Monday & Friday" },
                CabinTypes = new List<CruiseCabinType>
                {
                    new CruiseCabinType { Id = "th-ct-oceanview", Name = "Ocean View Balcony Stateroom", Occupancy = "2 Guests", Deck = "Deck 9-12", Size = "24 sq.m", PricePerPerson = 690m, Currency = "USD", ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80", Amenities = new List<string> { "Sea Terrace", "24h Room Service" } }
                },
                Itinerary = new List<CruiseItineraryDay>
                {
                    new CruiseItineraryDay { Day = 1, Port = "Dubai (Port Rashid)", Arrive = "11:00", Depart = "20:00", Activity = "Embarkation and skyline cruise past Burj Khalifa & Palm." },
                    new CruiseItineraryDay { Day = 3, Port = "Sir Bani Yas Island", Arrive = "08:00", Depart = "17:00", Activity = "Private beach cabanas and wildlife reserve jeep safari." }
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sonia Kapoor", AuthorLocation = "New Delhi, India", Rating = 4.9, Title = "Great short Gulf break", Comment = "Sir Bani Yas wildlife beach stop was the highlight.", Date = "October 2026" }
                }
            }
        };

        AddMissingEntities(db, cruises, c => c.Id, existingIds);
    }

    private static void SeedBuildPackages(AppDbContext db)
    {
        var packages = new List<BuildPackageItem>
        {
            new BuildPackageItem
            {
                Id = "combo-dubai-luxury-5star",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Custom Dubai 5★ Combo",
                Subtitle = "Flights + 5★ Resort + Safari + Private Transfers",
                City = "Dubai",
                Country = "United Arab Emirates",
                DurationDays = 5,
                DurationNights = 4,
                BasePrice = 60000m,
                DiscountPercentage = 20,
                FinalPrice = 48000m,
                Currency = "INR",
                IncludedHotel = "Al Khoory Executive Hotel / JW Marriott Marquis (4 Nights)",
                IncludedFlight = "Mumbai (BOM) ⇄ Dubai (DXB) Non-Stop Emirates Flight",
                IncludedTransfer = "Private Airport Chauffeur Return (Lexus ES)",
                IncludedTours = new List<string> { "Dubai Evening Desert Safari & BBQ", "Burj Khalifa 124th Floor Ticket", "Dubai Marina Luxury Dhow Cruise" },
                Highlights = new List<string> { "20% Multi-Module Bundle Savings", "Dedicated 24/7 WhatsApp Concierge", "Flexible Free Date Rescheduling", "Guaranteed Pure Veg & Jain Meal Support" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Chirag Parekh", AuthorLocation = "Ahmedabad, India", Rating = 5, Title = "Saved over 25,000 INR compared to booking separately", Comment = "Everything was smoothly organized from pickup to desert safari.", Date = "October 2026" }
                }
            },
            new BuildPackageItem
            {
                Id = "combo-bali-romantic-villa",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Custom Bali Romantic Pool Villa Combo",
                Subtitle = "Flights + 6N Villa + Nusa Penida + Dedicated Chauffeur",
                City = "Bali",
                Country = "Indonesia",
                DurationDays = 7,
                DurationNights = 6,
                BasePrice = 70000m,
                DiscountPercentage = 22,
                FinalPrice = 54500m,
                Currency = "INR",
                IncludedHotel = "Private Pool Villa Seminyak (3N) + Ubud Jungle Resort (3N)",
                IncludedFlight = "Delhi (DEL) ⇄ Denpasar Bali (DPS) Return",
                IncludedTransfer = "7-Day Dedicated Private English Chauffeur & MPV",
                IncludedTours = new List<string> { "Nusa Penida West Island Speedboat Day Tour", "Uluwatu Sunset Temple & Kecak Dance", "Mount Batur Sunrise 4x4 Jeep Safari" },
                Highlights = new List<string> { "Romantic Candlelight Dinner Setup", "Daily Floating Breakfast in Villa Pool", "Dedicated Island Chauffeur" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80"
                }
            },
            new BuildPackageItem
            {
                Id = "combo-singapore-family-adventure",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Singapore Sentosa & Marina Bay Family Combo",
                Subtitle = "Flights + Marina Bay Hotel + Universal Studios + Airport Chauffeur",
                City = "Singapore",
                Country = "Singapore",
                DurationDays = 5,
                DurationNights = 4,
                BasePrice = 65000m,
                DiscountPercentage = 18,
                FinalPrice = 53300m,
                Currency = "INR",
                IncludedHotel = "Orchard Rendezvous Hotel (4 Nights)",
                IncludedFlight = "Ahmedabad (AMD) ⇄ Singapore Changi (SIN) Direct",
                IncludedTransfer = "Private Airport Van (Toyota Vellfire)",
                IncludedTours = new List<string> { "Universal Studios Singapore One-Day Pass", "Gardens by the Bay Flower Dome & Cloud Forest", "Night Safari Tram Ride" },
                Highlights = new List<string> { "Kids Stay Free with Family Room", "Direct Changi Airport Chauffeur", "Free Sentosa Monorail Pass" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1506354666786-959d6d497f1a?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                }
            },
            new BuildPackageItem
            {
                Id = "combo-thailand-islands-explorer",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Phuket & Krabi Twin Island Escape",
                Subtitle = "Flights + Beachfront Stays + Speedboat Cruises + VIP Vans",
                City = "Phuket",
                Country = "Thailand",
                DurationDays = 6,
                DurationNights = 5,
                BasePrice = 750m,
                DiscountPercentage = 20,
                FinalPrice = 600m,
                Currency = "USD",
                IncludedHotel = "Patong Beach Resort (3N) + Krabi Cliff Resort (2N)",
                IncludedFlight = "Bangkok (BKK) ⇄ Phuket (HKT) / Krabi (KBV)",
                IncludedTransfer = "Private AC Commuter Van Airport & Intercity Transfer",
                IncludedTours = new List<string> { "Phi Phi & Maya Bay Speedboat Day Cruise", "James Bond Island & Sea Canoe Adventure", "Four Islands Sunset Catamaran" },
                Highlights = new List<string> { "Save $150 on package bundle", "Complimentary Snorkeling Equipment", "Free Hotel Buffet Breakfasts" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
                }
            },
            new BuildPackageItem
            {
                Id = "combo-langkawi-island-getaway",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Langkawi Island Paradise & Self-Drive Pack",
                Subtitle = "Berjaya Beach Resort + Car Rental + Mangrove Boat Tour + Cable Car",
                City = "Langkawi",
                Country = "Malaysia",
                DurationDays = 5,
                DurationNights = 4,
                BasePrice = 520m,
                DiscountPercentage = 20,
                FinalPrice = 416m,
                Currency = "USD",
                IncludedHotel = "Berjaya Langkawi Resort Chalet (4 Nights)",
                IncludedFlight = "Kuala Lumpur (KUL) ⇄ Langkawi (LGK) AirAsia Return",
                IncludedTransfer = "Included 5-Day Perodua Alza Self-Drive Car Rental",
                IncludedTours = new List<string> { "Kilim Geoforest Mangrove & Eagle Feeding Boat Safari", "Langkawi SkyCab & SkyBridge VIP Express Ticket", "Sunset Dinner Cruise with Saltwater Jacuzzi" },
                Highlights = new List<string> { "Includes 5-Day Rental Car with Unlimited Island Mileage", "Chalet Overlooking Andaman Sea", "Full Flexible Schedule" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80"
                }
            },
            new BuildPackageItem
            {
                Id = "combo-kashmir-paradise-luxury",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Kashmir Royal Houseboat & Valley Combo",
                Subtitle = "Houseboat + Luxury Resort + Gondola + Chauffeur",
                City = "Srinagar",
                Country = "India",
                DurationDays = 6,
                DurationNights = 5,
                BasePrice = 45000m,
                DiscountPercentage = 20,
                FinalPrice = 36000m,
                Currency = "INR",
                IncludedHotel = "Luxury Dal Lake Houseboat (2N) + Khyber Gulmarg (3N)",
                IncludedFlight = "Delhi (DEL) ⇄ Srinagar (SXR) Return",
                IncludedTransfer = "Private Chauffeur Innova Crysta for all 6 Days",
                IncludedTours = new List<string> { "Gulmarg Gondola Phase 1 & 2 Cable Car Ticket", "Pahalgam Betaab Valley & Aru Valley Tour", "Shikara Sunset Cruise on Dal Lake" },
                Highlights = new List<string> { "Authentic Kashmiri Dining Care", "Dedicated Mountain Chauffeur", "VIP Gondola Queue Assistance" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                }
            },
            new BuildPackageItem
            {
                Id = "combo-vietnam-heritage-cruise",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Vietnam Hanoi & Halong Luxury Bay Combo",
                Subtitle = "Hanoi Old Quarter + 5★ Overnight Cruise + Transfers",
                City = "Hanoi",
                Country = "Vietnam",
                DurationDays = 5,
                DurationNights = 4,
                BasePrice = 680m,
                DiscountPercentage = 22,
                FinalPrice = 530m,
                Currency = "USD",
                IncludedHotel = "Hanoi Pearl Hotel (3N) + Ambassador Cruise Suite (1N)",
                IncludedFlight = "Bangkok (BKK) ⇄ Hanoi (HAN) Return",
                IncludedTransfer = "Limousine DCar Hanoi ⇄ Halong Bay Highway Chauffeur",
                IncludedTours = new List<string> { "Halong Bay Kayaking & Ti Top Island Hike", "Hanoi Old Quarter Street Food & Cyclo Tour", "Ninh Binh Trang An Boat Caves Safari" },
                Highlights = new List<string> { "Private Balcony Cabin on Cruise", "Luxury DCar Highway Transit", "English Speaking Expert Guide" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                }
            },
            new BuildPackageItem
            {
                Id = "combo-scotland-highlands-castle",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Scottish Highlands & Castles Heritage Pack",
                Subtitle = "Edinburgh Heritage Stays + Jacobite Steam Train + Luxury Car",
                City = "Edinburgh",
                Country = "United Kingdom",
                DurationDays = 5,
                DurationNights = 4,
                BasePrice = 1100m,
                DiscountPercentage = 15,
                FinalPrice = 935m,
                Currency = "USD",
                IncludedHotel = "The Balmoral Hotel Edinburgh (2N) + Inverness Highland Castle Lodge (2N)",
                IncludedFlight = "London (LHR) ⇄ Edinburgh (EDI) British Airways",
                IncludedTransfer = "Range Rover Executive Chauffeur & Self-Drive Handover",
                IncludedTours = new List<string> { "Jacobite Steam Train & Highlands Excursion", "Edinburgh Castle VIP Morning Tour", "Loch Ness & Urquhart Castle Boat Cruise" },
                Highlights = new List<string> { "Save 15% on curated UK B2B bundle", "Flexible Date Modification", "24/7 VIP Concierge Desk" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Sarah Whitaker", AuthorLocation = "Chicago, USA", Rating = 4.9, Title = "Hassle-free UK rail & hotel pack", Comment = "Everything coordinated from Heathrow arrival to Edinburgh castle tour.", Date = "October 2026" }
                }
            },
            new BuildPackageItem
            {
                Id = "combo-switzerland-alps-express",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Swiss Alps Panorama: Zurich, Interlaken & Zermatt",
                Subtitle = "First-Class Swiss Rail + 5★ Alpine Resorts + Jungfraujoch + Mercedes Chauffeur",
                City = "Zurich",
                Country = "Switzerland",
                DurationDays = 7,
                DurationNights = 6,
                BasePrice = 1850m,
                DiscountPercentage = 18,
                FinalPrice = 1517m,
                Currency = "USD",
                IncludedHotel = "Baur au Lac Zurich (2N) + Victoria-Jungfrau Interlaken (2N) + Mont Cervin Zermatt (2N)",
                IncludedFlight = "London (LHR) ⇄ Zurich (ZRH) Swiss International",
                IncludedTransfer = "Mercedes-Benz S-Class Airport & First-Class Swiss Rail Pass",
                IncludedTours = new List<string> { "Jungfraujoch Top of Europe Cogwheel Train", "Matterhorn Glacier Paradise Cable Car", "Lake Brienz Private Steamboat Excursion" },
                Highlights = new List<string> { "Unlimited First Class Swiss Rail Travel", "Alpine Panorama View Hotel Rooms", "VIP Concierge Booking" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
                }
            },
            new BuildPackageItem
            {
                Id = "combo-gujarat-heritage-statue",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Gujarat Heritage & Statue of Unity Royal Pack",
                Subtitle = "Ahmedabad + Tent City Narmada + Sasan Gir Lion Safari + Innova Chauffeur",
                City = "Ahmedabad",
                Country = "India",
                DurationDays = 5,
                DurationNights = 4,
                BasePrice = 38000m,
                DiscountPercentage = 20,
                FinalPrice = 30400m,
                Currency = "INR",
                IncludedHotel = "House of MG Heritage Ahmedabad (1N) + Statue Tent City 1 (2N) + Gir Safari Lodge (1N)",
                IncludedFlight = "Mumbai / Delhi ⇄ Ahmedabad (AMD) Return",
                IncludedTransfer = "Toyota Innova Crysta Dedicated Chauffeur for 5 Days",
                IncludedTours = new List<string> { "Statue of Unity Viewing Gallery & Light & Sound Show", "Sasan Gir National Park Open Gypsy Safari", "Sabarmati Ashram & Adalaj Stepwell Heritage Tour" },
                Highlights = new List<string> { "100% Pure Gujarati & Jain Food Provided", "Luxury AC Tent City Stay", "Confirmed Gir Gypsy Safari Permit" },
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
                }
            }
        };

        UpsertBuildPackages(db, packages);
    }

    private static void SeedCarRentals(AppDbContext db)
    {
        var cars = new List<CarRental>
        {
            // ==========================================
            // TRAVELPRO (travelpro) - 7 Island & City Cars (USD)
            // ==========================================
            new CarRental
            {
                Id = "car-perodua-myvi-langkawi",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Perodua Myvi 1.3 G Premium (2025)",
                Subtitle = "Malaysia's Iconic Compact Hatchback • Agile, Economical & Easy to Park",
                Category = "Compact",
                City = "Langkawi",
                Country = "Malaysia",
                Location = "Langkawi International Airport (LGK) / Kuah Ferry Jetty",
                Seats = 5,
                Doors = 5,
                LargeBags = 2,
                SmallBags = 2,
                Transmission = "Automatic D-CVT",
                FuelType = "Petrol (21.1 km/L)",
                HasAirConditioning = true,
                Mileage = "Unlimited Island Mileage",
                PricePerDay = 26m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 248,
                Badge = "Top Budget Pick",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 40m,
                MinimumAge = 21,
                Images = new List<string>
                {
                    "/images/vehicles/sedan/exterior-sedan-dzire.jpg",
                    "https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Touchscreen Display with Bluetooth", "Reverse Camera & Parking Sensors", "Keyless Push Start Button", "Eco Idle Stop-Start System", "USB Fast Charging Ports" },
                Inclusions = new List<string> { "Standard Collision Damage Cover (CDW)", "24/7 Island Roadside Assistance", "Unlimited Langkawi Island Mileage", "Free Airport Terminal Delivery & Collection" },
                Requirements = new List<string> { "Valid Driving License (English or International Permit)", "Passport Copy", "Minimum Age 21 Years", "Refundable Security Deposit ($40 / RM150)" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "Marcus Tan", AuthorLocation = "Singapore", Rating = 5.0, Title = "Perfect runabout for Langkawi", Comment = "Car was handed over right outside LGK arrivals clean and with a full tank. Very fuel efficient on island roads.", Date = "October 2026" },
                    new ModuleReview { AuthorName = "Emily Watson", AuthorLocation = "Melbourne, Australia", Rating = 4.8, Title = "Great AC and super easy parking", Comment = "Drove up to Tanjung Rhu and SkyCab with zero trouble. Easy handover at Kuah Jetty when leaving.", Date = "October 2026" }
                }
            },
            new CarRental
            {
                Id = "car-perodua-alza-langkawi",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Perodua Alza 1.5 AV 7-Seater (2025)",
                Subtitle = "Modern 7-Seater Family MPV with High Ground Clearance & Smart Drive Assist",
                Category = "MPV",
                City = "Langkawi",
                Country = "Malaysia",
                Location = "Langkawi International Airport (LGK) / Cenang Beach Delivery",
                Seats = 7,
                Doors = 5,
                LargeBags = 3,
                SmallBags = 3,
                Transmission = "Automatic D-CVT",
                FuelType = "Petrol (18.9 km/L)",
                HasAirConditioning = true,
                Mileage = "Unlimited Island Mileage",
                PricePerDay = 42m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 195,
                Badge = "Family Favorite",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 50m,
                MinimumAge = 21,
                Images = new List<string>
                {
                    "/images/vehicles/ertiga/exterior-mpv-ertiga.jpg",
                    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "9-Inch Touchscreen with Apple CarPlay & Android Auto", "360-Degree Panoramic View Monitor", "Rear Passenger AC Blower Vents", "Electronic Parking Brake with Auto Hold", "Flexible Fold-Flat 3rd Row" },
                Inclusions = new List<string> { "Comprehensive Insurance with CDW", "Free Airport / Cenang Hotel Handover", "Unlimited Kilometers Across Langkawi", "24/7 Road Support" },
                Requirements = new List<string> { "Valid Driving License", "Passport Copy", "Minimum Age 21 Years", "Security Deposit ($50 / RM200)" },
                Reviews = new List<ModuleReview>
                {
                    new ModuleReview { AuthorName = "David Chen", AuthorLocation = "Hong Kong", Rating = 5.0, Title = "Spacious enough for 5 adults + 4 suitcases", Comment = "Alza gave our family great comfort. Rear AC vents kept everyone cool in tropical Langkawi heat.", Date = "October 2026" }
                }
            },
            new CarRental
            {
                Id = "car-perodua-axia-langkawi",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Perodua Axia 1.0 G Eco-Drive (2025)",
                Subtitle = "Ultra-compact eco runabout with best-in-class fuel efficiency & easy island parking",
                Category = "Economy",
                City = "Langkawi",
                Country = "Malaysia",
                Location = "Langkawi International Airport (LGK) / Pantai Cenang",
                Seats = 4,
                Doors = 5,
                LargeBags = 1,
                SmallBags = 2,
                Transmission = "Automatic",
                FuelType = "Petrol (22.5 km/L)",
                HasAirConditioning = true,
                Mileage = "Unlimited Mileage",
                PricePerDay = 24m,
                Currency = "USD",
                Rating = 4.8,
                ReviewsCount = 182,
                Badge = "Best Budget Deal",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 35m,
                MinimumAge = 21,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Automatic Transmission", "Electric Power Steering", "Chilled Air Conditioning", "Bluetooth Audio & Handsfree", "ISOFIX Child Seat Anchors" },
                Inclusions = new List<string> { "Collision Damage Waiver (CDW)", "Unlimited Mileage across Langkawi", "Free Airport Meet & Greet", "Island Road Map" },
                Requirements = new List<string> { "Valid Driving License", "Passport Copy", "Minimum Age 21" }
            },
            new CarRental
            {
                Id = "car-toyota-veloz-langkawi",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Toyota Veloz 1.5 Cross-MPV (2025)",
                Subtitle = "Premium 7-seater crossover MPV with wireless Apple CarPlay & Toyota Safety Sense",
                Category = "MPV",
                City = "Langkawi",
                Country = "Malaysia",
                Location = "Langkawi International Airport (LGK) / Kuah Jetty",
                Seats = 7,
                Doors = 5,
                LargeBags = 3,
                SmallBags = 2,
                Transmission = "Automatic CVT",
                FuelType = "Petrol",
                HasAirConditioning = true,
                Mileage = "Unlimited Mileage",
                PricePerDay = 52m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 156,
                Badge = "Popular Group Pick",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 60m,
                MinimumAge = 21,
                Images = new List<string>
                {
                    "/images/vehicles/innova-crysta/exterior-suv-innova.jpg",
                    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Wireless Smartphone Charging Qi Pad", "360 Panoramic View Camera", "Digital TFT 7-Inch Gauge Cluster", "Pre-Collision System & Lane Departure Alert" },
                Inclusions = new List<string> { "Full CDW Protection", "Free Airport Terminal Delivery", "Unlimited Kilometers", "24/7 Breakdown Hotline" },
                Requirements = new List<string> { "Valid Driving License", "Security Deposit ($60)" }
            },
            new CarRental
            {
                Id = "car-toyota-alphard-langkawi",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Toyota Alphard Executive Lounge 2.5 (2024)",
                Subtitle = "First-class executive captain-chair MPV for VIP island touring and resort transfers",
                Category = "Luxury",
                City = "Langkawi",
                Country = "Malaysia",
                Location = "Langkawi International Airport (LGK) / Datai & St. Regis Delivery",
                Seats = 7,
                Doors = 5,
                LargeBags = 4,
                SmallBags = 4,
                Transmission = "Automatic",
                FuelType = "Petrol",
                HasAirConditioning = true,
                Mileage = "Unlimited Island Mileage",
                PricePerDay = 135m,
                Currency = "USD",
                Rating = 5.0,
                ReviewsCount = 112,
                Badge = "VIP Lounge Class",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 120m,
                MinimumAge = 23,
                Images = new List<string>
                {
                    "/images/vehicles/innova-hycross/exterior-mpv-hycross.jpg",
                    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1563720223523-491ff04651de?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Ottoman Power Reclining Captain Chairs", "Dual Power Sliding Doors", "Rear Roof Entertainment HDMI Monitor", "JBL Premium Audio Surround", "Triple-Zone Climate Control" },
                Inclusions = new List<string> { "VIP Terminal Apron Delivery", "Comprehensive Insurance", "Unlimited Island Mileage", "Complimentary Cold Bottled Waters" },
                Requirements = new List<string> { "Valid International Driving Permit", "Passport Copy", "Credit Card Deposit" }
            },
            new CarRental
            {
                Id = "car-honda-city-langkawi",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Honda City 1.5 V i-VTEC Sedan (2025)",
                Subtitle = "Refined 5-passenger Japanese sedan with roomy 519L trunk & Honda SENSING safety",
                Category = "Sedan",
                City = "Langkawi",
                Country = "Malaysia",
                Location = "Langkawi International Airport (LGK) / Kuah Town",
                Seats = 5,
                Doors = 4,
                LargeBags = 3,
                SmallBags = 2,
                Transmission = "Automatic CVT",
                FuelType = "Petrol",
                HasAirConditioning = true,
                Mileage = "Unlimited Mileage",
                PricePerDay = 35m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 140,
                Badge = "Comfort Sedan",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 45m,
                MinimumAge = 21,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1619682817481-e994891cd1f5?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Honda SENSING Active Safety Suite", "8-Speaker Premium Audio", "Automatic Climate Control with Rear Vents", "Cruise Control & Paddle Shifters" },
                Inclusions = new List<string> { "Standard Insurance with CDW", "Free Airport Terminal Delivery", "Unlimited Island Kilometers" },
                Requirements = new List<string> { "Valid Driving License", "Passport Copy" }
            },
            new CarRental
            {
                Id = "car-mazda-cx5-langkawi",
                BrandId = "travelpro",
                IsDemo = true,
                Title = "Mazda CX-5 2.0 High Crossover SUV (2024)",
                Subtitle = "Premium Japanese compact crossover with refined leather interior & Bose sound",
                Category = "SUV",
                City = "Langkawi",
                Country = "Malaysia",
                Location = "Langkawi Airport (LGK) / Tanjung Rhu Resorts",
                Seats = 5,
                Doors = 5,
                LargeBags = 3,
                SmallBags = 2,
                Transmission = "Automatic 6-Speed",
                FuelType = "Petrol SkyActiv-G",
                HasAirConditioning = true,
                Mileage = "Unlimited Mileage",
                PricePerDay = 58m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 125,
                Badge = "Premium Crossover",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 70m,
                MinimumAge = 22,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Soul Red Crystal Finish", "Bose 10-Speaker Surround Sound", "G-Vectoring Control Plus", "Power Tailgate with Hands-Free Kick" },
                Inclusions = new List<string> { "Comprehensive Insurance", "Hotel or Airport Handover", "Unlimited Kilometers" },
                Requirements = new List<string> { "Valid Driving License", "Security Deposit ($70)" }
            },

            // ==========================================
            // GUJJUTOURS (wanderly) - 5 India & UAE Family Cars (INR)
            // ==========================================
            new CarRental
            {
                Id = "car-innova-crysta-ahmedabad",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Toyota Innova Crysta 2.4 GX (2024)",
                Subtitle = "Preferred Indian family cruiser for Gujarat Heritage, Statue of Unity & Rajasthan circuits",
                Category = "MPV",
                City = "Ahmedabad",
                Country = "India",
                Location = "Ahmedabad Airport (AMD) / City Hotels",
                Seats = 7,
                Doors = 5,
                LargeBags = 4,
                SmallBags = 3,
                Transmission = "Automatic",
                FuelType = "Diesel",
                HasAirConditioning = true,
                Mileage = "300 Km/Day Included",
                PricePerDay = 3800m,
                Currency = "INR",
                Rating = 4.9,
                ReviewsCount = 340,
                Badge = "Family Bestseller",
                CancellationPolicy = "Free cancellation up to 24 hours before pickup",
                SecurityDeposit = 0m,
                MinimumAge = 21,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Plush Leather Captain Seats", "Dual Zone Rear Air Conditioning", "Rear USB Fast Charging Ports", "Chauffeur & Self-Drive Options" },
                Inclusions = new List<string> { "Comprehensive Insurance Cover", "All Gujarat & National Highway Toll Guidance", "24x7 Customer Care Desk" },
                Requirements = new List<string> { "Lead Passenger Photo ID / Driver License", "Flight Arrival Details for Airport Handover" }
            },
            new CarRental
            {
                Id = "car-hyundai-creta-surat",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Hyundai Creta SX(O) 1.5 Turbo (2025)",
                Subtitle = "Urban luxury compact SUV with panoramic sunroof, ventilated seats & Level 2 ADAS",
                Category = "SUV",
                City = "Surat",
                Country = "India",
                Location = "Surat Airport (STV) / Surat Railway Station",
                Seats = 5,
                Doors = 5,
                LargeBags = 2,
                SmallBags = 2,
                Transmission = "Automatic DCT",
                FuelType = "Petrol",
                HasAirConditioning = true,
                Mileage = "250 Km/Day Included",
                PricePerDay = 3200m,
                Currency = "INR",
                Rating = 4.8,
                ReviewsCount = 165,
                Badge = "Top Urban SUV",
                CancellationPolicy = "Free cancellation up to 24 hours before pickup",
                SecurityDeposit = 0m,
                MinimumAge = 21,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Voice Enabled Panoramic Sunroof", "Ventilated Front Seats", "Bose Premium 8-Speaker Audio", "Wireless Smartphone Integration" },
                Inclusions = new List<string> { "Comprehensive Insurance", "Doorstep Delivery in Surat City", "24/7 Roadside Assistance" },
                Requirements = new List<string> { "Valid Driving License", "Aadhar / Passport Copy" }
            },
            new CarRental
            {
                Id = "car-maruti-ertiga-ahmedabad",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Maruti Suzuki Ertiga ZXi Smart Hybrid (2024)",
                Subtitle = "Economical 7-seater family vehicle with dual AC and plush captain seating",
                Category = "MPV",
                City = "Ahmedabad",
                Country = "India",
                Location = "Ahmedabad Airport (AMD) / SG Highway",
                Seats = 7,
                Doors = 5,
                LargeBags = 3,
                SmallBags = 2,
                Transmission = "Automatic",
                FuelType = "Petrol Smart Hybrid",
                HasAirConditioning = true,
                Mileage = "300 Km/Day Included",
                PricePerDay = 2600m,
                Currency = "INR",
                Rating = 4.8,
                ReviewsCount = 220,
                Badge = "Budget MPV",
                CancellationPolicy = "Free cancellation up to 24 hours before pickup",
                SecurityDeposit = 0m,
                MinimumAge = 21,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "SmartPlay Pro Touchscreen", "Roof Mounted Rear AC Vents", "Cruise Control & Keyless Entry" },
                Inclusions = new List<string> { "Standard Insurance", "Free Airport Pickup", "Unlimited Assistance" },
                Requirements = new List<string> { "Valid Driver License", "Government ID" }
            },
            new CarRental
            {
                Id = "car-toyota-fortuner-vadodara",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Toyota Fortuner 4x4 Legender (2024)",
                Subtitle = "Heavy-duty 7-seater luxury off-roader with muscular road presence & all-terrain capability",
                Category = "SUV",
                City = "Vadodara",
                Country = "India",
                Location = "Vadodara Airport (BDQ) / Alkapuri",
                Seats = 7,
                Doors = 5,
                LargeBags = 4,
                SmallBags = 3,
                Transmission = "Automatic 6-Speed",
                FuelType = "Diesel 2.8L",
                HasAirConditioning = true,
                Mileage = "250 Km/Day Included",
                PricePerDay = 5800m,
                Currency = "INR",
                Rating = 4.9,
                ReviewsCount = 190,
                Badge = "Power 4x4 SUV",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 5000m,
                MinimumAge = 23,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Legender Aerodynamic Styling", "JBL 11-Speaker Audio", "Dual Zone Auto AC", "Downhill Assist & Differential Lock" },
                Inclusions = new List<string> { "Zero-Dep Insurance", "24x7 Breakdown Coverage", "State Permit Assistance" },
                Requirements = new List<string> { "Valid Driving License", "Passport or Aadhar Card" }
            },
            new CarRental
            {
                Id = "car-nissan-patrol-dubai",
                BrandId = "wanderly",
                IsDemo = true,
                Title = "Nissan Patrol V8 Titanium 4WD (2024)",
                Subtitle = "Full-size 7-seater luxury UAE SUV ideal for families travelling between Dubai & Abu Dhabi",
                Category = "SUV",
                City = "Dubai",
                Country = "United Arab Emirates",
                Location = "Dubai International Airport (DXB) / Marina / Bur Dubai",
                Seats = 7,
                Doors = 5,
                LargeBags = 4,
                SmallBags = 4,
                Transmission = "Automatic",
                FuelType = "Petrol V8 5.6L",
                HasAirConditioning = true,
                Mileage = "250 Km/Day Included",
                PricePerDay = 9200m,
                Currency = "INR",
                Rating = 4.9,
                ReviewsCount = 215,
                Badge = "UAE Family SUV",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 0m,
                MinimumAge = 25,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Bose Premium Audio", "Integrated Center Armrest Cool Box", "Pre-installed Salik Toll Tag", "360 Around View Monitor" },
                Inclusions = new List<string> { "Comprehensive UAE Insurance", "Free Hotel Delivery in Dubai", "24/7 Road Assistance" },
                Requirements = new List<string> { "Valid UAE / International Driving Permit", "Passport Copy" }
            },

            // ==========================================
            // TECHNOHEAVEN (mytravel) - 4 Executive & B2B Fleet Rentals (USD)
            // ==========================================
            new CarRental
            {
                Id = "th-car-bmw7",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "BMW 735i M Sport Executive (2024)",
                Subtitle = "Executive flagship saloon engineered for VIP corporate roadshows and Palm Jumeirah transfers",
                Category = "Luxury",
                City = "Dubai",
                Country = "United Arab Emirates",
                Location = "Dubai International Airport (DXB) / DIFC / Palm Jumeirah",
                Seats = 4,
                Doors = 4,
                LargeBags = 3,
                SmallBags = 2,
                Transmission = "Automatic Steptronic",
                FuelType = "Mild Hybrid Petrol",
                HasAirConditioning = true,
                Mileage = "Unlimited Mileage",
                PricePerDay = 290m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 148,
                Badge = "Executive VIP Fleet",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 250m,
                MinimumAge = 25,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1563720223523-491ff04651de?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Rear Executive Lounge Seating with Touchscreen Remotes", "Bowers & Wilkins Diamond Surround Audio", "In-Car 5G Wi-Fi Hotspot", "BMW Theatre Screen Entertainment" },
                Inclusions = new List<string> { "Zero-Excess Comprehensive Cover", "Complimentary Hotel or DXB Terminal Delivery", "24/7 VIP Concierge Support" },
                Requirements = new List<string> { "Valid International Driving Permit or Chauffeur Service Request", "Corporate Booking Voucher" }
            },
            new CarRental
            {
                Id = "th-car-range-rover",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Range Rover Autobiography Long-Wheelbase (2024)",
                Subtitle = "Signature British flagship luxury SUV for London Mayfair, Cotswolds & Scottish Highlands touring",
                Category = "Luxury",
                City = "London",
                Country = "United Kingdom",
                Location = "London Heathrow (LHR) / Mayfair Concierge",
                Seats = 5,
                Doors = 5,
                LargeBags = 4,
                SmallBags = 3,
                Transmission = "Automatic",
                FuelType = "Plug-in Hybrid (PHEV)",
                HasAirConditioning = true,
                Mileage = "Unlimited UK Mileage",
                PricePerDay = 340m,
                Currency = "USD",
                Rating = 5.0,
                ReviewsCount = 112,
                Badge = "British Royalty Spec",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 300m,
                MinimumAge = 25,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Semi-Aniline Heated & Ventilated Massage Seats", "Meridian Signature Sound System", "All-Wheel Highland Terrain Response 2", "Executive Split Tailgate with Leather Cushions" },
                Inclusions = new List<string> { "Full UK Roadside Protection", "London Congestion Charge Exemption (PHEV)", "Terminal Meet & Greet" },
                Requirements = new List<string> { "Full UK / International Driving License", "Passport Photo ID" }
            },
            new CarRental
            {
                Id = "th-car-tesla-modely",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Tesla Model Y Long Range Dual-Motor (2025)",
                Subtitle = "All-electric premium crossover with 533 km range, Autopilot and free Supercharging access",
                Category = "SUV",
                City = "Edinburgh",
                Country = "United Kingdom",
                Location = "Edinburgh Airport (EDI) / Waverley Station",
                Seats = 5,
                Doors = 5,
                LargeBags = 3,
                SmallBags = 2,
                Transmission = "Single-Speed EV",
                FuelType = "Electric",
                HasAirConditioning = true,
                Mileage = "Unlimited Mileage",
                PricePerDay = 110m,
                Currency = "USD",
                Rating = 4.9,
                ReviewsCount = 134,
                Badge = "Zero Emissions",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 150m,
                MinimumAge = 23,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "Dual Motor All-Wheel Drive", "Panoramic Tinted Glass Roof", "Premium 13-Speaker Audio", "Autopilot Convenience Features" },
                Inclusions = new List<string> { "Tesla Supercharger Network Access", "Full Insurance Cover", "Clean Green Vehicle Handover" },
                Requirements = new List<string> { "Valid UK / International Driving License", "Credit Card Deposit" }
            },
            new CarRental
            {
                Id = "th-car-mercedes-sclass",
                BrandId = "mytravel",
                IsDemo = true,
                Title = "Mercedes-Benz S 580 4MATIC Chauffeur (2024)",
                Subtitle = "Pinnacle German engineering with executive rear massage seats, Burmester 3D and air suspension",
                Category = "Luxury",
                City = "Zurich",
                Country = "Switzerland",
                Location = "Zurich Airport (ZRH) / Paradeplatz",
                Seats = 4,
                Doors = 4,
                LargeBags = 3,
                SmallBags = 2,
                Transmission = "9G-TRONIC Automatic",
                FuelType = "Mild Hybrid Petrol",
                HasAirConditioning = true,
                Mileage = "Unlimited Mileage",
                PricePerDay = 320m,
                Currency = "USD",
                Rating = 5.0,
                ReviewsCount = 98,
                Badge = "VIP Chauffeur Fleet",
                CancellationPolicy = "Free cancellation up to 48 hours before pickup",
                SecurityDeposit = 300m,
                MinimumAge = 25,
                Images = new List<string>
                {
                    "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1563720223523-491ff04651de?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
                    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                },
                Features = new List<string> { "MBUX Interior Assistant & Head-Up Display", "Burmester 3D Surround Sound", "AIRMATIC Air Suspension", "Rear Tablet Controls" },
                Inclusions = new List<string> { "Full Comprehensive Swiss Cover", "Airport VIP Handover", "Unlimited Swiss Motorway Vignette" },
                Requirements = new List<string> { "Valid Driving License", "Security Deposit" }
            }
        };

        UpsertCarRentals(db, cars);
    }

    private static void SeedBookings(AppDbContext db)
    {
        var existingIds = new HashSet<string>(db.Bookings.AsNoTracking().Select(b => b.Id), StringComparer.OrdinalIgnoreCase);

        var bookings = new List<Booking>
        {
            new Booking
            {
                Id = "bk-seed-001",
                BookingReference = "GT-HTL-782190",
                BrandId = "wanderly",
                ModuleType = "HOTEL",
                ItemId = "hotel-al-khoory-dubai",
                ItemTitle = "Al Khoory Executive Hotel",
                ItemSubtitle = "Al Wasl Road, Opposite Iranian Hospital, Dubai",
                ItemImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
                CustomerName = "Aryan Patel",
                CustomerEmail = "booking@gujjutours.com",
                CustomerPhone = "+91 9875095616",
                SpecialRequests = "High floor room preferred. Pure veg breakfast requested.",
                StartDate = DateTime.UtcNow.AddDays(7),
                EndDate = DateTime.UtcNow.AddDays(11),
                OptionName = "Deluxe Room",
                GuestsCount = 2,
                AdultsCount = 2,
                ChildrenCount = 0,
                InfantsCount = 0,
                BasePrice = 27200m,
                TaxesAndFees = 0m,
                Discount = 0m,
                TotalPrice = 27200m,
                Currency = "INR",
                BookingStatus = "Confirmed",
                PaymentStatus = "Paid",
                VoucherNumber = "VOU-DXB-98421",
                VoucherIssuedAt = DateTime.UtcNow.AddDays(-2),
                BookingDetailsJson = "{\"city\":\"Dubai\",\"country\":\"United Arab Emirates\",\"nights\":4}",
                CreatedAt = DateTime.UtcNow.AddDays(-2),
                UpdatedAt = DateTime.UtcNow.AddDays(-2)
            },
            new Booking
            {
                Id = "bk-seed-002",
                BookingReference = "GT-SAF-10492",
                BrandId = "wanderly",
                ModuleType = "TOUR",
                ItemId = "tour-dubai-desert-safari",
                ItemTitle = "Dubai Evening Desert Safari with BBQ & Jain Dinner",
                ItemSubtitle = "Dune bashing, camel ride, sandboarding, live Tanoura & fire show",
                ItemImage = "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
                CustomerName = "Aryan Patel",
                CustomerEmail = "booking@gujjutours.com",
                CustomerPhone = "+91 9875095616",
                SpecialRequests = "Pure Veg dinner table reservation.",
                StartDate = DateTime.UtcNow.AddDays(8),
                EndDate = DateTime.UtcNow.AddDays(8),
                OptionName = "VIP 4x4 Camp Access",
                GuestsCount = 2,
                AdultsCount = 2,
                ChildrenCount = 0,
                InfantsCount = 0,
                BasePrice = 4998m,
                TaxesAndFees = 0m,
                Discount = 0m,
                TotalPrice = 4998m,
                Currency = "INR",
                BookingStatus = "Confirmed",
                PaymentStatus = "Paid",
                VoucherNumber = "VOU-SAF-10492",
                VoucherIssuedAt = DateTime.UtcNow.AddDays(-2),
                BookingDetailsJson = "{\"city\":\"Dubai\",\"slot\":\"15:00 - 21:30\",\"pickup\":\"Al Khoory Hotel Lobby\"}",
                CreatedAt = DateTime.UtcNow.AddDays(-2),
                UpdatedAt = DateTime.UtcNow.AddDays(-2)
            },
            new Booking
            {
                Id = "bk-seed-003",
                BookingReference = "TGA-CAR-849102",
                BrandId = "travelpro",
                ModuleType = "CARRENTAL",
                ItemId = "car-perodua-alza-langkawi",
                ItemTitle = "Perodua Alza New Variant 1.5 (A)",
                ItemSubtitle = "7-Seater Family MPV with Unlimited Island Mileage",
                ItemImage = "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
                CustomerName = "Aryan Patel",
                CustomerEmail = "booking@gujjutours.com",
                CustomerPhone = "+91 9875095616",
                SpecialRequests = "Arriving on flight AK 9327 at 11:20 AM. Please meet at arrivals column 4.",
                StartDate = DateTime.UtcNow.AddDays(14),
                EndDate = DateTime.UtcNow.AddDays(18),
                OptionName = "Self-Drive Rental",
                GuestsCount = 4,
                AdultsCount = 4,
                ChildrenCount = 0,
                InfantsCount = 0,
                BasePrice = 160m,
                TaxesAndFees = 0m,
                Discount = 0m,
                TotalPrice = 160m,
                Currency = "USD",
                BookingStatus = "Voucher Issued",
                PaymentStatus = "Paid",
                VoucherNumber = "TGA-VOU-849102",
                VoucherIssuedAt = DateTime.UtcNow.AddDays(-1),
                BookingDetailsJson = "{\"city\":\"Langkawi\",\"pickupLocation\":\"Langkawi International Airport (LGK)\",\"days\":4}",
                CreatedAt = DateTime.UtcNow.AddDays(-1),
                UpdatedAt = DateTime.UtcNow.AddDays(-1)
            },
            new Booking
            {
                Id = "bk-seed-004",
                BookingReference = "GT-CRU-554210",
                BrandId = "wanderly",
                ModuleType = "CRUISE",
                ItemId = "cruise-dubai-marina-glass-dhow",
                ItemTitle = "Dubai Marina Luxury Glass Dhow Cruise & Jain Buffet",
                ItemSubtitle = "Illuminated evening cruise through Dubai Marina, JBR, and Ain Dubai",
                ItemImage = "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
                CustomerName = "Aryan Patel",
                CustomerEmail = "booking@gujjutours.com",
                CustomerPhone = "+91 9875095616",
                SpecialRequests = "Window seat on Upper Open Sky Deck.",
                StartDate = DateTime.UtcNow.AddDays(9),
                EndDate = DateTime.UtcNow.AddDays(9),
                OptionName = "Upper Open Sky Deck",
                GuestsCount = 2,
                AdultsCount = 2,
                ChildrenCount = 0,
                InfantsCount = 0,
                BasePrice = 6400m,
                TaxesAndFees = 0m,
                Discount = 1000m,
                TotalPrice = 5400m,
                Currency = "INR",
                BookingStatus = "Confirmed",
                PaymentStatus = "Paid",
                VoucherNumber = "VOU-CRU-554210",
                VoucherIssuedAt = DateTime.UtcNow.AddDays(-1),
                BookingDetailsJson = "{\"port\":\"Dubai Marina Pier 7\",\"time\":\"20:30 Starlight Sail\"}",
                CreatedAt = DateTime.UtcNow.AddDays(-1),
                UpdatedAt = DateTime.UtcNow.AddDays(-1)
            },
            new Booking
            {
                Id = "bk-seed-005",
                BookingReference = "TH-HTL-612044",
                BrandId = "mytravel",
                ModuleType = "HOTEL",
                ItemId = "th-hotel-atlantis",
                ItemTitle = "Atlantis The Palm, Dubai",
                ItemSubtitle = "Crescent Road, The Palm Jumeirah, Dubai",
                ItemImage = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
                CustomerName = "Technoheaven Partner",
                CustomerEmail = "member@technoheaven.com",
                CustomerPhone = "+971 4 426 2626",
                SpecialRequests = "VIP Imperial Club airport arrival meet and greet.",
                StartDate = DateTime.UtcNow.AddDays(10),
                EndDate = DateTime.UtcNow.AddDays(13),
                OptionName = "Ocean King Room",
                GuestsCount = 2,
                AdultsCount = 2,
                ChildrenCount = 0,
                InfantsCount = 0,
                BasePrice = 1155m,
                TaxesAndFees = 0m,
                Discount = 0m,
                TotalPrice = 1155m,
                Currency = "USD",
                BookingStatus = "Confirmed",
                PaymentStatus = "Paid",
                VoucherNumber = "VOU-TH-HTL-61204",
                VoucherIssuedAt = DateTime.UtcNow.AddDays(-1),
                BookingDetailsJson = "{\"city\":\"Dubai\",\"country\":\"United Arab Emirates\",\"nights\":3}",
                CreatedAt = DateTime.UtcNow.AddDays(-1),
                UpdatedAt = DateTime.UtcNow.AddDays(-1)
            }
        };

        AddMissingEntities(db, bookings, b => b.Id, existingIds);
    }

    private static void SeedDestinations(AppDbContext db)
    {
        var existingIds = new HashSet<string>(db.Destinations.AsNoTracking().Select(d => d.Id), StringComparer.OrdinalIgnoreCase);

        var destinations = new List<Destination>
        {
            // TECHNOHEAVEN (mytravel)
            new Destination
            {
                Id = "scotland-highlands",
                Name = "Scotland",
                Country = "United Kingdom",
                Description = "Historic castles, misty glens, Jacobite steam railways, and Edinburgh heritage.",
                LongDescription = "Experience the magic of Edinburgh's Royal Mile, cross the Glenfinnan Viaduct, and explore Loch Ness and the Isle of Skye with curated luxury properties.",
                ImageUrl = "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=1000&q=80",
                Price = 1099m,
                Currency = "USD",
                DurationDays = 6,
                Duration = "6 Days / 5 Nights",
                Tags = new List<string> { "heritage", "rail", "castles" },
                Rating = 4.9,
                IsActive = true,
                Brand = "mytravel",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "egypt-cairo-luxor",
                Name = "Egypt",
                Country = "Egypt",
                Description = "Great Pyramids of Giza, Valley of the Kings, and 5-star Nile river cruising.",
                LongDescription = "Uncover thousands of years of pharaonic history across Cairo, Luxor, and Aswan with VIP private guides and luxury Nile cruises.",
                ImageUrl = "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1000&q=80",
                Price = 1280m,
                Currency = "USD",
                DurationDays = 8,
                Duration = "8 Days / 7 Nights",
                Tags = new List<string> { "culture", "history", "cruise" },
                Rating = 4.9,
                IsActive = true,
                Brand = "mytravel",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "switzerland-alps",
                Name = "Switzerland",
                Country = "Switzerland",
                Description = "Panoramic alpine rail, Jungfraujoch peaks, Lucerne lakes, and luxury chalets.",
                LongDescription = "Journey through Zermatt, Interlaken, and Lucerne aboard Glacier Express panoramic carriages with lakeside five-star stays.",
                ImageUrl = "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1000&q=80",
                Price = 1490m,
                Currency = "USD",
                DurationDays = 7,
                Duration = "7 Days / 6 Nights",
                Tags = new List<string> { "alpine", "rail", "scenic" },
                Rating = 4.9,
                IsActive = true,
                Brand = "mytravel",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "dubai-b2b-hub",
                Name = "Dubai Corporate Hub",
                Country = "United Arab Emirates",
                Description = "Wholesale portfolio, Palm Jumeirah resorts, desert safaris, and VIP airport fleet.",
                LongDescription = "Direct B2B allotments at Atlantis The Palm, Burj Al Arab, and Downtown DIFC business suites with instant voucher fulfillment.",
                ImageUrl = "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80",
                Price = 385m,
                Currency = "USD",
                DurationDays = 4,
                Duration = "Wholesale Direct",
                Tags = new List<string> { "luxury", "corporate", "hub" },
                Rating = 4.9,
                IsActive = true,
                Brand = "mytravel",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            // TRIPGOASIA (travelpro)
            new Destination
            {
                Id = "langkawi-malaysia",
                Name = "Langkawi",
                Country = "Malaysia",
                Description = "UNESCO Geopark mangroves, SkyCab vistas, island hopping, and duty-free beaches.",
                LongDescription = "24.7–32.2° tropical archipelago featuring Kilim Karst Geopark cruises, Pantai Cenang beachfront resorts, and self-drive car fleet.",
                ImageUrl = "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1000&q=80",
                Price = 360m,
                Currency = "USD",
                DurationDays = 4,
                Duration = "4 Days / 3 Nights",
                Tags = new List<string> { "island", "beach", "adventure" },
                Rating = 4.9,
                IsActive = true,
                Brand = "travelpro",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "kuala-lumpur-malaysia",
                Name = "Kuala Lumpur",
                Country = "Malaysia",
                Description = "Petronas Twin Towers skyline, Batu Caves heritage, and bustling street markets.",
                LongDescription = "Cosmopolitan Asian hub blending Bukit Bintang dining, Petronas skyline views, and effortless airport transfers.",
                ImageUrl = "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1000&q=80",
                Price = 420m,
                Currency = "USD",
                DurationDays = 4,
                Duration = "4 Days / 3 Nights",
                Tags = new List<string> { "city", "skyline", "food" },
                Rating = 4.8,
                IsActive = true,
                Brand = "travelpro",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "phuket-thailand",
                Name = "Phuket",
                Country = "Thailand",
                Description = "Phi Phi Island speedboats, emerald lagoons, Patong nightlife, and beach resorts.",
                LongDescription = "Thailand's premier Andaman Sea getaway with Maya Bay excursions, snorkeling reefs, and cliffside ocean resorts.",
                ImageUrl = "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1000&q=80",
                Price = 540m,
                Currency = "USD",
                DurationDays = 5,
                Duration = "5 Days / 4 Nights",
                Tags = new List<string> { "beach", "islands", "cruise" },
                Rating = 4.9,
                IsActive = true,
                Brand = "travelpro",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "danang-vietnam",
                Name = "Da Nang",
                Country = "Vietnam",
                Description = "Ba Na Hills Golden Giant Bridge, Marble Mountains, and Hoi An lantern old town.",
                LongDescription = "Central Vietnam coastal gem combining Guinness-record mountain cable cars with UNESCO heritage streets in nearby Hoi An.",
                ImageUrl = "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80",
                Price = 590m,
                Currency = "USD",
                DurationDays = 5,
                Duration = "5 Days / 4 Nights",
                Tags = new List<string> { "culture", "mountains", "coastal" },
                Rating = 4.9,
                IsActive = true,
                Brand = "travelpro",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            // GUJJUTOURS (wanderly)
            new Destination
            {
                Id = "dubai-gujju",
                Name = "Dubai",
                Country = "United Arab Emirates",
                Description = "Burj Khalifa, Desert Safari with Jain BBQ, Dubai Frame, and Marina Dhow Cruise.",
                LongDescription = "India's #1 family holiday circuit with Indian Pure-Veg & Jain meal support, Gujarati tour managers, and 4★/5★ hotels.",
                ImageUrl = "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80",
                Price = 42000m,
                Currency = "INR",
                DurationDays = 5,
                Duration = "5 Days / 4 Nights",
                Tags = new List<string> { "visafree", "family", "pure-veg", "shopping" },
                Rating = 4.9,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "singapore-gujju",
                Name = "Singapore",
                Country = "Singapore",
                Description = "Marina Bay, Sentosa Cable Car, Universal Studios, and Night Safari family package.",
                LongDescription = "Complete family & honeymoon holiday featuring Indian vegetarian dining, Gardens by the Bay domes, and Sentosa fun.",
                ImageUrl = "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=80",
                Price = 58000m,
                Currency = "INR",
                DurationDays = 6,
                Duration = "6 Days / 5 Nights",
                Tags = new List<string> { "visafree", "family", "theme-parks", "city" },
                Rating = 4.9,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "abu-dhabi-gujju",
                Name = "Abu Dhabi",
                Country = "United Arab Emirates",
                Description = "Sheikh Zayed Grand Mosque, Ferrari World Yas Island, and BAPS Hindu Mandir.",
                LongDescription = "Seamless UAE day excursions and luxury Corniche stays curated for families and groups from Gujarat and across India.",
                ImageUrl = "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=1000&q=80",
                Price = 34500m,
                Currency = "INR",
                DurationDays = 4,
                Duration = "4 Days / 3 Nights",
                Tags = new List<string> { "spiritual", "culture", "theme-parks", "family" },
                Rating = 4.9,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "bali-indonesia",
                Name = "Bali",
                Country = "Indonesia",
                Description = "Lush rice terraces, sacred temples, and world-class surf breaks.",
                LongDescription = "Bali blends spiritual tradition with tropical escape. Explore the terraced rice paddies of Ubud, surf the swells off Uluwatu, and unwind on white-sand beaches.",
                ImageUrl = "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80",
                Price = 899m,
                Currency = "USD",
                DurationDays = 7,
                Duration = "7 Days / 6 Nights",
                Tags = new List<string> { "scenic", "spiritual", "visafree", "honeymoon", "beach", "culture" },
                Rating = 4.8,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "kashmir-india",
                Name = "Kashmir",
                Country = "India",
                Description = "Srinagar Dal Lake houseboats, Gulmarg Gondola rides, and Pahalgam pine valleys.",
                LongDescription = "Heaven on Earth with shikara rides, snowcapped Himalayan peaks, and saffron valley excursions.",
                ImageUrl = "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=80",
                Price = 24999m,
                Currency = "INR",
                DurationDays = 6,
                Duration = "6 Days / 5 Nights",
                Tags = new List<string> { "scenic", "honeymoon", "mountains", "nature" },
                Rating = 4.9,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "kerala-india",
                Name = "Kerala",
                Country = "India",
                Description = "Alleppey backwater houseboats, Munnar tea estates, and spice gardens of Thekkady.",
                LongDescription = "God's Own Country offering authentic Ayurvedic rejuvenation, serene backwaters, and misty green hills.",
                ImageUrl = "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80",
                Price = 22999m,
                Currency = "INR",
                DurationDays = 5,
                Duration = "5 Days / 4 Nights",
                Tags = new List<string> { "scenic", "honeymoon", "backwaters", "nature" },
                Rating = 4.9,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "maldives-islands",
                Name = "Maldives",
                Country = "Maldives",
                Description = "Overwater villas, private seaplane transfers, and crystal-clear turquoise lagoons.",
                LongDescription = "The ultimate tropical honeymoon haven with luxury all-inclusive meal plans and house reef snorkeling.",
                ImageUrl = "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=80",
                Price = 49999m,
                Currency = "INR",
                DurationDays = 4,
                Duration = "4 Days / 3 Nights",
                Tags = new List<string> { "visafree", "honeymoon", "beach", "luxury" },
                Rating = 4.9,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "varanasi-india",
                Name = "Varanasi",
                Country = "India",
                Description = "Ancient Ganga river aarti, Kashi Vishwanath corridor, and Sarnath Buddhist shrines.",
                LongDescription = "The world's oldest living city offering profound spiritual peace, dawn boat rides, and sacred temple darshans.",
                ImageUrl = "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80",
                Price = 14999m,
                Currency = "INR",
                DurationDays = 4,
                Duration = "4 Days / 3 Nights",
                Tags = new List<string> { "spiritual", "ghats", "temples", "pilgrimage" },
                Rating = 4.9,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "dwarka-india",
                Name = "Dwarka",
                Country = "India",
                Description = "Dwarkadhish Temple, Bet Dwarka boat crossing, and Somnath Jyotirlinga darshan.",
                LongDescription = "Sacred Saurashtra pilgrimage along Arabian Sea coast with certified pure vegetarian and Jain dining.",
                ImageUrl = "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1000&q=80",
                Price = 12999m,
                Currency = "INR",
                DurationDays = 3,
                Duration = "3 Days / 2 Nights",
                Tags = new List<string> { "spiritual", "gujarat", "temples", "pilgrimage" },
                Rating = 4.9,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Destination
            {
                Id = "haridwar-india",
                Name = "Haridwar",
                Country = "India",
                Description = "Har Ki Pauri evening aarti, Rishikesh Laxman Jhula, and Himalayan foothills.",
                LongDescription = "Gateway to the Char Dham pilgrimage with Holy Ganga riverside stays and peaceful yoga ashrams.",
                ImageUrl = "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80",
                Price = 18999m,
                Currency = "INR",
                DurationDays = 5,
                Duration = "5 Days / 4 Nights",
                Tags = new List<string> { "spiritual", "himalayas", "ganga", "pilgrimage" },
                Rating = 4.9,
                IsActive = true,
                Brand = "wanderly",
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        };

        foreach (var d in destinations)
        {
            var dbDest = db.Destinations.Find(d.Id);
            if (dbDest == null)
            {
                db.Destinations.Add(d);
            }
            else
            {
                dbDest.Tags = d.Tags;
                dbDest.Name = d.Name;
                dbDest.Country = d.Country;
                dbDest.ImageUrl = d.ImageUrl;
                dbDest.Price = d.Price;
                dbDest.IsActive = d.IsActive;
            }
        }
        db.SaveChanges();
    }

    private static void SeedExchangeRates(AppDbContext db)
    {
        var rates = new List<ExchangeRate>
        {
            // Rates from INR (Base currency) - Clearly marked "demo rates"
            new() { Id = "rate-inr-inr", FromCurrency = "INR", ToCurrency = "INR", Rate = 1.0m, Source = "demo rates" },
            new() { Id = "rate-inr-usd", FromCurrency = "INR", ToCurrency = "USD", Rate = 0.012m, Source = "demo rates" },
            new() { Id = "rate-inr-aed", FromCurrency = "INR", ToCurrency = "AED", Rate = 0.044m, Source = "demo rates" },
            new() { Id = "rate-inr-eur", FromCurrency = "INR", ToCurrency = "EUR", Rate = 0.011m, Source = "demo rates" },
            new() { Id = "rate-inr-gbp", FromCurrency = "INR", ToCurrency = "GBP", Rate = 0.0095m, Source = "demo rates" },
            new() { Id = "rate-inr-sgd", FromCurrency = "INR", ToCurrency = "SGD", Rate = 0.016m, Source = "demo rates" },
            new() { Id = "rate-inr-thb", FromCurrency = "INR", ToCurrency = "THB", Rate = 0.42m, Source = "demo rates" },
            new() { Id = "rate-inr-myr", FromCurrency = "INR", ToCurrency = "MYR", Rate = 0.054m, Source = "demo rates" },
            new() { Id = "rate-inr-idr", FromCurrency = "INR", ToCurrency = "IDR", Rate = 195.0m, Source = "demo rates" },

            // Rates from USD
            new() { Id = "rate-usd-usd", FromCurrency = "USD", ToCurrency = "USD", Rate = 1.0m, Source = "demo rates" },
            new() { Id = "rate-usd-inr", FromCurrency = "USD", ToCurrency = "INR", Rate = 83.333m, Source = "demo rates" },
            new() { Id = "rate-usd-aed", FromCurrency = "USD", ToCurrency = "AED", Rate = 3.672m, Source = "demo rates" },
            new() { Id = "rate-usd-eur", FromCurrency = "USD", ToCurrency = "EUR", Rate = 0.92m, Source = "demo rates" },
            new() { Id = "rate-usd-gbp", FromCurrency = "USD", ToCurrency = "GBP", Rate = 0.79m, Source = "demo rates" },

            // Cross rates to INR
            new() { Id = "rate-aed-inr", FromCurrency = "AED", ToCurrency = "INR", Rate = 22.727m, Source = "demo rates" },
            new() { Id = "rate-eur-inr", FromCurrency = "EUR", ToCurrency = "INR", Rate = 90.909m, Source = "demo rates" },
            new() { Id = "rate-gbp-inr", FromCurrency = "GBP", ToCurrency = "INR", Rate = 105.263m, Source = "demo rates" }
        };

        foreach (var r in rates)
        {
            var dbRate = db.ExchangeRates.Find(r.Id);
            if (dbRate == null)
            {
                db.ExchangeRates.Add(r);
            }
            else
            {
                dbRate.FromCurrency = r.FromCurrency;
                dbRate.ToCurrency = r.ToCurrency;
                dbRate.Rate = r.Rate;
                dbRate.Source = r.Source;
                dbRate.UpdatedAt = DateTime.UtcNow;
            }
        }
    }

    private static void SeedDestinationImages(AppDbContext db)
    {
        var existing = new HashSet<string>(db.DestinationImages.AsNoTracking().Select(i => i.Id), StringComparer.OrdinalIgnoreCase);
        var destinations = db.Destinations.AsNoTracking().ToList();

        foreach (var d in destinations)
        {
            var mainId = $"dimg-{d.Id}-main";
            if (!existing.Contains(mainId))
            {
                db.DestinationImages.Add(new DestinationImage
                {
                    Id = mainId,
                    DestinationId = d.Id,
                    Url = !string.IsNullOrWhiteSpace(d.ImageUrl) ? d.ImageUrl : "",
                    Alt = $"{d.Name}, {d.Country}",
                    Role = "main",
                    SortOrder = 0
                });
            }
        }
    }

    private static void UpdateDestinationReferences(AppDbContext db)
    {
        // 1. Ensure all destinations have Type, Slug, ParentId, and deactivate hotel names
        var allDestinations = db.Destinations.ToList();
        foreach (var d in allDestinations)
        {
            d.Type = string.Equals(d.Country, "India", StringComparison.OrdinalIgnoreCase) ? "domestic" : "international";
            if (string.IsNullOrWhiteSpace(d.Slug))
            {
                d.Slug = d.Id;
            }

            // Deactivate fake destinations that are hotel / corporate hub names
            if (d.Id.Equals("dubai-b2b-hub", StringComparison.OrdinalIgnoreCase) ||
                d.Name.Contains("Corporate Hub", StringComparison.OrdinalIgnoreCase) ||
                d.Id.Equals("singapore-business", StringComparison.OrdinalIgnoreCase) ||
                d.Name.Contains("Financial District", StringComparison.OrdinalIgnoreCase))
            {
                d.IsActive = false;
            }
        }

        // Canonical mapping for city/region tokens to valid destination IDs
        var destMap = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { "Dubai", "dubai-gujju" },
            { "Dubai Corporate Hub", "dubai-gujju" },
            { "Abu Dhabi", "abu-dhabi-gujju" },
            { "Singapore", "singapore-gujju" },
            { "Singapore Financial District", "singapore-gujju" },
            { "Bali", "bali-indonesia" },
            { "Langkawi", "langkawi-malaysia" },
            { "Kuala Lumpur", "kuala-lumpur-malaysia" },
            { "Phuket", "phuket-thailand" },
            { "Bangkok", "phuket-thailand" },
            { "Da Nang", "danang-vietnam" },
            { "Scotland", "scotland-highlands" },
            { "Edinburgh", "scotland-highlands" },
            { "Egypt", "egypt-cairo-luxor" },
            { "Cairo", "egypt-cairo-luxor" },
            { "Switzerland", "switzerland-alps" },
            { "Zurich", "switzerland-alps" },
            { "Interlaken", "switzerland-alps" }
        };

        // 2. Link Hotels to DestinationId
        var hotels = db.Hotels.ToList();
        foreach (var h in hotels)
        {
            if (destMap.TryGetValue(h.City, out var dId))
            {
                h.DestinationId = dId;
            }
            else if (destMap.TryGetValue(h.Country, out var cId))
            {
                h.DestinationId = cId;
            }
            else
            {
                var match = allDestinations.FirstOrDefault(d => d.IsActive && (d.Name.Equals(h.City, StringComparison.OrdinalIgnoreCase) || d.Country.Equals(h.Country, StringComparison.OrdinalIgnoreCase)));
                if (match != null)
                {
                    h.DestinationId = match.Id;
                }
            }
        }

        // 3. Link Tours to DestinationId
        var tours = db.Tours.ToList();
        foreach (var t in tours)
        {
            if (destMap.TryGetValue(t.City, out var dId))
            {
                t.DestinationId = dId;
            }
            else if (destMap.TryGetValue(t.Country, out var cId))
            {
                t.DestinationId = cId;
            }
            else
            {
                var match = allDestinations.FirstOrDefault(d => d.IsActive && (d.Name.Equals(t.City, StringComparison.OrdinalIgnoreCase) || d.Country.Equals(t.Country, StringComparison.OrdinalIgnoreCase)));
                if (match != null)
                {
                    t.DestinationId = match.Id;
                }
            }
        }

        // 4. Link HolidayPackages to DestinationId
        var pkgs = db.HolidayPackages.ToList();
        foreach (var p in pkgs)
        {
            bool assigned = false;
            if (p.Destinations != null)
            {
                foreach (var dName in p.Destinations)
                {
                    if (destMap.TryGetValue(dName, out var dId))
                    {
                        p.DestinationId = dId;
                        assigned = true;
                        break;
                    }
                }
            }
            if (!assigned)
            {
                var match = allDestinations.FirstOrDefault(d => d.IsActive && (p.Title.Contains(d.Name, StringComparison.OrdinalIgnoreCase) || (p.Subtitle != null && p.Subtitle.Contains(d.Name, StringComparison.OrdinalIgnoreCase))));
                if (match != null)
                {
                    p.DestinationId = match.Id;
                }
                else
                {
                    p.DestinationId = "dubai-gujju";
                }
            }
        }
    }
}
