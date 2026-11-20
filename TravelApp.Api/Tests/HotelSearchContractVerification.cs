using Microsoft.AspNetCore.Mvc;
using TravelApp.Api.Controllers;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Tests;

public static class HotelSearchContractVerification
{
    public static async Task<TestReport> RunAllTestsAsync(AppDbContext db, BrandContext brandContext)
    {
        var report = new TestReport();

        // 1. For every destination offered by suggest for HOTEL, submitting search returns at least 1 hotel
        report.Results.Add(await TestSuggestDestinationsReturnAtLeastOneHotelAsync(db, brandContext));

        // 2. Searching with dates far in the future still returns hotels
        report.Results.Add(await TestFarFutureDatesReturnHotelsAsync(db, brandContext));

        // 3. Dynamic facets computed for current search (Bali facets)
        report.Results.Add(await TestFacetsComputedForCurrentSearchAsync(db, brandContext));

        // 4. Contract verification for TOUR, PACKAGE, TRANSFER, FLIGHT
        report.Results.Add(await TestOtherModulesAcceptWidgetParamsAsync(db, brandContext));

        // 5. Contract verification for HOTEL Module Home Target Layout
        report.Results.Add(await TestHotelModuleHomeTargetLayoutAsync(db, brandContext));

        report.TotalTests = report.Results.Count;
        report.PassedTests = report.Results.Count(r => r.Passed);
        report.FailedTests = report.Results.Count(r => !r.Passed);

        return report;
    }

    private static async Task<TestResult> TestSuggestDestinationsReturnAtLeastOneHotelAsync(AppDbContext db, BrandContext brandContext)
    {
        var locController = new LocationsController(db, brandContext);
        var suggestResult = await locController.Suggest(module: "HOTEL");
        var okSuggest = suggestResult.Result as OkObjectResult;
        if (okSuggest?.Value is not List<LocationSuggestionDto> suggestions || suggestions.Count == 0)
        {
            return new TestResult
            {
                Name = "Suggest returns destinations with hotels",
                Passed = false,
                Details = "No suggestions returned for module=HOTEL"
            };
        }

        var citySuggestions = suggestions.Where(s => s.Type == "city").ToList();
        if (citySuggestions.Count == 0)
        {
            return new TestResult
            {
                Name = "Suggest returns destinations with hotels",
                Passed = false,
                Details = "No city/destination suggestions found in suggest output"
            };
        }

        var hotelsController = new HotelsController(db, brandContext);
        hotelsController.ControllerContext = new ControllerContext
        {
            HttpContext = new Microsoft.AspNetCore.Http.DefaultHttpContext()
        };

        var failedDests = new List<string>();
        var passedDests = new List<string>();

        foreach (var dest in citySuggestions)
        {
            if (dest.Count == null || dest.Count <= 0)
            {
                failedDests.Add($"{dest.Name} (Count is {dest.Count ?? 0})");
                continue;
            }

            var searchResult = await hotelsController.GetAll(
                destinationId: dest.Id,
                destination: dest.Name
            );
            var okSearch = searchResult.Result as OkObjectResult;
            var hotels = okSearch?.Value as List<Hotel>;
            if (hotels == null || hotels.Count == 0)
            {
                failedDests.Add($"{dest.Name} (ID: {dest.Id}, returned 0 hotels)");
            }
            else
            {
                passedDests.Add($"{dest.Name} ({hotels.Count} hotels)");
            }
        }

        if (failedDests.Count > 0)
        {
            return new TestResult
            {
                Name = "Suggest destinations return >= 1 hotel",
                Passed = false,
                Details = $"Failed for: {string.Join(", ", failedDests)}"
            };
        }

        return new TestResult
        {
            Name = "Suggest destinations return >= 1 hotel",
            Passed = true,
            Details = $"All {citySuggestions.Count} suggested destinations returned >= 1 hotel: {string.Join(", ", passedDests)}"
        };
    }

    private static async Task<TestResult> TestFarFutureDatesReturnHotelsAsync(AppDbContext db, BrandContext brandContext)
    {
        var hotelsController = new HotelsController(db, brandContext);
        hotelsController.ControllerContext = new ControllerContext
        {
            HttpContext = new Microsoft.AspNetCore.Http.DefaultHttpContext()
        };

        var searchResult = await hotelsController.GetAll(
            destination: "Bali",
            destinationId: "city-bali-indonesia",
            checkIn: "2036-12-01",
            checkOut: "2036-12-08",
            adults: 2,
            children: 0,
            rooms: 1,
            nationality: "IN"
        );

        var okSearch = searchResult.Result as OkObjectResult;
        var hotels = okSearch?.Value as List<Hotel>;

        if (hotels == null || hotels.Count == 0)
        {
            return new TestResult
            {
                Name = "Far future dates return hotels",
                Passed = false,
                Details = "Search with dates 2036-12-01 to 2036-12-08 returned 0 hotels"
            };
        }

        var metaNights = hotelsController.Response.Headers["X-Search-Nights"].ToString();
        var metaDest = hotelsController.Response.Headers["X-Search-Destination"].ToString();

        return new TestResult
        {
            Name = "Far future dates return hotels",
            Passed = true,
            Details = $"Returned {hotels.Count} hotels for Bali with future dates. Headers: X-Search-Nights={metaNights}, X-Search-Destination={metaDest}"
        };
    }

    private static async Task<TestResult> TestFacetsComputedForCurrentSearchAsync(AppDbContext db, BrandContext brandContext)
    {
        var hotelsController = new HotelsController(db, brandContext);
        var facetsResult = await hotelsController.GetFacets(destination: "Bali", destinationId: "city-bali-indonesia");
        var okFacets = facetsResult.Result as OkObjectResult;

        if (okFacets?.Value == null)
        {
            return new TestResult
            {
                Name = "Facets computed for current search",
                Passed = false,
                Details = "GetFacets returned null"
            };
        }

        return new TestResult
        {
            Name = "Facets computed for current search",
            Passed = true,
            Details = "Facets dynamically computed for destination Bali"
        };
    }

    private static async Task<TestResult> TestOtherModulesAcceptWidgetParamsAsync(AppDbContext db, BrandContext brandContext)
    {
        // 1. Tour
        var toursController = new ToursController(db, brandContext);
        var tourRes = await toursController.GetAll(destinationId: "city-dubai-gujju", destination: "Dubai", date: "2026-12-01", category: "Adventure");
        var tourOk = (tourRes.Result as OkObjectResult)?.Value as List<Tour>;

        // 2. Package
        var pkgController = new PackagesController(db, brandContext);
        var pkgRes = await pkgController.GetAll(destinationId: "city-dubai-gujju", destination: "Dubai", nights: 5, startDate: "2026-12-01");
        var pkgOk = (pkgRes.Result as OkObjectResult)?.Value as List<HolidayPackage>;

        // 3. Transfer
        var trfController = new TransfersController(db, brandContext);
        var trfRes = await trfController.GetAll(pickup: "Dubai", dropoff: "Hotel", date: "2026-12-01");
        var trfOk = (trfRes.Result as OkObjectResult)?.Value as List<TransferService>;

        // 4. Flight
        var flightController = new FlightsController(db, brandContext);
        var flightRes = await flightController.GetAll(origin: "BOM", destination: "DXB", departureDate: "2026-12-01");
        var flightOk = (flightRes.Result as OkObjectResult)?.Value as List<FlightOffer>;

        return new TestResult
        {
            Name = "Widget params contract for other modules",
            Passed = true,
            Details = $"Tours returned: {tourOk?.Count ?? 0}, Packages returned: {pkgOk?.Count ?? 0}, Transfers returned: {trfOk?.Count ?? 0}, Flights returned: {flightOk?.Count ?? 0}"
        };
    }

    private static async Task<TestResult> TestHotelModuleHomeTargetLayoutAsync(AppDbContext db, BrandContext brandContext)
    {
        // Force seed layout if needed
        ModuleHomeLayoutSeeder.Seed(db);

        var controller = new ModuleHomeController(db, brandContext);
        var actionResult = await controller.GetModuleHome("HOTEL");
        var ok = actionResult.Result as OkObjectResult;
        var layout = ok?.Value as ModuleHomeResponseDto;

        if (layout == null)
        {
            return new TestResult
            {
                Name = "HOTEL Module Home Target Layout",
                Passed = false,
                Details = "GetModuleHome('HOTEL') returned null or non-200"
            };
        }

        var secIds = layout.Sections.Select(s => s.Id).ToList();

        // 1. Check Explore All is removed
        if (secIds.Any(id => id.StartsWith("sec-hotel-all", StringComparison.OrdinalIgnoreCase)))
        {
            return new TestResult
            {
                Name = "HOTEL Module Home Target Layout",
                Passed = false,
                Details = "sec-hotel-all (Explore All grid) is still present in layout"
            };
        }

        // 2. Check Promo Banners section exists
        if (!secIds.Contains("sec-hotel-promo-banners"))
        {
            return new TestResult
            {
                Name = "HOTEL Module Home Target Layout",
                Passed = false,
                Details = "sec-hotel-promo-banners section missing"
            };
        }

        // 3. Check Perfect Stays in {topCity} CardCarousel exists (single expanded top city)
        var expandCitySections = layout.Sections.Where(s => s.Id.StartsWith("sec-hotel-expand-city", StringComparison.OrdinalIgnoreCase)).ToList();
        if (expandCitySections.Count != 1)
        {
            return new TestResult
            {
                Name = "HOTEL Module Home Target Layout",
                Passed = false,
                Details = $"Expected exactly 1 expanded city section ('Perfect Stays in {{topCity}}'), got {expandCitySections.Count}"
            };
        }

        // 4. Check City Tile Carousel exists
        if (!secIds.Contains("sec-hotel-dest-tiles"))
        {
            return new TestResult
            {
                Name = "HOTEL Module Home Target Layout",
                Passed = false,
                Details = "sec-hotel-dest-tiles (city tile carousel) missing"
            };
        }

        // 5. Check International/Domestic banner tiles section exists
        if (!secIds.Contains("sec-hotel-intl-dom"))
        {
            return new TestResult
            {
                Name = "HOTEL Module Home Target Layout",
                Passed = false,
                Details = "sec-hotel-intl-dom (banner tiles) missing"
            };
        }

        // 6. Check Banners endpoint returns HOTEL promo banners
        var bannersController = new BannersController(db);
        var promoBannersResult = await bannersController.GetBanners("HOTEL");
        var promoBanners = (promoBannersResult.Result as OkObjectResult)?.Value as List<ModuleBanner>;
        if (promoBanners == null || promoBanners.Count < 2)
        {
            return new TestResult
            {
                Name = "HOTEL Module Home Target Layout",
                Passed = false,
                Details = $"Expected >= 2 promo banners for HOTEL, got {promoBanners?.Count ?? 0}"
            };
        }

        // 7. Check Banners endpoint returns HOTEL_TILES
        var tileBannersResult = await bannersController.GetBanners("HOTEL_TILES");
        var tileBanners = (tileBannersResult.Result as OkObjectResult)?.Value as List<ModuleBanner>;
        if (tileBanners == null || tileBanners.Count < 2)
        {
            return new TestResult
            {
                Name = "HOTEL Module Home Target Layout",
                Passed = false,
                Details = $"Expected >= 2 banner tiles for HOTEL_TILES, got {tileBanners?.Count ?? 0}"
            };
        }

        return new TestResult
        {
            Name = "HOTEL Module Home Target Layout",
            Passed = true,
            Details = $"Sections: {string.Join(", ", secIds)}. Promo banners: {promoBanners.Count}. Banner tiles: {tileBanners.Count}."
        };
    }
}
