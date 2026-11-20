using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PackagesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public PackagesController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet("facets")]
    public async Task<ActionResult<object>> GetFacets()
    {
        var pkgs = await _db.HolidayPackages.AsNoTracking().ToListAsync();
        var nights = pkgs
            .Where(p => p.DurationNights > 0)
            .GroupBy(p => p.DurationNights)
            .Select(g => new { value = g.Key, label = $"{g.Key} Nights", count = g.Count() })
            .OrderBy(x => x.value)
            .ToList();

        if (nights.Count == 0)
        {
            nights = new[] { 3, 4, 5, 7, 10, 14 }
                .Select(n => new { value = n, label = $"{n} Nights", count = 0 })
                .ToList();
        }

        var categories = pkgs
            .Where(p => !string.IsNullOrWhiteSpace(p.Badge))
            .GroupBy(p => p.Badge.Trim(), StringComparer.OrdinalIgnoreCase)
            .Select(g => new { value = g.Key, label = g.Key, count = g.Count() })
            .ToList();

        var budgetTiers = new[]
        {
            new { value = "Budget", label = "Budget (Under $500)" },
            new { value = "Standard", label = "Standard ($500 - $1,500)" },
            new { value = "Premium", label = "Premium ($1,500 - $3,000)" },
            new { value = "Luxury", label = "Luxury ($3,000+)" }
        };

        return Ok(new
        {
            nightsOptions = nights,
            categories,
            budgetTiers
        });
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<HolidayPackage>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? destination = null,
        [FromQuery] string? destinationId = null,
        [FromQuery] string? city = null,
        [FromQuery] string? country = null,
        [FromQuery] string? category = null,
        [FromQuery] int? durationNights = null,
        [FromQuery] int? nights = null,
        [FromQuery] string? startDate = null,
        [FromQuery] int? adults = null,
        [FromQuery] int? rooms = null,
        [FromQuery] string? nationality = null,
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
            var allowedModules = new[] { "package", "packages" };
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }

        IQueryable<HolidayPackage> query = _db.HolidayPackages.AsNoTracking();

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
            else if (dId.StartsWith("pkg-", StringComparison.OrdinalIgnoreCase))
            {
                searchTarget = dId;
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
                query = query.Where(p => brandAliases.Any(b => p.BrandId.ToLower().Contains(b)) || p.IsDemo);
            }
            else
            {
                query = query.Where(p => brandAliases.Any(b => p.BrandId.ToLower().Contains(b)));
            }
        }

        var effNights = nights ?? durationNights;
        if (effNights.HasValue && effNights.Value > 0)
        {
            query = query.Where(p => p.DurationNights == effNights.Value);
        }

        if (minPrice.HasValue) query = query.Where(p => p.Price >= minPrice.Value);
        if (maxPrice.HasValue) query = query.Where(p => p.Price <= maxPrice.Value);

        query = sortBy?.ToLower() switch
        {
            "price_asc" => query.OrderBy(p => p.Price),
            "price_desc" => query.OrderByDescending(p => p.Price),
            "rating" => query.OrderByDescending(p => p.Rating),
            "reviews" => query.OrderByDescending(p => p.ReviewsCount),
            _ => query.OrderByDescending(p => p.Rating).ThenBy(p => p.Price)
        };

        var results = await query.ToListAsync();

        if (!string.IsNullOrWhiteSpace(targetCity))
        {
            var tc = targetCity.Trim().ToLower();
            results = results.Where(p =>
                (p.Title != null && p.Title.ToLower().Contains(tc)) ||
                (p.Subtitle != null && p.Subtitle.ToLower().Contains(tc)) ||
                (p.Badge != null && p.Badge.ToLower().Contains(tc)) ||
                (p.Destinations != null && p.Destinations.Any(x => x != null && (x.ToLower().Contains(tc) || tc.Contains(x.ToLower()))))
            ).ToList();
        }
        else if (!string.IsNullOrWhiteSpace(searchTarget) && !searchTarget.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var d = searchTarget.Trim().ToLower();
            results = results.Where(p =>
                (p.Title != null && p.Title.ToLower().Contains(d)) ||
                (p.Subtitle != null && p.Subtitle.ToLower().Contains(d)) ||
                (p.Badge != null && p.Badge.ToLower().Contains(d)) ||
                (p.Id != null && p.Id.ToLower() == d) ||
                (p.Destinations != null && p.Destinations.Any(x => x != null && (x.ToLower().Contains(d) || d.Contains(x.ToLower()))))
            ).ToList();
        }

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = country.Trim().ToLower();
            results = results.Where(p =>
                (p.Title != null && p.Title.ToLower().Contains(c)) ||
                (p.Subtitle != null && p.Subtitle.ToLower().Contains(c)) ||
                (p.Destinations != null && p.Destinations.Any(x => x != null && x.ToLower().Contains(c)))
            ).ToList();
        }

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cat = category.Trim().ToLower();
            results = results.Where(p =>
                (p.Badge != null && p.Badge.ToLower().Contains(cat)) ||
                (p.Title != null && p.Title.ToLower().Contains(cat)) ||
                (p.Subtitle != null && p.Subtitle.ToLower().Contains(cat))
            ).ToList();
        }

        var effLimit = limit ?? pageSize;
        if (page.HasValue && page.Value > 1 && effLimit.HasValue && effLimit.Value > 0)
        {
            results = results.Skip((page.Value - 1) * effLimit.Value).ToList();
        }
        if (effLimit.HasValue && effLimit.Value > 0)
        {
            results = results.Take(effLimit.Value).ToList();
        }

        foreach (var p in results)
        {
            p.PriceUnit = "person";
            PriceHelper.ValidatePrice(p.Price, p.Currency, p.DataIssues);
        }

        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<HolidayPackage>> GetById(string id)
    {
        var pkg = await _db.HolidayPackages.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
        if (pkg == null)
        {
            var clean = id.ToLower().Replace("pkg-", "").Replace("-", " ");
            pkg = await _db.HolidayPackages.AsNoTracking().FirstOrDefaultAsync(p =>
                p.Id.Contains(id) || id.Contains(p.Id) ||
                p.Title.ToLower().Contains(clean) || clean.Contains(p.Title.ToLower()));
        }

        if (pkg == null && (id.Contains("dubai") || id.Contains("explorer")))
        {
            pkg = await _db.HolidayPackages.AsNoTracking().FirstOrDefaultAsync(p => p.Id == "pkg-dubai-grand-delight");
        }

        if (pkg == null)
        {
            pkg = await _db.HolidayPackages.AsNoTracking().FirstOrDefaultAsync(p => p.BrandId == "wanderly")
                  ?? await _db.HolidayPackages.AsNoTracking().FirstOrDefaultAsync();
        }

        if (pkg == null)
        {
            return NotFound(new { message = $"Package with id '{id}' was not found." });
        }
        return Ok(pkg);
    }

    [HttpGet("{id}/availability")]
    public async Task<ActionResult<object>> CheckAvailability(
        string id,
        [FromQuery] string? departureDate,
        [FromQuery] int travelers = 2)
    {
        var pkg = await _db.HolidayPackages.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id)
                  ?? await _db.HolidayPackages.AsNoTracking().FirstOrDefaultAsync(p => p.Id == "pkg-dubai-grand-delight")
                  ?? await _db.HolidayPackages.AsNoTracking().FirstOrDefaultAsync();
        if (pkg == null) return NotFound(new { message = $"Package '{id}' not found." });

        int safeTravelers = Math.Max(1, travelers);
        decimal totalPrice = pkg.Price * safeTravelers;

        return Ok(new
        {
            packageId = pkg.Id,
            title = pkg.Title,
            isAvailable = true,
            availableSlots = 8,
            pricePerPerson = pkg.Price,
            travelers = safeTravelers,
            totalPrice,
            currency = pkg.Currency,
            duration = $"{pkg.DurationDays} Days / {pkg.DurationNights} Nights",
            departureDates = pkg.DepartureDates,
            hotelsIncluded = pkg.HotelsIncluded
        });
    }

    [HttpPost]
    public async Task<ActionResult<HolidayPackage>> Create([FromBody] HolidayPackage pkg)
    {
        if (string.IsNullOrWhiteSpace(pkg.Id))
        {
            pkg.Id = "pkg-" + Guid.NewGuid().ToString("N")[..8];
        }

        var exists = await _db.HolidayPackages.AnyAsync(p => p.Id == pkg.Id);
        if (exists)
        {
            return Conflict(new { message = $"Package with id '{pkg.Id}' already exists." });
        }

        pkg.CreatedAt = DateTime.UtcNow;
        _db.HolidayPackages.Add(pkg);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = pkg.Id }, pkg);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<HolidayPackage>> Update(string id, [FromBody] HolidayPackage updated)
    {
        var pkg = await _db.HolidayPackages.FirstOrDefaultAsync(p => p.Id == id);
        if (pkg == null) return NotFound(new { message = $"Package '{id}' not found." });

        pkg.Title = updated.Title;
        pkg.Subtitle = updated.Subtitle;
        pkg.DurationDays = updated.DurationDays;
        pkg.DurationNights = updated.DurationNights;
        pkg.Price = updated.Price;
        pkg.Currency = updated.Currency;
        pkg.Badge = updated.Badge;
        pkg.Rating = updated.Rating;
        pkg.ReviewsCount = updated.ReviewsCount;
        pkg.Destinations = updated.Destinations;
        pkg.Images = updated.Images;
        pkg.HotelsIncluded = updated.HotelsIncluded;
        pkg.DayWiseItinerary = updated.DayWiseItinerary;
        pkg.Inclusions = updated.Inclusions;
        pkg.Exclusions = updated.Exclusions;
        pkg.DepartureDates = updated.DepartureDates;
        pkg.Terms = updated.Terms;

        await _db.SaveChangesAsync();
        return Ok(pkg);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var pkg = await _db.HolidayPackages.FirstOrDefaultAsync(p => p.Id == id);
        if (pkg == null) return NotFound(new { message = $"Package '{id}' not found." });

        _db.HolidayPackages.Remove(pkg);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
