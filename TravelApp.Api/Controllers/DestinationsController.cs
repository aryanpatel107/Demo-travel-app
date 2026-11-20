using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.DTOs;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DestinationsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public DestinationsController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    /// <summary>
    /// GET /api/destinations?search=&tag=&brand=&module=HOTEL
    /// Filtered by brand query param or X-Brand header.
    /// Excludes hotel names (e.g. "Dubai Corporate Hub", "Singapore Financial District") from destination listings.
    /// When module=X is passed, returns only destinations with >= 1 item in that module, with correct item count.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<DestinationResponseDto>>> GetAll(
        [FromQuery] string? search = null,
        [FromQuery] string? tag = null,
        [FromQuery] string? brand = null,
        [FromQuery] string? module = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim() : _brandContext.CurrentBrandId;
        var aliases = BrandContext.ResolveBrandAliases(targetBrand);

        // Filter active destinations; explicitly exclude hotel/hub names
        IQueryable<Destination> query = _db.Destinations
            .Where(d => d.IsActive &&
                        !d.Id.Equals("dubai-b2b-hub") &&
                        !d.Id.Equals("singapore-business") &&
                        !d.Name.Contains("Corporate Hub") &&
                        !d.Name.Contains("Financial District"));

        if (aliases.Count > 0)
        {
            query = query.Where(d => d.Brand == null || aliases.Contains(d.Brand));
        }

        // Optional search query
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            query = query.Where(d =>
                d.Name.ToLower().Contains(s) ||
                d.Country.ToLower().Contains(s) ||
                d.Description.ToLower().Contains(s));
        }

        var destinations = await query
            .OrderByDescending(d => d.Brand != null)
            .ThenBy(d => d.Id)
            .ToListAsync();

        // Optional tag filter
        if (!string.IsNullOrWhiteSpace(tag))
        {
            var t = tag.Trim().ToLower();
            destinations = destinations.Where(d => d.Tags != null && d.Tags.Any(item => item != null && item.ToLower() == t)).ToList();
        }

        // 1. Hotel counts per destination
        var allHotels = await _db.Hotels.AsNoTracking().ToListAsync();
        // 2. Tour counts per destination
        var allTours = await _db.Tours.AsNoTracking().ToListAsync();
        // 3. Package counts per destination
        var allPackages = await _db.HolidayPackages.AsNoTracking().ToListAsync();

        // 4. Destination Images
        var allImages = await _db.DestinationImages.AsNoTracking()
            .OrderBy(i => i.SortOrder)
            .ToListAsync();
        var imagesByDest = allImages
            .GroupBy(i => i.DestinationId, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(g => g.Key, g => g.Select(i => i.Url).ToList(), StringComparer.OrdinalIgnoreCase);

        var normalizedModule = (module ?? "").Trim().ToUpperInvariant();

        var resultList = new List<DestinationResponseDto>();

        foreach (var d in destinations)
        {
            var dName = d.Name;
            var dId = d.Id;

            // Count hotels
            int hCount = allHotels.Count(h =>
                (!string.IsNullOrEmpty(h.DestinationId) && h.DestinationId.Equals(dId, StringComparison.OrdinalIgnoreCase)) ||
                h.City.Equals(dName, StringComparison.OrdinalIgnoreCase) ||
                (dName.Length >= 4 && h.City.Contains(dName, StringComparison.OrdinalIgnoreCase)));

            // Count tours
            int tCount = allTours.Count(t =>
                (!string.IsNullOrEmpty(t.DestinationId) && t.DestinationId.Equals(dId, StringComparison.OrdinalIgnoreCase)) ||
                t.City.Equals(dName, StringComparison.OrdinalIgnoreCase) ||
                (dName.Length >= 4 && t.City.Contains(dName, StringComparison.OrdinalIgnoreCase)));

            // Count packages
            int pCount = allPackages.Count(p =>
                (!string.IsNullOrEmpty(p.DestinationId) && p.DestinationId.Equals(dId, StringComparison.OrdinalIgnoreCase)) ||
                (p.Destinations != null && p.Destinations.Any(pDest => pDest.Equals(dName, StringComparison.OrdinalIgnoreCase) || pDest.Contains(dName, StringComparison.OrdinalIgnoreCase))) ||
                p.Title.Contains(dName, StringComparison.OrdinalIgnoreCase));

            int moduleCount = normalizedModule switch
            {
                "HOTEL" or "HOTELS" => hCount,
                "PACKAGE" or "PACKAGES" => pCount,
                "BUILDPACKAGE" or "BUILD-PACKAGE" => pCount > 0 ? pCount : hCount,
                "TOUR" or "TOURS" => tCount,
                _ => hCount + tCount + pCount
            };

            // Module filter rule: Tiles on Hotels, Package and Build Package are built from destinations that have at least 1 item in that module
            if (!string.IsNullOrEmpty(normalizedModule))
            {
                if (normalizedModule is "HOTEL" or "HOTELS" && hCount == 0) continue;
                if (normalizedModule is "PACKAGE" or "PACKAGES" && pCount == 0) continue;
                if (normalizedModule is "BUILDPACKAGE" or "BUILD-PACKAGE" && (pCount == 0 && hCount == 0)) continue;
                if (normalizedModule is "TOUR" or "TOURS" && tCount == 0) continue;
            }

            var issues = new List<string>();
            PriceHelper.ValidatePrice(d.Price, d.Currency, issues);

            imagesByDest.TryGetValue(d.Id, out var destImgs);
            if (destImgs == null || destImgs.Count == 0)
            {
                destImgs = !string.IsNullOrWhiteSpace(d.ImageUrl) ? new List<string> { d.ImageUrl } : new List<string>();
            }

            bool isDomestic = string.Equals(d.Type, "domestic", StringComparison.OrdinalIgnoreCase) ||
                              string.Equals(d.Country, "India", StringComparison.OrdinalIgnoreCase);

            resultList.Add(new DestinationResponseDto(
                Id: d.Id,
                Name: d.Name,
                Country: d.Country,
                Description: d.Description,
                LongDescription: d.LongDescription,
                ImageUrl: !string.IsNullOrWhiteSpace(d.ImageUrl) ? d.ImageUrl : (destImgs.FirstOrDefault() ?? "/placeholders/default.svg"),
                Price: d.Price,
                Currency: d.Currency ?? "INR",
                DurationDays: d.DurationDays,
                Duration: d.Duration ?? $"{d.DurationDays} days",
                Tags: d.Tags ?? new List<string>(),
                Rating: d.Rating > 0 ? d.Rating : 4.8,
                IsActive: d.IsActive,
                Brand: d.Brand,
                PriceUnit: "person",
                DataIssues: issues,
                HotelCount: hCount,
                TourCount: tCount,
                PackageCount: pCount,
                Count: moduleCount,
                Type: isDomestic ? "domestic" : "international",
                IsDomestic: isDomestic,
                ParentId: d.ParentId,
                Slug: !string.IsNullOrWhiteSpace(d.Slug) ? d.Slug : d.Id,
                Images: destImgs
            ));
        }

        return Ok(resultList);
    }

    /// <summary>
    /// GET /api/destinations/{id}
    /// Filtered by X-Brand header.
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<DestinationResponseDto>> GetById(string id)
    {
        var brandId = _brandContext.CurrentBrandId;

        var destination = await _db.Destinations
            .FirstOrDefaultAsync(d => d.Id == id && d.IsActive);

        if (destination is null)
        {
            return NotFound(new { error = $"Destination '{id}' not found." });
        }

        // Verify brand visibility if brandId is specified
        if (!string.IsNullOrWhiteSpace(brandId) && destination.Brand != null)
        {
            var aliases = BrandContext.ResolveBrandAliases(brandId);
            bool isVisible = aliases.Count == 0 || aliases.Contains(destination.Brand, StringComparer.OrdinalIgnoreCase);

            if (!isVisible)
            {
                return NotFound(new { error = $"Destination '{id}' not found for the requested brand." });
            }
        }

        var images = await _db.DestinationImages.AsNoTracking()
            .Where(i => i.DestinationId == destination.Id)
            .OrderBy(i => i.SortOrder)
            .Select(i => i.Url)
            .ToListAsync();

        if (images.Count == 0 && !string.IsNullOrWhiteSpace(destination.ImageUrl))
        {
            images.Add(destination.ImageUrl);
        }

        var hCount = await _db.Hotels.CountAsync(h => h.DestinationId == destination.Id || h.City == destination.Name);
        var tCount = await _db.Tours.CountAsync(t => t.DestinationId == destination.Id || t.City == destination.Name);
        var pCount = await _db.HolidayPackages.CountAsync(p => p.DestinationId == destination.Id || (p.Destinations != null && p.Destinations.Contains(destination.Name)));

        bool isDomestic = string.Equals(destination.Type, "domestic", StringComparison.OrdinalIgnoreCase) ||
                          string.Equals(destination.Country, "India", StringComparison.OrdinalIgnoreCase);

        var issues = new List<string>();
        PriceHelper.ValidatePrice(destination.Price, destination.Currency, issues);

        return Ok(new DestinationResponseDto(
            Id: destination.Id,
            Name: destination.Name,
            Country: destination.Country,
            Description: destination.Description,
            LongDescription: destination.LongDescription,
            ImageUrl: destination.ImageUrl,
            Price: destination.Price,
            Currency: destination.Currency ?? "INR",
            DurationDays: destination.DurationDays,
            Duration: destination.Duration ?? $"{destination.DurationDays} days",
            Tags: destination.Tags ?? new List<string>(),
            Rating: destination.Rating,
            IsActive: destination.IsActive,
            Brand: destination.Brand,
            PriceUnit: "person",
            DataIssues: issues,
            HotelCount: hCount,
            TourCount: tCount,
            PackageCount: pCount,
            Count: hCount + tCount + pCount,
            Type: isDomestic ? "domestic" : "international",
            IsDomestic: isDomestic,
            ParentId: destination.ParentId,
            Slug: !string.IsNullOrWhiteSpace(destination.Slug) ? destination.Slug : destination.Id,
            Images: images
        ));
    }
}
