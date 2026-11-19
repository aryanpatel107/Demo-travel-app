using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using TravelApp.Api.Controllers;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Tests;

public class TestResult
{
    public string Name { get; set; } = string.Empty;
    public bool Passed { get; set; }
    public string Details { get; set; } = string.Empty;
}

public class TestReport
{
    public int TotalTests { get; set; }
    public int PassedTests { get; set; }
    public int FailedTests { get; set; }
    public bool AllPassed => FailedTests == 0;
    public List<TestResult> Results { get; set; } = new();
}

public static class ModuleHomeVerification
{
    public static async Task<TestReport> RunAllTestsAsync(AppDbContext db, BrandContext brandContext)
    {
        var report = new TestReport();

        // 1. Test Active Sections Only
        report.Results.Add(await TestActiveSectionsOnlyAsync(db, brandContext));

        // 2. Test Server-Side Expansion
        report.Results.Add(await TestExpansionWorksAsync(db, brandContext));

        // 3. Test Every Module Has Layout
        report.Results.Add(await TestEveryModuleHasLayoutAsync(db, brandContext));

        // 4. Test New Endpoints Shapes
        report.Results.Add(await TestNewEndpointsShapesAsync(db, brandContext));

        // 5. Test Price Units and Data Issues
        report.Results.Add(await TestPriceUnitsAndDataIssuesAsync(db, brandContext));

        report.TotalTests = report.Results.Count;
        report.PassedTests = report.Results.Count(r => r.Passed);
        report.FailedTests = report.Results.Count(r => !r.Passed);

        return report;
    }

    private static async Task<TestResult> TestActiveSectionsOnlyAsync(AppDbContext db, BrandContext brandContext)
    {
        var controller = new ModuleHomeController(db, brandContext);
        var actionResult = await controller.GetModuleHome("HOTEL");
        var okResult = actionResult.Result as OkObjectResult;
        if (okResult?.Value is not ModuleHomeResponseDto dto)
        {
            return new TestResult { Name = "Active sections only", Passed = false, Details = "Failed to retrieve HOTEL layout" };
        }

        // Verify no draft/inactive section is returned
        var inactiveFound = dto.Sections.Any(s => !s.IsActive || s.Id.Contains("draft", StringComparison.OrdinalIgnoreCase));
        if (inactiveFound)
        {
            return new TestResult { Name = "Active sections only", Passed = false, Details = "Found inactive or draft section in returned sections list." };
        }

        return new TestResult
        {
            Name = "Active sections only",
            Passed = true,
            Details = $"Verified {dto.Sections.Count} sections in HOTEL are active. Inactive draft sections successfully excluded."
        };
    }

    private static async Task<TestResult> TestExpansionWorksAsync(AppDbContext db, BrandContext brandContext)
    {
        var controller = new ModuleHomeController(db, brandContext);
        var actionResult = await controller.GetModuleHome("TOUR");
        var okResult = actionResult.Result as OkObjectResult;
        if (okResult?.Value is not ModuleHomeResponseDto dto)
        {
            return new TestResult { Name = "Section expansion", Passed = false, Details = "Failed to retrieve TOUR layout" };
        }

        // Look for sections generated from sec-tour-expand-city
        var expandedCitySections = dto.Sections.Where(s => s.Id.StartsWith("sec-tour-expand-city-")).ToList();
        if (expandedCitySections.Count == 0)
        {
            return new TestResult { Name = "Section expansion", Passed = false, Details = "No expanded city sections found for TOUR" };
        }

        foreach (var sec in expandedCitySections)
        {
            if (sec.Title.Contains("{value}"))
            {
                return new TestResult { Name = "Section expansion", Passed = false, Details = $"Title still contains unreplaced '{{value}}': {sec.Title}" };
            }
            if (string.IsNullOrWhiteSpace(sec.DataSourceParams) || !sec.DataSourceParams.Contains("city"))
            {
                return new TestResult { Name = "Section expansion", Passed = false, Details = $"Expanded section {sec.Id} missing city in DataSourceParams" };
            }
        }

        return new TestResult
        {
            Name = "Section expansion",
            Passed = true,
            Details = $"Server-side expansion succeeded with {expandedCitySections.Count} expanded sections. Titles: {string.Join(", ", expandedCitySections.Select(s => s.Title))}"
        };
    }

    private static async Task<TestResult> TestEveryModuleHasLayoutAsync(AppDbContext db, BrandContext brandContext)
    {
        var controller = new ModuleHomeController(db, brandContext);
        var modules = new[] { "HOTEL", "TOUR", "PACKAGE", "FLIGHT", "TRANSFER", "VISA", "RESTAURANT", "BUILDPACKAGE", "CRUISE" };

        var summaries = new List<string>();
        foreach (var mod in modules)
        {
            var actionResult = await controller.GetModuleHome(mod);
            var okResult = actionResult.Result as OkObjectResult;
            if (okResult?.Value is not ModuleHomeResponseDto dto)
            {
                return new TestResult { Name = "Every module has layout", Passed = false, Details = $"Failed to get layout for module {mod}" };
            }

            if (dto.Sections.Count == 0)
            {
                return new TestResult { Name = "Every module has layout", Passed = false, Details = $"Module {mod} has 0 sections" };
            }

            if (dto.Search.Fields.Count == 0)
            {
                return new TestResult { Name = "Every module has layout", Passed = false, Details = $"Module {mod} has 0 search fields" };
            }

            if (dto.FeatureCards.Count == 0)
            {
                return new TestResult { Name = "Every module has layout", Passed = false, Details = $"Module {mod} has 0 feature cards" };
            }

            if (dto.LinkGroups.Count == 0)
            {
                return new TestResult { Name = "Every module has layout", Passed = false, Details = $"Module {mod} has 0 link groups" };
            }

            summaries.Add($"{mod}: {dto.Sections.Count} sec, {dto.Search.Fields.Count} flds, {dto.FeatureCards.Count} feats, {dto.LinkGroups.Count} links");
        }

        return new TestResult
        {
            Name = "Every module has layout",
            Passed = true,
            Details = $"All 9 modules verified successfully: {string.Join("; ", summaries)}"
        };
    }

    private static async Task<TestResult> TestNewEndpointsShapesAsync(AppDbContext db, BrandContext brandContext)
    {
        // 1. Locations
        var locController = new LocationsController(db);
        var locResult = await locController.Suggest("Dubai", "HOTEL");
        var locOk = locResult.Result as OkObjectResult;
        if (locOk?.Value is not List<LocationSuggestionDto> locList || locList.Count == 0)
        {
            return new TestResult { Name = "New endpoints return documented shapes", Passed = false, Details = "Locations suggest failed or returned empty" };
        }

        // 2. Tours Cities & Countries
        var toursController = new ToursController(db, brandContext);
        var citiesResult = await toursController.GetCities(null);
        var citiesOk = citiesResult.Result as OkObjectResult;
        if (citiesOk?.Value == null)
        {
            return new TestResult { Name = "New endpoints return documented shapes", Passed = false, Details = "Tours cities returned null" };
        }

        var countriesResult = await toursController.GetCountries();
        var countriesOk = countriesResult.Result as OkObjectResult;
        if (countriesOk?.Value == null)
        {
            return new TestResult { Name = "New endpoints return documented shapes", Passed = false, Details = "Tours countries returned null" };
        }

        // 3. Flights Route Groups
        var flightsController = new FlightsController(db, brandContext);
        var rgResult = await flightsController.GetRouteGroups();
        var rgOk = rgResult.Result as OkObjectResult;
        if (rgOk?.Value == null)
        {
            return new TestResult { Name = "New endpoints return documented shapes", Passed = false, Details = "Flights route groups returned null" };
        }

        // 4. Recent Searches
        var searchesController = new UserRecentSearchesController();
        var searchesResult = searchesController.GetRecentSearches();
        var searchesOk = searchesResult.Result as OkObjectResult;
        if (searchesOk?.Value is not Array arr || arr.Length != 0)
        {
            return new TestResult { Name = "New endpoints return documented shapes", Passed = false, Details = "User recent searches should return empty array" };
        }

        // 5. Visas Comparison
        var visasController = new VisasController(db, brandContext);
        var compResult = visasController.GetComparison();
        var compOk = compResult.Result as OkObjectResult;
        if (compOk?.Value == null)
        {
            return new TestResult { Name = "New endpoints return documented shapes", Passed = false, Details = "Visas comparison returned null" };
        }

        // 6. Seo Text
        var seoController = new SeoTextController();
        var seoResult = seoController.GetSeoText("HOTEL", "Dubai");
        var seoOk = seoResult.Result as OkObjectResult;
        if (seoOk?.Value is not SeoTextResponseDto seoDto || string.IsNullOrEmpty(seoDto.Heading))
        {
            return new TestResult { Name = "New endpoints return documented shapes", Passed = false, Details = "SEO text failed" };
        }

        return new TestResult
        {
            Name = "New endpoints return documented shapes",
            Passed = true,
            Details = "Locations suggest, Tours cities/countries, Flights route-groups, User recent searches, Visas comparison, and SEO text all returned documented shapes."
        };
    }

    private static async Task<TestResult> TestPriceUnitsAndDataIssuesAsync(AppDbContext db, BrandContext brandContext)
    {
        // Hotel: PriceUnit = "night"
        var hotelsController = new HotelsController(db, brandContext);
        var hotelsResult = await hotelsController.GetAll(limit: 5);
        var hotelsOk = hotelsResult.Result as OkObjectResult;
        if (hotelsOk?.Value is not List<Hotel> hotels || hotels.Count == 0)
        {
            return new TestResult { Name = "Price units and data issues", Passed = false, Details = "Hotels GetAll failed" };
        }
        if (hotels.Any(h => h.PriceUnit != "night" || h.DataIssues == null))
        {
            return new TestResult { Name = "Price units and data issues", Passed = false, Details = "Hotel PriceUnit is not 'night' or DataIssues is null" };
        }

        // Tour: PriceUnit = "person"
        var toursController = new ToursController(db, brandContext);
        var toursResult = await toursController.GetAll(limit: 5);
        var toursOk = toursResult.Result as OkObjectResult;
        if (toursOk?.Value is not List<Tour> tours || tours.Count == 0)
        {
            return new TestResult { Name = "Price units and data issues", Passed = false, Details = "Tours GetAll failed" };
        }
        if (tours.Any(t => t.PriceUnit != "person" || t.DataIssues == null))
        {
            return new TestResult { Name = "Price units and data issues", Passed = false, Details = "Tour PriceUnit is not 'person' or DataIssues is null" };
        }

        // Transfer: PriceUnit = "vehicle"
        var transfersController = new TransfersController(db, brandContext);
        var trfResult = await transfersController.GetAll(limit: 5);
        var trfOk = trfResult.Result as OkObjectResult;
        if (trfOk?.Value is not List<TransferService> trfs || trfs.Count == 0)
        {
            return new TestResult { Name = "Price units and data issues", Passed = false, Details = "Transfers GetAll failed" };
        }
        if (trfs.Any(t => t.PriceUnit != "vehicle" || t.DataIssues == null))
        {
            return new TestResult { Name = "Price units and data issues", Passed = false, Details = "Transfer PriceUnit is not 'vehicle' or DataIssues is null" };
        }

        // Restaurant: PriceUnit = "dish"
        var restController = new RestaurantsController(db, brandContext);
        var restResult = await restController.GetAll(limit: 5);
        var restOk = restResult.Result as OkObjectResult;
        if (restOk?.Value is not List<RestaurantItem> rests || rests.Count == 0)
        {
            return new TestResult { Name = "Price units and data issues", Passed = false, Details = "Restaurants GetAll failed" };
        }
        if (rests.Any(r => r.PriceUnit != "dish" || r.DataIssues == null))
        {
            return new TestResult { Name = "Price units and data issues", Passed = false, Details = "Restaurant PriceUnit is not 'dish' or DataIssues is null" };
        }

        // Check data issues trigger for zero price
        var testIssues = new List<string>();
        PriceHelper.ValidatePrice(0, "INR", testIssues);
        if (!testIssues.Contains("Price is missing or <= 0 (Price on request)"))
        {
            return new TestResult { Name = "Price units and data issues", Passed = false, Details = "Zero price did not generate expected data issue" };
        }

        return new TestResult
        {
            Name = "Price units and data issues",
            Passed = true,
            Details = "Verified Hotel (night), Tour (person), Transfer (vehicle), Restaurant (dish), and zero price dataIssues 'Price on request'."
        };
    }
}
