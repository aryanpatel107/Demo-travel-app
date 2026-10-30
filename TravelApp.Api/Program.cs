using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using TravelApp.Api.Data;
using TravelApp.Api.Services;

var builder = WebApplication.CreateBuilder(args);

static string GetBrandCookieName(string? brandId)
{
    var normalized = string.IsNullOrWhiteSpace(brandId)
        ? ""
        : brandId.Trim();

    if (normalized.Equals(
            "wanderly",
            StringComparison.OrdinalIgnoreCase))
    {
        return "travelapp_auth_wanderly";
    }

    if (normalized.Equals(
            "travelpro",
            StringComparison.OrdinalIgnoreCase))
    {
        return "travelapp_auth_travelpro";
    }

    if (normalized.Equals(
            "mytravel",
            StringComparison.OrdinalIgnoreCase))
    {
        return "travelapp_auth_mytravel";
    }

    if (normalized.Equals(
            "techno-b2b",
            StringComparison.OrdinalIgnoreCase))
    {
        return "travelapp_auth_techno_b2b";
    }

    return "travelapp_auth";
}

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpContextAccessor();

builder.Services.AddScoped<CurrentUserContext>();
builder.Services.AddScoped<BrandContext>();
builder.Services.AddScoped<JwtTokenService>();

builder.Services.AddDbContext<AppDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") ?? "Data Source=travelapp.db";
    options.UseSqlite(connectionString);
    options.ConfigureWarnings(w =>
        w.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.RelationalEventId.PendingModelChangesWarning));
});

var jwtKey =
    builder.Configuration["Jwt:Key"]
    ?? "travelapp-development-key-change-me-in-production";

var jwtIssuer =
    builder.Configuration["Jwt:Issuer"]
    ?? "travel-app-api";

var jwtAudience =
    builder.Configuration["Jwt:Audience"]
    ?? "travel-app-web";

var keyBytes = Encoding.UTF8.GetBytes(jwtKey);

builder.Services
    .AddAuthentication(
        JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,

                IssuerSigningKey =
                    new SymmetricSecurityKey(keyBytes),

                ValidateIssuer = true,
                ValidIssuer = jwtIssuer,

                ValidateAudience = true,
                ValidAudience = jwtAudience,

                ValidateLifetime = true,

                ClockSkew = TimeSpan.FromMinutes(1)
            };

        options.Events = new JwtBearerEvents
        {
            /*
             * --------------------------------------------------
             * Find the correct authentication cookie.
             *
             * The frontend sends:
             *
             * X-Brand: 2
             *
             * The database contains:
             *
             * ExternalWebsiteId = 2
             * Id = techno-b2b
             *
             * Therefore we resolve:
             *
             * 2 -> techno-b2b
             *    -> travelapp_auth_techno_b2b
             * --------------------------------------------------
             */
            OnMessageReceived = async context =>
            {
                if (!string.IsNullOrWhiteSpace(context.Request.Headers.Authorization))
                {
                    return;
                }

                var brandFromHeader =
                    context.Request.Headers["X-Brand"]
                        .FirstOrDefault();

                if (string.IsNullOrWhiteSpace(
                        brandFromHeader))
                {
                    return;
                }

                var normalizedBrand =
                    brandFromHeader.Trim();

                /*
                 * Existing local brand IDs can be used
                 * directly.
                 */
                if (!normalizedBrand.Equals(
                        "wanderly",
                        StringComparison.OrdinalIgnoreCase) &&
                    !normalizedBrand.Equals(
                        "travelpro",
                        StringComparison.OrdinalIgnoreCase) &&
                    !normalizedBrand.Equals(
                        "mytravel",
                        StringComparison.OrdinalIgnoreCase) &&
                    !normalizedBrand.Equals(
                        "techno-b2b",
                        StringComparison.OrdinalIgnoreCase))
                {
                    /*
                     * If it isn't a local brand ID,
                     * try to resolve it as the remote
                     * Technoheaven website ID.
                     */
                    if (!int.TryParse(
                            normalizedBrand,
                            out var externalWebsiteId))
                    {
                        return;
                    }

                    var db =
                        context.HttpContext.RequestServices
                            .GetRequiredService<AppDbContext>();

                    var brand =
                        await db.Brands
                            .AsNoTracking()
                            .FirstOrDefaultAsync(
                                b =>
                                    b.ExternalWebsiteId ==
                                    externalWebsiteId &&
                                    b.IsActive);

                    if (brand == null)
                    {
                        return;
                    }

                    normalizedBrand =
                        brand.Id;
                }

                var cookieName =
                    GetBrandCookieName(
                        normalizedBrand);

                var token =
                    context.Request.Cookies[
                        cookieName];

                if (!string.IsNullOrWhiteSpace(
                        token))
                {
                    context.Token = token;
                }
            },

            /*
             * --------------------------------------------------
             * Validate that the authenticated JWT belongs
             * to the requested brand.
             * --------------------------------------------------
             */
            OnTokenValidated = async context =>
            {
                var brandFromHeader =
                    context.Request.Headers["X-Brand"]
                        .FirstOrDefault();

                var brandFromToken =
                    context.Principal?
                        .FindFirst("brand_id")?
                        .Value;

                if (string.IsNullOrWhiteSpace(brandFromHeader))
                {
                    brandFromHeader = brandFromToken;
                }

                if (string.IsNullOrWhiteSpace(
                        brandFromHeader) ||
                    string.IsNullOrWhiteSpace(
                        brandFromToken))
                {
                    context.Fail(
                        "Brand information is missing."
                    );

                    return;
                }

                var normalizedHeader =
                    brandFromHeader.Trim();

                /*
                 * Resolve numeric remote website IDs
                 * through the database.
                 */
                if (int.TryParse(
                        normalizedHeader,
                        out var externalWebsiteId))
                {
                    var db =
                        context.HttpContext.RequestServices
                            .GetRequiredService<AppDbContext>();

                    var brand =
                        await db.Brands
                            .AsNoTracking()
                            .FirstOrDefaultAsync(
                                b =>
                                    b.ExternalWebsiteId ==
                                    externalWebsiteId &&
                                    b.IsActive);

                    if (brand == null)
                    {
                        context.Fail(
                            "Unknown external website ID."
                        );

                        return;
                    }

                    normalizedHeader =
                        brand.Id;
                }

                /*
                 * Only allow known local brands after
                 * external IDs have been resolved.
                 */
                var validLocalBrand =
                    normalizedHeader.Equals(
                        "wanderly",
                        StringComparison.OrdinalIgnoreCase)
                    ||
                    normalizedHeader.Equals(
                        "travelpro",
                        StringComparison.OrdinalIgnoreCase)
                    ||
                    normalizedHeader.Equals(
                        "mytravel",
                        StringComparison.OrdinalIgnoreCase)
                    ||
                    normalizedHeader.Equals(
                        "techno-b2b",
                        StringComparison.OrdinalIgnoreCase);

                if (!validLocalBrand)
                {
                    context.Fail(
                        "Unknown requesting brand."
                    );

                    return;
                }

                /*
                 * Compare the resolved requesting brand
                 * with the brand stored in the JWT.
                 */
                if (!string.Equals(
                        normalizedHeader,
                        brandFromToken.Trim(),
                        StringComparison.OrdinalIgnoreCase))
                {
                    context.Fail(
                        "Token brand does not match the requesting site's brand."
                    );

                    return;
                }
            }
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddHttpClient();

var allowedOrigins =
    builder.Configuration
        .GetSection("Cors:AllowedOrigins")
        .Get<string[]>()
    ?? new[]
    {
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    };

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowNextJs", policy =>
    {
        if (builder.Environment.IsDevelopment())
        {
            policy
                .SetIsOriginAllowed(_ => true)
                .AllowCredentials()
                .AllowAnyHeader()
                .AllowAnyMethod();
        }
        else
        {
            policy
                .WithOrigins(allowedOrigins)
                .AllowCredentials()
                .AllowAnyHeader()
                .AllowAnyMethod();
        }
    });
});

var app = builder.Build();
 
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();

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

    DbInitializer.Initialize(db);

    // Ensure EF Core migrations history table is populated so 'dotnet ef database update' works seamlessly
    db.Database.ExecuteSqlRaw(@"
        CREATE TABLE IF NOT EXISTS ""__EFMigrationsHistory"" (
            ""MigrationId"" TEXT NOT NULL CONSTRAINT ""PK___EFMigrationsHistory"" PRIMARY KEY,
            ""ProductVersion"" TEXT NOT NULL
        );
        INSERT OR IGNORE INTO ""__EFMigrationsHistory"" (""MigrationId"", ""ProductVersion"") VALUES
        ('20260825085412_InitialCreate', '10.0.11'),
        ('20260901102906_BrandOwnershipAndPaymentState', '10.0.11'),
        ('20260901104824_AuthBrandUserModel', '10.0.11'),
        ('20260902084409_BrandScopedUserEmailUniqueness', '10.0.11'),
        ('20260903072022_InitialPostgres', '10.0.11'),
        ('20260904093553_AddTripItemsAndCancellation', '10.0.11'),
        ('20260908052035_AddBrandHostname', '10.0.11'),
        ('20260908063315_ExpandBrandConfig', '10.0.11'),
        ('20260911114208_AddReviews', '10.0.11'),
        ('20260915114022_AddExternalWebsiteIdToBrand', '10.0.11'),
        ('20260921053215_UpdateBrandHostnames', '10.0.11'),
        ('20261027094830_AddDestinationsAndWishlist', '10.0.11');
    ");
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseCors("AllowNextJs");

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();