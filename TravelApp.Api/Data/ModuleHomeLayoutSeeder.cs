using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Models;

namespace TravelApp.Api.Data;

public static class ModuleHomeLayoutSeeder
{
    public static void Seed(AppDbContext db)
    {
        SeedSections(db);
        SeedSearchFields(db);
        SeedFeatureCards(db);
        SeedLinkGroups(db);
        SeedBanners(db);
        db.SaveChanges();
    }

    private static void SeedSections(AppDbContext db)
    {
        var existing = new HashSet<string>(db.ModuleHomeSections.AsNoTracking().Select(s => s.Id), StringComparer.OrdinalIgnoreCase);

        var sections = new List<ModuleHomeSection>
        {
            // ==========================================
            // HOTEL
            // ==========================================
            new()
            {
                Id = "sec-hotel-promo-banners",
                Module = "HOTEL",
                Type = "banner-carousel",
                Title = "Exclusive Hotel Deals & Offers",
                Subtitle = "Handpicked offers and luxury seasonal promotions",
                Order = 1,
                CardType = "banner",
                DataSourceEndpoint = "/api/banners",
                DataSourceParams = JsonSerializer.Serialize(new { module = "HOTEL" }),
                MinItems = 2,
                ViewAllHref = "/hotels",
                IsActive = true
            },
            new()
            {
                Id = "sec-hotel-expand-city",
                Module = "HOTEL",
                Type = "row",
                Title = "Perfect Stays in {value}",
                Subtitle = "Handpicked 4-Star & 5-Star accommodations and resorts",
                Order = 2,
                CardType = "hotel",
                DataSourceEndpoint = "/api/hotels",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                ExpandBy = "city",
                ExpandTop = 1,
                ExpandTitleTemplate = "Perfect Stays in {value}",
                MinItems = 3,
                ViewAllHref = "/hotels",
                IsActive = true
            },
            new()
            {
                Id = "sec-hotel-dest-tiles",
                Module = "HOTEL",
                Type = "tiles",
                Title = "Find Top Stays in Cities",
                Subtitle = "Discover premier hotel destinations across India and international hubs",
                Order = 3,
                CardType = "destinationTile",
                DataSourceEndpoint = "/api/destinations",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/hotels",
                IsActive = true
            },
            new()
            {
                Id = "sec-hotel-intl-dom",
                Module = "HOTEL",
                Type = "banner-tiles",
                Title = "Domestic & International Getaways",
                Subtitle = "Choose from authentic Indian retreats or iconic global destinations",
                Order = 4,
                CardType = "banner",
                DataSourceEndpoint = "/api/banners",
                DataSourceParams = JsonSerializer.Serialize(new { module = "HOTEL_TILES" }),
                MinItems = 2,
                ViewAllHref = "/hotels",
                IsActive = true
            },
            new()
            {
                Id = "sec-hotel-hill-station",
                Module = "HOTEL",
                Type = "grid",
                Title = "India's Best Hill Station Hotels",
                Subtitle = "Escape to tranquil mountain heights in Manali, Shimla, Munnar & Ooty",
                Order = 5,
                CardType = "hotel",
                DataSourceEndpoint = "/api/hotels",
                DataSourceParams = JsonSerializer.Serialize(new { category = "Hill Station", brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/hotels?category=Hill+Station",
                IsActive = false
            },
            new()
            {
                Id = "sec-hotel-spiritual",
                Module = "HOTEL",
                Type = "grid",
                Title = "Sacred Pilgrimage Destinations",
                Subtitle = "Blessed stays near holy shrines in Dwarka, Somnath, Varanasi & Haridwar",
                Order = 6,
                CardType = "hotel",
                DataSourceEndpoint = "/api/hotels",
                DataSourceParams = JsonSerializer.Serialize(new { category = "Spiritual", brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/hotels?category=Spiritual",
                IsActive = false
            },
            new()
            {
                Id = "sec-hotel-all",
                Module = "HOTEL",
                Type = "grid",
                Title = "Explore All Hotels & Resorts",
                Subtitle = "Complete catalog of verified luxury and boutique accommodations",
                Order = 7,
                CardType = "hotel",
                DataSourceEndpoint = "/api/hotels",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/hotels",
                IsActive = false // REMOVED: Target spec explicitly requires 'Remove the Explore All grid'
            },
            new()
            {
                Id = "sec-hotel-inactive-draft",
                Module = "HOTEL",
                Type = "grid",
                Title = "Seasonal Monsoon Getaways (Draft)",
                Subtitle = "Exclusive monsoon hotel deals",
                Order = 99,
                CardType = "hotel",
                DataSourceEndpoint = "/api/hotels",
                DataSourceParams = JsonSerializer.Serialize(new { category = "Monsoon", brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/hotels",
                IsActive = false // INACTIVE: Must be omitted by GET /api/module-home/HOTEL
            },

            // ==========================================
            // TOUR
            // ==========================================
            new()
            {
                Id = "sec-tour-expand-city",
                Module = "TOUR",
                Type = "row",
                Title = "Top Things to Do in {value}",
                Subtitle = "Iconic sightseeing, desert safaris, and ticket passes in {value}",
                Order = 1,
                CardType = "tour",
                DataSourceEndpoint = "/api/tours",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                ExpandBy = "city",
                ExpandTop = 3,
                ExpandTitleTemplate = "Top Things to Do in {value}",
                MinItems = 3,
                ViewAllHref = "/tours",
                IsActive = true
            },
            new()
            {
                Id = "sec-tour-top-worldwide",
                Module = "TOUR",
                Type = "row",
                Title = "Top Things To Do Worldwide",
                Subtitle = "Curated iconic experiences, theme parks & skip-the-line passes",
                Order = 2,
                CardType = "tour",
                DataSourceEndpoint = "/api/tours",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all", sortBy = "rating" }),
                MinItems = 3,
                ViewAllHref = "/tours",
                IsActive = true
            },
            new()
            {
                Id = "sec-tour-waterparks",
                Module = "TOUR",
                Type = "grid",
                Title = "Thrilling Theme Parks & Waterparks",
                Subtitle = "World-class rollercoasters, wave pools, and interactive family entertainment",
                Order = 3,
                CardType = "tour",
                DataSourceEndpoint = "/api/tours",
                DataSourceParams = JsonSerializer.Serialize(new { category = "Waterparks", brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/tours?category=Waterparks",
                IsActive = true
            },
            new()
            {
                Id = "sec-tour-all",
                Module = "TOUR",
                Type = "grid",
                Title = "Explore All Activities & Attractions",
                Subtitle = "Full portfolio of verified sightseeing tickets, day tours, and guided excursions",
                Order = 4,
                CardType = "tour",
                DataSourceEndpoint = "/api/tours",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/tours",
                IsActive = true
            },
            new()
            {
                Id = "sec-tour-inactive-draft",
                Module = "TOUR",
                Type = "grid",
                Title = "Winter Skiing Adventures (Draft)",
                Subtitle = "Cold weather excursions",
                Order = 99,
                CardType = "tour",
                DataSourceEndpoint = "/api/tours",
                DataSourceParams = JsonSerializer.Serialize(new { category = "Skiing", brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/tours",
                IsActive = false // INACTIVE: Must be omitted
            },

            // ==========================================
            // PACKAGE
            // ==========================================
            new()
            {
                Id = "sec-pkg-destinations",
                Module = "PACKAGE",
                Type = "tiles",
                Title = "Top Trending Holiday Destinations",
                Subtitle = "Explore iconic international getaways and Indian circuits curated for every traveler",
                Order = 1,
                CardType = "package",
                DataSourceEndpoint = "/api/destinations",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/packages",
                IsActive = true
            },
            new()
            {
                Id = "sec-pkg-nature",
                Module = "PACKAGE",
                Type = "grid",
                Title = "Scenic Nature & Mountain Escapes",
                Subtitle = "Breathtaking mountain valleys, backwaters, and pristine hill retreats",
                Order = 2,
                CardType = "package",
                DataSourceEndpoint = "/api/packages",
                DataSourceParams = JsonSerializer.Serialize(new { destination = "Nature", brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/packages?destination=Nature",
                IsActive = true
            },
            new()
            {
                Id = "sec-pkg-all",
                Module = "PACKAGE",
                Type = "grid",
                Title = "Explore Packages",
                Subtitle = "Complete catalog of curated all-inclusive holiday itineraries with verified hotels and chauffeur transfers",
                Order = 3,
                CardType = "package",
                DataSourceEndpoint = "/api/packages",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/packages",
                IsActive = true
            },

            // ==========================================
            // FLIGHT
            // ==========================================
            new()
            {
                Id = "sec-flight-popular",
                Module = "FLIGHT",
                Type = "grid",
                Title = "Popular Flight Routes",
                Subtitle = "High-frequency commercial passenger routes with confirmed instant ticketing",
                Order = 1,
                CardType = "flight",
                DataSourceEndpoint = "/api/flights",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/flights",
                IsActive = true
            },
            new()
            {
                Id = "sec-flight-international",
                Module = "FLIGHT",
                Type = "grid",
                Title = "Direct Flights to Dubai & Global Hubs",
                Subtitle = "Non-stop commercial flights connecting Ahmedabad, Mumbai, and Delhi to Dubai International",
                Order = 2,
                CardType = "flight",
                DataSourceEndpoint = "/api/flights",
                DataSourceParams = JsonSerializer.Serialize(new { destination = "Dubai", brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/flights?destination=Dubai",
                IsActive = true
            },

            // ==========================================
            // TRANSFER
            // ==========================================
            new()
            {
                Id = "sec-transfer-vehicles",
                Module = "TRANSFER",
                Type = "grid",
                Title = "Our Vehicles",
                Subtitle = "Chauffeur-driven sedans, SUVs, MPVs, vans & luxury cars",
                Order = 1,
                CardType = "vehicle",
                DataSourceEndpoint = "/api/transfers/vehicles",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/transfers",
                IsActive = true
            },
            new()
            {
                Id = "sec-transfer-routes",
                Module = "TRANSFER",
                Type = "grid",
                Title = "Reliable Airport Transfers / Popular Routes",
                Subtitle = "Fixed-fare airport pickups and hotel drop-off routes with 60 minutes complimentary wait time",
                Order = 2,
                CardType = "route",
                DataSourceEndpoint = "/api/transfers",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/transfers",
                IsActive = true
            },

            // ==========================================
            // VISA
            // ==========================================
            new()
            {
                Id = "sec-visa-popular",
                Module = "VISA",
                Type = "grid",
                Title = "Your Journey Starts with a Visa",
                Subtitle = "Fast-track tourist & business eVisa services with 99.4% approval rate",
                Order = 1,
                CardType = "visa",
                DataSourceEndpoint = "/api/visas",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/visas",
                IsActive = true
            },

            // ==========================================
            // RESTAURANT
            // ==========================================
            new()
            {
                Id = "sec-rest-jain",
                Module = "RESTAURANT",
                Type = "grid",
                Title = "Certified Jain & Pure Veg Dining",
                Subtitle = "Dedicated vegetarian dining with zero-onion, zero-garlic, root-free Jain menus",
                Order = 1,
                CardType = "restaurant",
                DataSourceEndpoint = "/api/restaurants",
                DataSourceParams = JsonSerializer.Serialize(new { cuisine = "Jain", brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/restaurants?cuisine=Jain",
                IsActive = true
            },
            new()
            {
                Id = "sec-rest-all",
                Module = "RESTAURANT",
                Type = "grid",
                Title = "Explore Amazing Restaurants",
                Subtitle = "Handpicked dining destinations with authentic Indian vegetarian food",
                Order = 2,
                CardType = "restaurant",
                DataSourceEndpoint = "/api/restaurants",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/restaurants",
                IsActive = true
            },

            // ==========================================
            // BUILDPACKAGE
            // ==========================================
            new()
            {
                Id = "sec-build-destinations",
                Module = "BUILDPACKAGE",
                Type = "tiles",
                Title = "Choose Your Dream Destination",
                Subtitle = "Select a destination to start building your customized day-by-day itinerary",
                Order = 1,
                CardType = "package",
                DataSourceEndpoint = "/api/destinations",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/build-package",
                IsActive = true
            },
            new()
            {
                Id = "sec-build-packages",
                Module = "BUILDPACKAGE",
                Type = "grid",
                Title = "Popular Base Itineraries",
                Subtitle = "Start with a tried-and-tested customizable base circuit and tailor it to your preferences",
                Order = 2,
                CardType = "package",
                DataSourceEndpoint = "/api/packages",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/packages",
                IsActive = true
            },

            // ==========================================
            // CRUISE
            // ==========================================
            new()
            {
                Id = "sec-cruise-popular",
                Module = "CRUISE",
                Type = "grid",
                Title = "Popular Ocean & Coastal Cruises",
                Subtitle = "Handcrafted sailings with verified pure veg/Jain meal options and shore excursions",
                Order = 1,
                CardType = "cruise",
                DataSourceEndpoint = "/api/cruises",
                DataSourceParams = JsonSerializer.Serialize(new { brand = "all" }),
                MinItems = 3,
                ViewAllHref = "/cruises",
                IsActive = true
            }
        };

        foreach (var sec in sections)
        {
            var dbSec = db.ModuleHomeSections.Find(sec.Id);
            if (dbSec == null)
            {
                db.ModuleHomeSections.Add(sec);
            }
            else
            {
                dbSec.Module = sec.Module;
                dbSec.Type = sec.Type;
                dbSec.Title = sec.Title;
                dbSec.Subtitle = sec.Subtitle;
                dbSec.Order = sec.Order;
                dbSec.Theme = sec.Theme;
                dbSec.CardType = sec.CardType;
                dbSec.DataSourceEndpoint = sec.DataSourceEndpoint;
                dbSec.DataSourceParams = sec.DataSourceParams;
                dbSec.ExpandBy = sec.ExpandBy;
                dbSec.ExpandTop = sec.ExpandTop;
                dbSec.ExpandTitleTemplate = sec.ExpandTitleTemplate;
                dbSec.MinItems = sec.MinItems;
                dbSec.ViewAllHref = sec.ViewAllHref;
                dbSec.IsActive = sec.IsActive;
            }
        }
    }

    private static void SeedSearchFields(AppDbContext db)
    {
        // Re-seed all search fields with complete rules JSON and zero hardcoded lists
        var allOld = db.ModuleSearchFields.ToList();
        if (allOld.Count > 0)
        {
            db.ModuleSearchFields.RemoveRange(allOld);
            db.SaveChanges();
        }

        var fields = new List<ModuleSearchField>
        {
            // HOTEL
            new()
            {
                Id = "fld-hotel-dest",
                Module = "HOTEL",
                Key = "destination",
                Type = "autocomplete",
                Label = "City or Destination",
                Placeholder = "Where are you going?",
                Required = true,
                DataSource = "/api/locations/suggest?module=HOTEL",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "city", "area", "landmark", "hotel" }, minChars = 2, debounceMs = 250 }),
                Order = 1
            },
            new()
            {
                Id = "fld-hotel-dates",
                Module = "HOTEL",
                Key = "dates",
                Type = "dateRange",
                Label = "Check-in – Check-out",
                Required = true,
                RulesJson = JsonSerializer.Serialize(new { maxStayNights = 30, minStayNights = 1 }),
                DefaultRule = "now+7d",
                Order = 2
            },
            new()
            {
                Id = "fld-hotel-occupancy",
                Module = "HOTEL",
                Key = "occupancy",
                Type = "occupancy",
                Label = "Guests & Rooms",
                Required = true,
                RulesJson = JsonSerializer.Serialize(new { maxRooms = 5, maxAdultsPerRoom = 4, maxChildrenPerRoom = 3, childMaxAge = 17 }),
                Order = 3
            },
            new()
            {
                Id = "fld-hotel-nationality",
                Module = "HOTEL",
                Key = "nationality",
                Type = "nationality",
                Label = "Guest Nationality",
                Required = true,
                DataSource = "/api/countries",
                RulesJson = JsonSerializer.Serialize(new { defaultNationality = "IN" }),
                DefaultRule = "IN",
                Order = 4
            },
            new()
            {
                Id = "fld-hotel-stars",
                Module = "HOTEL",
                Key = "stars",
                Type = "chips",
                Label = "Star Rating",
                Required = false,
                DataSource = "/api/hotels/facets",
                RulesJson = JsonSerializer.Serialize(new { facetKey = "starRatings" }),
                Order = 5
            },
            new()
            {
                Id = "fld-hotel-types",
                Module = "HOTEL",
                Key = "types",
                Type = "chips",
                Label = "Property Type",
                Required = false,
                DataSource = "/api/hotels/facets",
                RulesJson = JsonSerializer.Serialize(new { facetKey = "propertyCategories" }),
                Order = 6
            },

            // PACKAGE
            new()
            {
                Id = "fld-pkg-dest",
                Module = "PACKAGE",
                Key = "destination",
                Type = "autocomplete",
                Label = "Where to?",
                Placeholder = "Search destinations...",
                Required = true,
                DataSource = "/api/locations/suggest?module=PACKAGE",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "city", "country" }, minChars = 2, debounceMs = 250 }),
                Order = 1
            },
            new()
            {
                Id = "fld-pkg-startdate",
                Module = "PACKAGE",
                Key = "startDate",
                Type = "date",
                Label = "Departure Date",
                Required = true,
                DefaultRule = "now+7d",
                RulesJson = JsonSerializer.Serialize(new { minStayNights = 1 }),
                Order = 2
            },
            new()
            {
                Id = "fld-pkg-nights",
                Module = "PACKAGE",
                Key = "nights",
                Type = "select",
                Label = "Duration (Nights)",
                Required = true,
                DataSource = "/api/packages/facets",
                RulesJson = JsonSerializer.Serialize(new { facetKey = "nightsOptions", nightsOptions = new[] { 3, 4, 5, 7, 10, 14 } }),
                DefaultRule = "5",
                Order = 3
            },
            new()
            {
                Id = "fld-pkg-occupancy",
                Module = "PACKAGE",
                Key = "occupancy",
                Type = "occupancy",
                Label = "Rooms & Guests",
                Required = true,
                RulesJson = JsonSerializer.Serialize(new { maxRooms = 4, maxAdultsPerRoom = 4, maxChildrenPerRoom = 3, childMaxAge = 17 }),
                Order = 4
            },
            new()
            {
                Id = "fld-pkg-nationality",
                Module = "PACKAGE",
                Key = "nationality",
                Type = "nationality",
                Label = "Guest Nationality",
                Required = true,
                DataSource = "/api/countries",
                RulesJson = JsonSerializer.Serialize(new { defaultNationality = "IN" }),
                DefaultRule = "IN",
                Order = 5
            },

            // TOUR
            new()
            {
                Id = "fld-tour-dest",
                Module = "TOUR",
                Key = "destination",
                Type = "autocomplete",
                Label = "Destination or Experience",
                Placeholder = "Search cities, attractions, or day tours...",
                Required = true,
                DataSource = "/api/locations/suggest?module=TOUR",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "city", "attraction" }, minChars = 2, debounceMs = 250 }),
                Order = 1
            },
            new()
            {
                Id = "fld-tour-date",
                Module = "TOUR",
                Key = "date",
                Type = "date",
                Label = "Tour Date",
                Required = false,
                DefaultRule = "now+3d",
                RulesJson = JsonSerializer.Serialize(new { maxAdvanceDays = 365 }),
                Order = 2
            },

            // FLIGHT
            new()
            {
                Id = "fld-flt-origin",
                Module = "FLIGHT",
                Key = "origin",
                Type = "autocomplete",
                Label = "Flying From",
                Placeholder = "Origin airport or city...",
                Required = true,
                DataSource = "/api/locations/suggest?module=FLIGHT",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "airport", "city" }, minChars = 2, debounceMs = 250 }),
                SwapWith = "destination",
                Order = 1
            },
            new()
            {
                Id = "fld-flt-dest",
                Module = "FLIGHT",
                Key = "destination",
                Type = "autocomplete",
                Label = "Flying To",
                Placeholder = "Destination airport or city...",
                Required = true,
                DataSource = "/api/locations/suggest?module=FLIGHT",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "airport", "city" }, minChars = 2, debounceMs = 250 }),
                SwapWith = "origin",
                Order = 2
            },
            new()
            {
                Id = "fld-flt-dates",
                Module = "FLIGHT",
                Key = "dates",
                Type = "dateRange",
                Label = "Departure – Return",
                Required = true,
                RulesJson = JsonSerializer.Serialize(new { maxStayNights = 180 }),
                DefaultRule = "now+3d",
                Order = 3
            },
            new()
            {
                Id = "fld-flt-passengers",
                Module = "FLIGHT",
                Key = "passengers",
                Type = "passengers",
                Label = "Travelers & Cabin",
                Required = true,
                RulesJson = JsonSerializer.Serialize(new { maxPassengers = 9, cabinClasses = new[] { "Economy", "Premium Economy", "Business", "First" } }),
                Order = 4
            },
            new()
            {
                Id = "fld-flt-airlines",
                Module = "FLIGHT",
                Key = "airlines",
                Type = "chips",
                Label = "Preferred Airlines",
                Required = false,
                DataSource = "/api/flights/facets",
                RulesJson = JsonSerializer.Serialize(new { facetKey = "airlines" }),
                Order = 5
            },

            // TRANSFER
            new()
            {
                Id = "fld-trf-pickup",
                Module = "TRANSFER",
                Key = "pickup",
                Type = "autocomplete",
                Label = "Pickup Location",
                Placeholder = "Airport, hotel, or address...",
                Required = true,
                DataSource = "/api/locations/suggest?module=TRANSFER",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "airport", "hotel", "address" }, minChars = 2, debounceMs = 250 }),
                SwapWith = "dropoff",
                Order = 1
            },
            new()
            {
                Id = "fld-trf-dropoff",
                Module = "TRANSFER",
                Key = "dropoff",
                Type = "autocomplete",
                Label = "Drop-off Location",
                Placeholder = "Hotel, resort, or district...",
                Required = true,
                DataSource = "/api/locations/suggest?module=TRANSFER",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "airport", "hotel", "address" }, minChars = 2, debounceMs = 250 }),
                SwapWith = "pickup",
                Order = 2
            },
            new()
            {
                Id = "fld-trf-date",
                Module = "TRANSFER",
                Key = "date",
                Type = "date",
                Label = "Transfer Date",
                Required = true,
                DefaultRule = "now+2d",
                RulesJson = JsonSerializer.Serialize(new { maxAdvanceDays = 365 }),
                Order = 3
            },
            new()
            {
                Id = "fld-trf-time",
                Module = "TRANSFER",
                Key = "time",
                Type = "time",
                Label = "Pickup Time",
                Required = true,
                RulesJson = JsonSerializer.Serialize(new { openFrom = "00:00", openTo = "23:30", leadMinutes = 120 }),
                DefaultRule = "12:00",
                Order = 4
            },

            // VISA
            new()
            {
                Id = "fld-visa-dest",
                Module = "VISA",
                Key = "destination",
                Type = "autocomplete",
                Label = "Destination Country",
                Placeholder = "Where do you want to travel?",
                Required = true,
                DataSource = "/api/locations/suggest?module=VISA",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "country" }, minChars = 2, debounceMs = 250 }),
                Order = 1
            },
            new()
            {
                Id = "fld-visa-nationality",
                Module = "VISA",
                Key = "nationality",
                Type = "nationality",
                Label = "Citizen Of (Passport)",
                Required = true,
                DataSource = "/api/countries",
                RulesJson = JsonSerializer.Serialize(new { defaultNationality = "IN" }),
                DefaultRule = "IN",
                Order = 2
            },
            new()
            {
                Id = "fld-visa-living",
                Module = "VISA",
                Key = "livingCountry",
                Type = "nationality",
                Label = "Currently Living In",
                Required = true,
                DataSource = "/api/countries",
                RulesJson = JsonSerializer.Serialize(new { defaultNationality = "IN" }),
                DefaultRule = "IN",
                Order = 3
            },

            // RESTAURANT
            new()
            {
                Id = "fld-rest-city",
                Module = "RESTAURANT",
                Key = "city",
                Type = "autocomplete",
                Label = "City or Area",
                Placeholder = "Search city (e.g. Dubai, Ahmedabad)...",
                Required = true,
                DataSource = "/api/locations/suggest?module=RESTAURANT",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "city", "area" }, minChars = 2, debounceMs = 250 }),
                Order = 1
            },
            new()
            {
                Id = "fld-rest-date",
                Module = "RESTAURANT",
                Key = "date",
                Type = "date",
                Label = "Reservation Date",
                Required = true,
                DefaultRule = "today",
                RulesJson = JsonSerializer.Serialize(new { maxAdvanceDays = 90 }),
                Order = 2
            },
            new()
            {
                Id = "fld-rest-time",
                Module = "RESTAURANT",
                Key = "time",
                Type = "time",
                Label = "Dining Time",
                Required = true,
                RulesJson = JsonSerializer.Serialize(new { openFrom = "11:00", openTo = "23:00", leadMinutes = 60 }),
                DefaultRule = "19:30",
                Order = 3
            },
            new()
            {
                Id = "fld-rest-guests",
                Module = "RESTAURANT",
                Key = "guests",
                Type = "select",
                Label = "Guests",
                Required = true,
                RulesJson = JsonSerializer.Serialize(new { minGuests = 1, maxGuests = 20 }),
                DefaultRule = "2",
                Order = 4
            },

            // CRUISE
            new()
            {
                Id = "fld-cruise-dest",
                Module = "CRUISE",
                Key = "destination",
                Type = "autocomplete",
                Label = "Port or Sailing Destination",
                Placeholder = "Select sailing port or region...",
                Required = true,
                DataSource = "/api/locations/suggest?module=CRUISE",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "port", "city", "region" }, minChars = 2, debounceMs = 250 }),
                Order = 1
            },
            new()
            {
                Id = "fld-cruise-month",
                Module = "CRUISE",
                Key = "sailingMonth",
                Type = "select",
                Label = "Sailing Month",
                Required = false,
                DataSource = "/api/cruises/facets",
                RulesJson = JsonSerializer.Serialize(new { facetKey = "sailingMonths", monthsAhead = 12 }),
                Order = 2
            },
            new()
            {
                Id = "fld-cruise-duration",
                Module = "CRUISE",
                Key = "duration",
                Type = "select",
                Label = "Duration",
                Required = false,
                DataSource = "/api/cruises/facets",
                RulesJson = JsonSerializer.Serialize(new { facetKey = "durationOptions", durationOptions = new[] { "2-3 Nights", "4-6 Nights", "7+ Nights" } }),
                Order = 3
            },

            // BUILDPACKAGE
            new()
            {
                Id = "fld-build-dest",
                Module = "BUILDPACKAGE",
                Key = "destination",
                Type = "autocomplete",
                Label = "Starting Destination",
                Placeholder = "Select destination...",
                Required = true,
                DataSource = "/api/locations/suggest?module=PACKAGE",
                RulesJson = JsonSerializer.Serialize(new { destinationTypes = new[] { "city", "country" }, minChars = 2, debounceMs = 250 }),
                Order = 1
            },
            new()
            {
                Id = "fld-build-tier",
                Module = "BUILDPACKAGE",
                Key = "budgetTier",
                Type = "select",
                Label = "Budget Tier",
                Required = false,
                DataSource = "/api/packages/facets",
                RulesJson = JsonSerializer.Serialize(new { facetKey = "budgetTiers", budgetTiers = new[] { "Budget", "Standard", "Premium", "Luxury" } }),
                DefaultRule = "Standard",
                Order = 2
            }
        };

        db.ModuleSearchFields.AddRange(fields);
    }

    private static void SeedFeatureCards(AppDbContext db)
    {
        var existing = new HashSet<string>(db.ModuleFeatureCards.AsNoTracking().Select(c => c.Id), StringComparer.OrdinalIgnoreCase);

        var cards = new List<ModuleFeatureCard>
        {
            // HOTEL
            new() { Id = "feat-hotel-1", Module = "HOTEL", Icon = "🛡️", Title = "Verified Accommodations", Text = "Hand-inspected properties meeting strict comfort and hygiene standards", ColorToken = "blue", Order = 1 },
            new() { Id = "feat-hotel-2", Module = "HOTEL", Icon = "🏷️", Title = "Best Rate Guarantee", Text = "Direct negotiated contracts with zero hidden credit card booking fees", ColorToken = "emerald", Order = 2 },
            new() { Id = "feat-hotel-3", Module = "HOTEL", Icon = "🥗", Title = "Pure Veg & Jain Care", Text = "Dedicated Jain breakfast and vegetarian assistance at top partner hotels", ColorToken = "amber", Order = 3 },

            // TOUR
            new() { Id = "feat-tour-1", Module = "TOUR", Icon = "⚡", Title = "Instant Confirmation", Text = "Official digital e-tickets delivered straight to your email & WhatsApp", ColorToken = "blue", Order = 1 },
            new() { Id = "feat-tour-2", Module = "TOUR", Icon = "🏷️", Title = "Best Price Guarantee", Text = "Direct operator rates with free cancellation on select activities", ColorToken = "emerald", Order = 2 },
            new() { Id = "feat-tour-3", Module = "TOUR", Icon = "⭐", Title = "Handpicked Experiences", Text = "Licensed local guides, AC transfers, and skip-the-line attraction entry", ColorToken = "amber", Order = 3 },

            // PACKAGE
            new() { Id = "feat-pkg-1", Module = "PACKAGE", Icon = "✨", Title = "Customized Itineraries", Text = "Personalize every hotel, transfer, and day tour to match your family's pace", ColorToken = "blue", Order = 1 },
            new() { Id = "feat-pkg-2", Module = "PACKAGE", Icon = "🏷️", Title = "All-Inclusive Pricing", Text = "Clear upfront fares covering hotels, transfers, sightseeing, and meal passes", ColorToken = "emerald", Order = 2 },
            new() { Id = "feat-pkg-3", Module = "PACKAGE", Icon = "🥗", Title = "100% Pure Veg & Jain Meals", Text = "Guaranteed Jain Maharaj dining and vegetarian food arrangements across all tours", ColorToken = "amber", Order = 3 },

            // FLIGHT
            new() { Id = "feat-flt-1", Module = "FLIGHT", Icon = "⚡", Title = "Instant Digital Ticketing", Text = "Official PNR & airline e-ticket issued directly to email and WhatsApp within minutes", ColorToken = "blue", Order = 1 },
            new() { Id = "feat-flt-2", Module = "FLIGHT", Icon = "🏷️", Title = "Transparent Airfares", Text = "All-inclusive flight pricing with zero surprise convenience fees at final checkout", ColorToken = "emerald", Order = 2 },
            new() { Id = "feat-flt-3", Module = "FLIGHT", Icon = "💬", Title = "24/7 Flight Support Desk", Text = "Dedicated passenger support for schedule changes, seat selection, and web check-in", ColorToken = "amber", Order = 3 },

            // TRANSFER
            new() { Id = "feat-trf-1", Module = "TRANSFER", Icon = "🛡️", Title = "Reliable Chauffeurs", Text = "Licensed drivers, flight arrival tracking, and 60 minutes free airport wait time", ColorToken = "blue", Order = 1 },
            new() { Id = "feat-trf-2", Module = "TRANSFER", Icon = "🏷️", Title = "Fixed Transparent Fares", Text = "All-inclusive pricing covering fuel, tolls, parking, and driver allowances", ColorToken = "emerald", Order = 2 },
            new() { Id = "feat-trf-3", Module = "TRANSFER", Icon = "💬", Title = "24/7 Dispatch Support", Text = "Round-the-clock WhatsApp coordination and live chauffeur tracking assistance", ColorToken = "amber", Order = 3 },

            // VISA
            new() { Id = "feat-visa-1", Module = "VISA", Icon = "⚡", Title = "Fast-Track Processing", Text = "Direct consular desk document screening with 24-48 hour turnaround options", ColorToken = "blue", Order = 1 },
            new() { Id = "feat-visa-2", Module = "VISA", Icon = "🛡️", Title = "99.4% Approval Rate", Text = "Pre-screened verification ensuring complete zero-rejection application compliance", ColorToken = "emerald", Order = 2 },
            new() { Id = "feat-visa-3", Module = "VISA", Icon = "📄", Title = "Minimal Documents", Text = "Simple digital upload of passport scan and photo with zero complex paperwork", ColorToken = "amber", Order = 3 },

            // RESTAURANT
            new() { Id = "feat-rest-1", Module = "RESTAURANT", Icon = "🥗", Title = "100% Pure Veg & Jain", Text = "Strict zero onion, zero garlic, root vegetable free Jain dining options", ColorToken = "emerald", Order = 1 },
            new() { Id = "feat-rest-2", Module = "RESTAURANT", Icon = "✨", Title = "Verified Kitchens", Text = "Inspected and certified pure vegetarian kitchens with authentic Gujarati taste", ColorToken = "amber", Order = 2 },
            new() { Id = "feat-rest-3", Module = "RESTAURANT", Icon = "🍽️", Title = "Authentic Gujarati Thali", Text = "Unlimited authentic Gujarati and Kathiyawadi thalis served fresh daily", ColorToken = "blue", Order = 3 },

            // BUILDPACKAGE
            new() { Id = "feat-build-1", Module = "BUILDPACKAGE", Icon = "✨", Title = "Custom Day-by-Day", Text = "Complete freedom to choose each hotel, sightseeing tour, and transfer vehicle", ColorToken = "blue", Order = 1 },
            new() { Id = "feat-build-2", Module = "BUILDPACKAGE", Icon = "💰", Title = "Bundle & Save 20%", Text = "Automatic package bundle discounts applied across all selected components", ColorToken = "emerald", Order = 2 },
            new() { Id = "feat-build-3", Module = "BUILDPACKAGE", Icon = "💬", Title = "Expert Consultation", Text = "Free review and itinerary optimization by dedicated travel specialists", ColorToken = "amber", Order = 3 },

            // CRUISE
            new() { Id = "feat-cruise-1", Module = "CRUISE", Icon = "🚢", Title = "Luxury Staterooms", Text = "Oceanview staterooms and private balcony suites with full-board luxury amenities", ColorToken = "blue", Order = 1 },
            new() { Id = "feat-cruise-2", Module = "CRUISE", Icon = "🥗", Title = "Veg & Jain Dining", Text = "Dedicated pure vegetarian and Jain culinary galleys onboard every sailing", ColorToken = "emerald", Order = 2 },
            new() { Id = "feat-cruise-3", Module = "CRUISE", Icon = "⚓", Title = "Exotic Ports of Call", Text = "Curated shore excursions and port adventures guided by destination experts", ColorToken = "amber", Order = 3 }
        };

        foreach (var c in cards)
        {
            if (!existing.Contains(c.Id))
            {
                db.ModuleFeatureCards.Add(c);
            }
        }
    }

    private static void SeedLinkGroups(AppDbContext db)
    {
        var existing = new HashSet<string>(db.ModuleLinkGroups.AsNoTracking().Select(g => g.Id), StringComparer.OrdinalIgnoreCase);

        var groups = new List<ModuleLinkGroup>
        {
            // HOTEL
            new()
            {
                Id = "grp-hotel-cities",
                Module = "HOTEL",
                GroupTitle = "Popular Hotel Destinations",
                Order = 1,
                Links = new()
                {
                    new() { Id = "lnk-h1", Module = "HOTEL", Label = "Hotels in Dubai", Href = "/hotels?city=Dubai", Order = 1 },
                    new() { Id = "lnk-h2", Module = "HOTEL", Label = "Resorts in Goa", Href = "/hotels?city=Goa", Order = 2 },
                    new() { Id = "lnk-h3", Module = "HOTEL", Label = "Hotels in Mumbai", Href = "/hotels?city=Mumbai", Order = 3 },
                    new() { Id = "lnk-h4", Module = "HOTEL", Label = "Heritage Hotels in Jaipur", Href = "/hotels?city=Jaipur", Order = 4 }
                }
            },
            // TOUR
            new()
            {
                Id = "grp-tour-cities",
                Module = "TOUR",
                GroupTitle = "Top Sightseeing Destinations",
                Order = 1,
                Links = new()
                {
                    new() { Id = "lnk-t1", Module = "TOUR", Label = "Things to do in Dubai", Href = "/tours?city=Dubai", Order = 1 },
                    new() { Id = "lnk-t2", Module = "TOUR", Label = "Singapore Attractions", Href = "/tours?city=Singapore", Order = 2 },
                    new() { Id = "lnk-t3", Module = "TOUR", Label = "Bangkok Sightseeing Tours", Href = "/tours?city=Bangkok", Order = 3 }
                }
            },
            // FLIGHT
            new()
            {
                Id = "grp-flight-routes",
                Module = "FLIGHT",
                GroupTitle = "Popular Flight Routes",
                Order = 1,
                Links = new()
                {
                    new() { Id = "lnk-f1", Module = "FLIGHT", Label = "Ahmedabad to Dubai Flights", Href = "/flights?origin=Ahmedabad&destination=Dubai", Order = 1 },
                    new() { Id = "lnk-f2", Module = "FLIGHT", Label = "Mumbai to Dubai Flights", Href = "/flights?origin=Mumbai&destination=Dubai", Order = 2 },
                    new() { Id = "lnk-f3", Module = "FLIGHT", Label = "Delhi to Dubai Flights", Href = "/flights?origin=Delhi&destination=Dubai", Order = 3 }
                }
            },
            // TRANSFER
            new()
            {
                Id = "grp-trf-routes",
                Module = "TRANSFER",
                GroupTitle = "Top Transfer Routes",
                Order = 1,
                Links = new()
                {
                    new() { Id = "lnk-tr1", Module = "TRANSFER", Label = "Dubai Airport (DXB) to Downtown Dubai", Href = "/transfers?pickup=DXB&dropoff=Downtown", Order = 1 },
                    new() { Id = "lnk-tr2", Module = "TRANSFER", Label = "Dubai Airport (DXB) to Dubai Marina", Href = "/transfers?pickup=DXB&dropoff=Marina", Order = 2 },
                    new() { Id = "lnk-tr3", Module = "TRANSFER", Label = "Abu Dhabi Airport (AUH) to Dubai Hotels", Href = "/transfers?pickup=AUH&dropoff=Dubai", Order = 3 }
                }
            },
            // PACKAGE
            new()
            {
                Id = "grp-pkg-destinations",
                Module = "PACKAGE",
                GroupTitle = "Popular Holiday Packages",
                Order = 1,
                Links = new()
                {
                    new() { Id = "lnk-p1", Module = "PACKAGE", Label = "Dubai Grand Delight (5D/4N)", Href = "/packages?destination=Dubai", Order = 1 },
                    new() { Id = "lnk-p2", Module = "PACKAGE", Label = "Kashmir Paradise Valleys (6D/5N)", Href = "/packages?destination=Kashmir", Order = 2 },
                    new() { Id = "lnk-p3", Module = "PACKAGE", Label = "Kerala Backwaters Serenity (5D/4N)", Href = "/packages?destination=Kerala", Order = 3 },
                    new() { Id = "lnk-p4", Module = "PACKAGE", Label = "Bali Tropical Island Delight (5D/4N)", Href = "/packages?destination=Bali", Order = 4 }
                }
            },
            // VISA
            new()
            {
                Id = "grp-visa-popular",
                Module = "VISA",
                GroupTitle = "Popular Tourist Visas",
                Order = 1,
                Links = new()
                {
                    new() { Id = "lnk-v1", Module = "VISA", Label = "Dubai 30 Days Tourist Visa", Href = "/visas?country=UAE", Order = 1 },
                    new() { Id = "lnk-v2", Module = "VISA", Label = "Dubai 60 Days Multiple Entry Visa", Href = "/visas?country=UAE", Order = 2 },
                    new() { Id = "lnk-v3", Module = "VISA", Label = "Singapore 30 Days Tourist Visa", Href = "/visas?country=Singapore", Order = 3 },
                    new() { Id = "lnk-v4", Module = "VISA", Label = "Thailand Tourist E-Visa", Href = "/visas?country=Thailand", Order = 4 }
                }
            },
            // RESTAURANT
            new()
            {
                Id = "grp-rest-cities",
                Module = "RESTAURANT",
                GroupTitle = "Vegetarian Dining Hotspots",
                Order = 1,
                Links = new()
                {
                    new() { Id = "lnk-r1", Module = "RESTAURANT", Label = "Pure Veg Restaurants in Dubai", Href = "/restaurants?city=Dubai", Order = 1 },
                    new() { Id = "lnk-r2", Module = "RESTAURANT", Label = "Jain Dining in Phuket", Href = "/restaurants?city=Phuket", Order = 2 },
                    new() { Id = "lnk-r3", Module = "RESTAURANT", Label = "Indian Veg in Bali", Href = "/restaurants?city=Bali", Order = 3 }
                }
            },
            // BUILDPACKAGE
            new()
            {
                Id = "grp-build-ideas",
                Module = "BUILDPACKAGE",
                GroupTitle = "Custom Holiday Ideas",
                Order = 1,
                Links = new()
                {
                    new() { Id = "lnk-b1", Module = "BUILDPACKAGE", Label = "Custom Dubai 5D/4N Itinerary", Href = "/build-package?dest=Dubai", Order = 1 },
                    new() { Id = "lnk-b2", Module = "BUILDPACKAGE", Label = "Custom Bali Honeymoon Circuit", Href = "/build-package?dest=Bali", Order = 2 },
                    new() { Id = "lnk-b3", Module = "BUILDPACKAGE", Label = "Custom Kashmir Valley Road Trip", Href = "/build-package?dest=Kashmir", Order = 3 }
                }
            },
            // CRUISE
            new()
            {
                Id = "grp-cruise-sailings",
                Module = "CRUISE",
                GroupTitle = "Popular Sailings",
                Order = 1,
                Links = new()
                {
                    new() { Id = "lnk-c1", Module = "CRUISE", Label = "Dubai Marina Glass Dhow Cruise", Href = "/cruises", Order = 1 },
                    new() { Id = "lnk-c2", Module = "CRUISE", Label = "Kerala Luxury Houseboat Cruise", Href = "/cruises", Order = 2 },
                    new() { Id = "lnk-c3", Module = "CRUISE", Label = "Singapore Southeast Asia Cruise", Href = "/cruises", Order = 3 }
                }
            }
        };

        foreach (var g in groups)
        {
            if (!existing.Contains(g.Id))
            {
                db.ModuleLinkGroups.Add(g);
            }
        }
    }

    private static void SeedBanners(AppDbContext db)
    {
        var banners = new List<ModuleBanner>
        {
            // HOTEL Promo Banners (ModuleBanner carousel)
            new()
            {
                Id = "ban-hotel-bali",
                Module = "HOTEL",
                Title = "Luxury Bali Pool Villas: Up to 30% Off Exclusive Rates",
                Href = "/hotels?destination=Bali",
                ImageUrl = "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
                Order = 1
            },
            new()
            {
                Id = "ban-hotel-dubai",
                Module = "HOTEL",
                Title = "Dubai Marina & Palm Stays: Complimentary Breakfast & Sky Views",
                Href = "/hotels?destination=Dubai",
                ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                Order = 2
            },
            new()
            {
                Id = "ban-hotel-manali",
                Module = "HOTEL",
                Title = "Serene Himalayan Mountain Escapes & Boutique Cottages",
                Href = "/hotels?destination=Manali",
                ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
                Order = 3
            },

            // HOTEL International/Domestic Banner Tiles
            new()
            {
                Id = "ban-hotel-tile-domestic",
                Module = "HOTEL_TILES",
                Title = "Incredible Domestic Stays: Heritage Palaces & Hill Stations",
                Href = "/hotels?nationality=IN",
                ImageUrl = "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
                Order = 1
            },
            new()
            {
                Id = "ban-hotel-tile-intl",
                Module = "HOTEL_TILES",
                Title = "Iconic International Hubs: Dubai, Singapore & Bali Resorts",
                Href = "/hotels?destination=Dubai",
                ImageUrl = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
                Order = 2
            },

            new()
            {
                Id = "ban-pkg-builder",
                Module = "PACKAGE",
                Title = "Build Your Perfect Custom Holiday Escape",
                Href = "/build-package",
                ImageUrl = "/placeholders/package.svg",
                Order = 1
            },
            new()
            {
                Id = "ban-trf-fleet",
                Module = "TRANSFER",
                Title = "Executive Chauffeur Fleet for Events & Weddings",
                Href = "/transfers",
                ImageUrl = "/placeholders/transfer.svg",
                Order = 1
            }
        };

        foreach (var b in banners)
        {
            var dbBan = db.ModuleBanners.Find(b.Id);
            if (dbBan == null)
            {
                db.ModuleBanners.Add(b);
            }
            else
            {
                dbBan.Module = b.Module;
                dbBan.Title = b.Title;
                dbBan.Href = b.Href;
                dbBan.ImageUrl = b.ImageUrl;
                dbBan.Order = b.Order;
            }
        }
    }
}
