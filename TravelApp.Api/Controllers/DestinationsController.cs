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
    /// GET /api/destinations?search=&tag=&brand=
    /// Filtered by brand query param or X-Brand header (brand sees its own places + shared places where Brand is null).
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<DestinationResponseDto>>> GetAll(
        [FromQuery] string? search = null,
        [FromQuery] string? tag = null,
        [FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim() : _brandContext.CurrentBrandId;
        var aliases = BrandContext.ResolveBrandAliases(targetBrand);

        IQueryable<Destination> query = _db.Destinations.Where(d => d.IsActive);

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

        var hotelCounts = await _db.Hotels.AsNoTracking()
            .GroupBy(h => h.City)
            .Select(g => new { City = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.City, x => x.Count, StringComparer.OrdinalIgnoreCase);

        var tourCounts = await _db.Tours.AsNoTracking()
            .GroupBy(t => t.City)
            .Select(g => new { City = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.City, x => x.Count, StringComparer.OrdinalIgnoreCase);

        return Ok(destinations.Select(d =>
        {
            var issues = new List<string>();
            PriceHelper.ValidatePrice(d.Price, d.Currency, issues);
            hotelCounts.TryGetValue(d.Name, out var hCount);
            tourCounts.TryGetValue(d.Name, out var tCount);
            return new DestinationResponseDto(
                d.Id,
                d.Name,
                d.Country,
                d.Description,
                d.LongDescription,
                d.ImageUrl,
                d.Price,
                d.Currency,
                d.DurationDays,
                d.Duration ?? $"{d.DurationDays} days",
                d.Tags,
                d.Rating,
                d.IsActive,
                d.Brand,
                PriceUnit: "person",
                DataIssues: issues,
                HotelCount: hCount,
                TourCount: tCount,
                PackageCount: 0
            );
        }));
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

        return Ok(ToDto(destination));
    }

    private static DestinationResponseDto ToDto(Destination d)
    {
        var issues = new List<string>();
        PriceHelper.ValidatePrice(d.Price, d.Currency, issues);
        return new(
            d.Id,
            d.Name,
            d.Country,
            d.Description,
            d.LongDescription,
            d.ImageUrl,
            d.Price,
            d.Currency,
            d.DurationDays,
            d.Duration ?? $"{d.DurationDays} days",
            d.Tags,
            d.Rating,
            d.IsActive,
            d.Brand,
            PriceUnit: "person",
            DataIssues: issues,
            HotelCount: d.HotelCount,
            TourCount: d.TourCount,
            PackageCount: d.PackageCount
        );
    }
}
