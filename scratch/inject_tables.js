const fs = require('fs');
const path = require('path');

const programCsPath = path.resolve(__dirname, '../TravelApp.Api/Program.cs');
let content = fs.readFileSync(programCsPath, 'utf8');

const target = '    db.Database.EnsureCreated();\r\n    DbInitializer.Initialize(db);';

const sqlTables = `    db.Database.EnsureCreated();

    // Ensure all module tables exist even if SQLite database was previously created
    db.Database.ExecuteSqlRaw(@"
        CREATE TABLE IF NOT EXISTS ""Hotels"" (
            ""Id"" TEXT NOT NULL CONSTRAINT ""PK_Hotels"" PRIMARY KEY,
            ""BrandId"" TEXT NOT NULL,
            ""IsDemo"" INTEGER NOT NULL,
            ""Name"" TEXT NOT NULL,
            ""City"" TEXT NOT NULL,
            ""Country"" TEXT NOT NULL,
            ""StarRating"" TEXT NOT NULL,
            ""PropertyCategory"" TEXT NOT NULL,
            ""Description"" TEXT NOT NULL,
            ""Address"" TEXT NOT NULL,
            ""Latitude"" REAL NOT NULL,
            ""Longitude"" REAL NOT NULL,
            ""CheckInTime"" TEXT NOT NULL,
            ""CheckOutTime"" TEXT NOT NULL,
            ""PriceFrom"" TEXT NOT NULL,
            ""Currency"" TEXT NOT NULL,
            ""Rating"" REAL NOT NULL,
            ""ReviewsCount"" INTEGER NOT NULL,
            ""Badge"" TEXT NOT NULL,
            ""Images"" TEXT NOT NULL,
            ""Amenities"" TEXT NOT NULL,
            ""Policies"" TEXT NOT NULL,
            ""RoomTypes"" TEXT NOT NULL,
            ""Reviews"" TEXT NOT NULL,
            ""CreatedAt"" TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ""IX_Hotels_BrandId"" ON ""Hotels"" (""BrandId"");

        CREATE TABLE IF NOT EXISTS ""Tours"" (
            ""Id"" TEXT NOT NULL CONSTRAINT ""PK_Tours"" PRIMARY KEY,
            ""BrandId"" TEXT NOT NULL,
            ""IsDemo"" INTEGER NOT NULL,
            ""Title"" TEXT NOT NULL,
            ""Subtitle"" TEXT NOT NULL,
            ""City"" TEXT NOT NULL,
            ""Country"" TEXT NOT NULL,
            ""Duration"" TEXT NOT NULL,
            ""Price"" TEXT NOT NULL,
            ""Currency"" TEXT NOT NULL,
            ""Category"" TEXT NOT NULL,
            ""Rating"" REAL NOT NULL,
            ""ReviewsCount"" INTEGER NOT NULL,
            ""MeetingPoint"" TEXT NOT NULL,
            ""CancellationPolicy"" TEXT NOT NULL,
            ""Images"" TEXT NOT NULL,
            ""Highlights"" TEXT NOT NULL,
            ""Itinerary"" TEXT NOT NULL,
            ""Inclusions"" TEXT NOT NULL,
            ""Exclusions"" TEXT NOT NULL,
            ""Reviews"" TEXT NOT NULL,
            ""CreatedAt"" TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ""IX_Tours_BrandId"" ON ""Tours"" (""BrandId"");

        CREATE TABLE IF NOT EXISTS ""HolidayPackages"" (
            ""Id"" TEXT NOT NULL CONSTRAINT ""PK_HolidayPackages"" PRIMARY KEY,
            ""BrandId"" TEXT NOT NULL,
            ""IsDemo"" INTEGER NOT NULL,
            ""Title"" TEXT NOT NULL,
            ""Subtitle"" TEXT NOT NULL,
            ""DurationDays"" INTEGER NOT NULL,
            ""DurationNights"" INTEGER NOT NULL,
            ""Price"" TEXT NOT NULL,
            ""Currency"" TEXT NOT NULL,
            ""Badge"" TEXT NOT NULL,
            ""Rating"" REAL NOT NULL,
            ""ReviewsCount"" INTEGER NOT NULL,
            ""Destinations"" TEXT NOT NULL,
            ""Images"" TEXT NOT NULL,
            ""HotelsIncluded"" TEXT NOT NULL,
            ""DayWiseItinerary"" TEXT NOT NULL,
            ""Inclusions"" TEXT NOT NULL,
            ""Exclusions"" TEXT NOT NULL,
            ""DepartureDates"" TEXT NOT NULL,
            ""Terms"" TEXT NOT NULL,
            ""Reviews"" TEXT NOT NULL,
            ""CreatedAt"" TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ""IX_HolidayPackages_BrandId"" ON ""HolidayPackages"" (""BrandId"");

        CREATE TABLE IF NOT EXISTS ""TransferServices"" (
            ""Id"" TEXT NOT NULL CONSTRAINT ""PK_TransferServices"" PRIMARY KEY,
            ""BrandId"" TEXT NOT NULL,
            ""IsDemo"" INTEGER NOT NULL,
            ""Title"" TEXT NOT NULL,
            ""Route"" TEXT NOT NULL,
            ""City"" TEXT NOT NULL,
            ""Country"" TEXT NOT NULL,
            ""LuggageRules"" TEXT NOT NULL,
            ""CancellationPolicy"" TEXT NOT NULL,
            ""Rating"" REAL NOT NULL,
            ""ReviewsCount"" INTEGER NOT NULL,
            ""Images"" TEXT NOT NULL,
            ""VehicleTypes"" TEXT NOT NULL,
            ""Reviews"" TEXT NOT NULL,
            ""CreatedAt"" TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ""IX_TransferServices_BrandId"" ON ""TransferServices"" (""BrandId"");

        CREATE TABLE IF NOT EXISTS ""VisaServices"" (
            ""Id"" TEXT NOT NULL CONSTRAINT ""PK_VisaServices"" PRIMARY KEY,
            ""BrandId"" TEXT NOT NULL,
            ""IsDemo"" INTEGER NOT NULL,
            ""Country"" TEXT NOT NULL,
            ""Title"" TEXT NOT NULL,
            ""Description"" TEXT NOT NULL,
            ""HeroImage"" TEXT NOT NULL,
            ""Rating"" REAL NOT NULL,
            ""SuccessRate"" INTEGER NOT NULL,
            ""VisaTypes"" TEXT NOT NULL,
            ""DocumentsRequired"" TEXT NOT NULL,
            ""Faqs"" TEXT NOT NULL,
            ""CreatedAt"" TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ""IX_VisaServices_BrandId"" ON ""VisaServices"" (""BrandId"");

        CREATE TABLE IF NOT EXISTS ""RestaurantItems"" (
            ""Id"" TEXT NOT NULL CONSTRAINT ""PK_RestaurantItems"" PRIMARY KEY,
            ""BrandId"" TEXT NOT NULL,
            ""IsDemo"" INTEGER NOT NULL,
            ""Name"" TEXT NOT NULL,
            ""Cuisine"" TEXT NOT NULL,
            ""City"" TEXT NOT NULL,
            ""Country"" TEXT NOT NULL,
            ""PriceLevel"" TEXT NOT NULL,
            ""Address"" TEXT NOT NULL,
            ""OpeningHours"" TEXT NOT NULL,
            ""Phone"" TEXT NOT NULL,
            ""Rating"" REAL NOT NULL,
            ""ReviewsCount"" INTEGER NOT NULL,
            ""Images"" TEXT NOT NULL,
            ""MenuHighlights"" TEXT NOT NULL,
            ""Features"" TEXT NOT NULL,
            ""Reviews"" TEXT NOT NULL,
            ""CreatedAt"" TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ""IX_RestaurantItems_BrandId"" ON ""RestaurantItems"" (""BrandId"");

        CREATE TABLE IF NOT EXISTS ""FlightEnquiries"" (
            ""Id"" TEXT NOT NULL CONSTRAINT ""PK_FlightEnquiries"" PRIMARY KEY,
            ""BrandId"" TEXT NOT NULL,
            ""TripType"" TEXT NOT NULL,
            ""OriginCity"" TEXT NOT NULL,
            ""DestinationCity"" TEXT NOT NULL,
            ""DepartureDate"" TEXT NOT NULL,
            ""ReturnDate"" TEXT NULL,
            ""Passengers"" INTEGER NOT NULL,
            ""CabinClass"" TEXT NOT NULL,
            ""CustomerName"" TEXT NOT NULL,
            ""CustomerEmail"" TEXT NOT NULL,
            ""CustomerPhone"" TEXT NOT NULL,
            ""Notes"" TEXT NOT NULL,
            ""Status"" TEXT NOT NULL,
            ""CreatedAt"" TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS ""IX_FlightEnquiries_BrandId"" ON ""FlightEnquiries"" (""BrandId"");
        CREATE INDEX IF NOT EXISTS ""IX_FlightEnquiries_Status"" ON ""FlightEnquiries"" (""Status"");
    ");

    DbInitializer.Initialize(db);`;

if (!content.includes(target)) {
    console.error('Target string not found in Program.cs!');
    process.exit(1);
}

content = content.replace(target, sqlTables);
fs.writeFileSync(programCsPath, content, 'utf8');
console.log('Successfully injected SQL tables into Program.cs');

