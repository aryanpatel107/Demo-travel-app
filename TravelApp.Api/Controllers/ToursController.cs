using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ToursController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public ToursController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Tour>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? city = null,
        [FromQuery] string? country = null,
        [FromQuery] string? destination = null,
        [FromQuery] string? destinationId = null,
        [FromQuery] string? date = null,
        [FromQuery] string? category = null,
        [FromQuery] string? theme = null,
        [FromQuery] string? brand = null,
        [FromQuery] decimal? minPrice = null,
        [FromQuery] decimal? maxPrice = null,
        [FromQuery] string? sortBy = null,
        [FromQuery] int? limit = null,
        [FromQuery] int? page = null,
        [FromQuery] int? pageSize = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        if (!string.IsNullOrWhiteSpace(module))
        {
            var allowedModules = new[] { "tour", "tours" };
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }

        IQueryable<Tour> query = _db.Tours.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);

        string? targetCity = null;
        string? searchTarget = null;
        if (!string.IsNullOrWhiteSpace(destinationId))
        {
            var dId = destinationId.Trim();
            if (dId.StartsWith("city-", StringComparison.OrdinalIgnoreCase))
            {
                var slug = dId.Substring(5).Trim();
                var dest = await _db.Destinations.AsNoTracking().FirstOrDefaultAsync(d => d.Id.ToLower() == slug.ToLower() || ("city-" + d.Id.ToLower()) == dId.ToLower());
                if (dest != null) targetCity = dest.Name;
                else targetCity = slug.Split('-')[0];
            }
            else if (dId.StartsWith("tour-", StringComparison.OrdinalIgnoreCase))
            {
                var tourId = dId.Substring(5);
                query = query.Where(t => t.Id.ToLower() == tourId.ToLower() || t.Id.ToLower() == dId.ToLower());
            }
            else
            {
                searchTarget = dId;
            }
        }
        if (!string.IsNullOrWhiteSpace(destination) && !destination.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            searchTarget = destination.Trim();
        }
        else if (!string.IsNullOrWhiteSpace(city) && !city.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            targetCity = city.Trim();
        }

        if (brandAliases.Count > 0)
        {
            bool hasTarget = !string.IsNullOrWhiteSpace(targetCity) || (!string.IsNullOrWhiteSpace(searchTarget) && !searchTarget.Equals("All", StringComparison.OrdinalIgnoreCase));
            if (hasTarget)
            {
                query = query.Where(t => brandAliases.Any(b => t.BrandId.ToLower().Contains(b)) || t.IsDemo);
            }
            else
            {
                query = query.Where(t => brandAliases.Any(b => t.BrandId.ToLower().Contains(b)));
            }
        }

        if (!string.IsNullOrWhiteSpace(targetCity))
        {
            var tc = targetCity.Trim().ToLower();
            query = query.Where(t => t.City.ToLower().Contains(tc) || tc.Contains(t.City.ToLower()) || t.Country.ToLower().Contains(tc) || t.Title.ToLower().Contains(tc));
        }
        else if (!string.IsNullOrWhiteSpace(searchTarget) && !searchTarget.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var target = searchTarget.Trim().ToLower();
            query = query.Where(t => t.City.ToLower().Contains(target) || target.Contains(t.City.ToLower()) || t.Country.ToLower().Contains(target) || t.Title.ToLower().Contains(target) || t.Id.ToLower() == target);
        }

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var ctry = country.Trim().ToLower();
            query = query.Where(t => t.Country.ToLower().Contains(ctry));
        }

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cat = category.Trim().ToLower();
            query = query.Where(t => t.Category.ToLower().Contains(cat));
        }

        if (!string.IsNullOrWhiteSpace(theme) && !theme.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var th = theme.Trim().ToLower();
            query = query.Where(t => t.Category.ToLower().Contains(th) || t.Title.ToLower().Contains(th) || t.Subtitle.ToLower().Contains(th));
        }

        if (minPrice.HasValue) query = query.Where(t => t.Price >= minPrice.Value);
        if (maxPrice.HasValue) query = query.Where(t => t.Price <= maxPrice.Value);

        query = sortBy?.ToLower() switch
        {
            "price_asc" => query.OrderBy(t => t.Price),
            "price_desc" => query.OrderByDescending(t => t.Price),
            "rating" => query.OrderByDescending(t => t.Rating),
            "reviews" => query.OrderByDescending(t => t.ReviewsCount),
            _ => query.OrderByDescending(t => t.Rating).ThenBy(t => t.Price)
        };

        var effLimit = limit ?? pageSize;
        if (page.HasValue && page.Value > 1 && effLimit.HasValue && effLimit.Value > 0)
        {
            query = query.Skip((page.Value - 1) * effLimit.Value);
        }
        if (effLimit.HasValue && effLimit.Value > 0)
        {
            query = query.Take(effLimit.Value);
        }

        var results = await query.ToListAsync();
        foreach (var t in results)
        {
            t.PriceUnit = "person";
            PriceHelper.ValidatePrice(t.Price, t.Currency, t.DataIssues);
        }
        return Ok(results);
    }

    [HttpGet("cities")]
    public async Task<ActionResult<IEnumerable<object>>> GetCities([FromQuery] string? country = null)
    {
        IQueryable<Tour> query = _db.Tours.AsNoTracking().Where(t => !string.IsNullOrEmpty(t.City));
        if (!string.IsNullOrWhiteSpace(country))
        {
            var c = country.Trim().ToLower();
            query = query.Where(t => t.Country.ToLower().Contains(c));
        }

        var tours = await query.ToListAsync();
        var cities = tours
            .GroupBy(t => new { t.City, t.Country })
            .Select(g => new
            {
                id = $"city-{g.Key.City.ToLowerInvariant().Replace(" ", "-")}",
                name = g.Key.City,
                title = g.Key.City,
                city = g.Key.City,
                country = g.Key.Country,
                count = g.Count(),
                tourCount = g.Count(),
                imageUrl = g.SelectMany(t => t.Images ?? new List<string>()).FirstOrDefault() ?? ""
            })
            .OrderByDescending(x => x.count)
            .ToList();

        return Ok(cities);
    }

    [HttpGet("countries")]
    public async Task<ActionResult<IEnumerable<object>>> GetCountries()
    {
        var tours = await _db.Tours.AsNoTracking()
            .Where(t => !string.IsNullOrEmpty(t.Country))
            .ToListAsync();

        var countries = tours
            .GroupBy(t => t.Country)
            .Select(g => new
            {
                country = g.Key,
                count = g.Count(),
                cityCount = g.Select(t => t.City).Distinct().Count()
            })
            .OrderByDescending(x => x.count)
            .ToList();

        return Ok(countries);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Tour>> GetById(string id)
    {
        var tour = await _db.Tours.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id);
        if (tour == null)
        {
            return NotFound(new { message = $"Tour with id '{id}' was not found." });
        }
        return Ok(tour);
    }

    [HttpGet("{id}/availability")]
    public async Task<ActionResult<object>> CheckAvailability(
        string id,
        [FromQuery] DateTime? date,
        [FromQuery] int adults = 2,
        [FromQuery] int children = 0,
        [FromQuery] bool includeTransfer = false,
        [FromQuery] bool includePhotos = false)
    {
        var tour = await _db.Tours.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id);
        if (tour == null) return NotFound(new { message = $"Tour '{id}' not found." });

        int safeAdults = Math.Max(1, adults);
        int safeChildren = Math.Max(0, children);

        decimal adultTotal = tour.Price * safeAdults;
        decimal childTotal = tour.Price * 0.75m * safeChildren;
        decimal transferAddon = includeTransfer ? (10m * (safeAdults + safeChildren)) : 0m;
        decimal photosAddon = includePhotos ? 15m : 0m;

        decimal grandTotal = adultTotal + childTotal + transferAddon + photosAddon;

        return Ok(new
        {
            tourId = tour.Id,
            tourTitle = tour.Title,
            isAvailable = true,
            availableSlots = 14,
            adultPrice = tour.Price,
            childPrice = tour.Price * 0.75m,
            adultCount = safeAdults,
            childCount = safeChildren,
            adultTotal,
            childTotal,
            transferAddon,
            photosAddon,
            grandTotal,
            currency = tour.Currency,
            meetingPoint = tour.MeetingPoint,
            cancellationPolicy = tour.CancellationPolicy
        });
    }

    [HttpPost]
    public async Task<ActionResult<Tour>> Create([FromBody] Tour tour)
    {
        if (string.IsNullOrWhiteSpace(tour.Id))
        {
            tour.Id = "tour-" + Guid.NewGuid().ToString("N")[..8];
        }

        var exists = await _db.Tours.AnyAsync(t => t.Id == tour.Id);
        if (exists)
        {
            return Conflict(new { message = $"Tour with id '{tour.Id}' already exists." });
        }

        tour.CreatedAt = DateTime.UtcNow;
        _db.Tours.Add(tour);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = tour.Id }, tour);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<Tour>> Update(string id, [FromBody] Tour updated)
    {
        var tour = await _db.Tours.FirstOrDefaultAsync(t => t.Id == id);
        if (tour == null) return NotFound(new { message = $"Tour '{id}' not found." });

        tour.Title = updated.Title;
        tour.Subtitle = updated.Subtitle;
        tour.City = updated.City;
        tour.Country = updated.Country;
        tour.Duration = updated.Duration;
        tour.Price = updated.Price;
        tour.Currency = updated.Currency;
        tour.Category = updated.Category;
        tour.Rating = updated.Rating;
        tour.ReviewsCount = updated.ReviewsCount;
        tour.MeetingPoint = updated.MeetingPoint;
        tour.CancellationPolicy = updated.CancellationPolicy;
        tour.Images = updated.Images;
        tour.Highlights = updated.Highlights;
        tour.Itinerary = updated.Itinerary;
        tour.Inclusions = updated.Inclusions;
        tour.Exclusions = updated.Exclusions;

        await _db.SaveChangesAsync();
        return Ok(tour);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var tour = await _db.Tours.FirstOrDefaultAsync(t => t.Id == id);
        if (tour == null) return NotFound(new { message = $"Tour '{id}' not found." });

        _db.Tours.Remove(tour);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
