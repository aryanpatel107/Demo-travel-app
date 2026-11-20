using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CruisesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public CruisesController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet("facets")]
    public ActionResult<object> GetFacets()
    {
        var now = DateTime.UtcNow;
        var sailingMonths = new List<object>();
        for (int i = 0; i < 12; i++)
        {
            var m = now.AddMonths(i);
            sailingMonths.Add(new
            {
                value = m.ToString("yyyy-MM"),
                label = m.ToString("MMM yyyy")
            });
        }

        var durationOptions = new[]
        {
            new { value = "short", label = "2 - 3 Nights" },
            new { value = "medium", label = "4 - 6 Nights" },
            new { value = "long", label = "7+ Nights" }
        };

        return Ok(new
        {
            sailingMonths,
            durationOptions
        });
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Cruise>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? departurePort = null,
        [FromQuery] string? city = null,
        [FromQuery] string? country = null,
        [FromQuery] string? destination = null,
        [FromQuery] string? destinationId = null,
        [FromQuery] string? sailingMonth = null,
        [FromQuery] string? duration = null,
        [FromQuery] string? category = null,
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
            var allowedModules = new[] { "cruise", "cruises" };
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }

        IQueryable<Cruise> query = _db.Cruises.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);
        if (brandAliases.Count > 0)
        {
            query = query.Where(c => brandAliases.Contains(c.BrandId));
        }

        var effDest = !string.IsNullOrWhiteSpace(destination) ? destination : (!string.IsNullOrWhiteSpace(city) ? city : destinationId);
        if (!string.IsNullOrWhiteSpace(effDest) && !effDest.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var ci = effDest.Trim().ToLower();
            query = query.Where(c => c.City.ToLower().Contains(ci) || c.Country.ToLower().Contains(ci) || c.DeparturePort.ToLower().Contains(ci) || c.Title.ToLower().Contains(ci));
        }

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var ctry = country.Trim().ToLower();
            query = query.Where(c => c.Country.ToLower().Contains(ctry));
        }

        if (!string.IsNullOrWhiteSpace(duration) && !duration.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var dur = duration.Trim().ToLower();
            if (dur == "short" || dur.Contains("2-3") || dur.Contains("3"))
            {
                query = query.Where(c => c.DurationNights <= 3);
            }
            else if (dur == "medium" || dur.Contains("4-6") || dur.Contains("5"))
            {
                query = query.Where(c => c.DurationNights >= 4 && c.DurationNights <= 6);
            }
            else if (dur == "long" || dur.Contains("7+") || dur.Contains("7"))
            {
                query = query.Where(c => c.DurationNights >= 7);
            }
        }

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cat = category.Trim().ToLower();
            query = query.Where(c => c.CruiseLine.ToLower().Contains(cat) || c.Title.ToLower().Contains(cat) || c.Subtitle.ToLower().Contains(cat));
        }

        if (minPrice.HasValue) query = query.Where(c => c.Price >= minPrice.Value);
        if (maxPrice.HasValue) query = query.Where(c => c.Price <= maxPrice.Value);

        query = sortBy?.ToLower() switch
        {
            "price_asc" => query.OrderBy(c => c.Price),
            "price_desc" => query.OrderByDescending(c => c.Price),
            "rating" => query.OrderByDescending(c => c.Rating),
            "reviews" => query.OrderByDescending(c => c.ReviewsCount),
            _ => query.OrderByDescending(c => c.Rating).ThenBy(c => c.Price)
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

        if (!string.IsNullOrWhiteSpace(departurePort) && !departurePort.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var p = departurePort.Trim().ToLower();
            results = results.Where(c =>
                (c.DeparturePort != null && c.DeparturePort.ToLower().Contains(p)) ||
                (c.PortsOfCall != null && c.PortsOfCall.Any(x => x != null && x.ToLower().Contains(p)))
            ).ToList();
        }

        if (limit.HasValue && limit.Value > 0)
        {
            results = results.Take(limit.Value).ToList();
        }

        foreach (var c in results)
        {
            c.PriceUnit = "person";
            PriceHelper.ValidatePrice(c.Price, c.Currency, c.DataIssues);
            foreach (var cb in c.CabinTypes)
            {
                cb.PriceUnit = "person";
                PriceHelper.ValidatePrice(cb.Price, cb.Currency, cb.DataIssues);
            }
        }

        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Cruise>> GetById(string id)
    {
        var cruise = await _db.Cruises.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id);
        if (cruise == null)
        {
            return NotFound(new { message = $"Cruise with id '{id}' was not found." });
        }
        return Ok(cruise);
    }

    [HttpGet("{id}/availability")]
    public async Task<ActionResult<object>> CheckAvailability(
        string id,
        [FromQuery] string? sailingDate,
        [FromQuery] string? cabinTypeId,
        [FromQuery] int adults = 2)
    {
        var cruise = await _db.Cruises.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id);
        if (cruise == null) return NotFound(new { message = $"Cruise '{id}' not found." });

        int safeAdults = Math.Max(1, adults);
        var cabin = cruise.CabinTypes.FirstOrDefault(cb => cb.Id == cabinTypeId || cb.Name.Equals(cabinTypeId, StringComparison.OrdinalIgnoreCase))
                    ?? cruise.CabinTypes.FirstOrDefault();

        decimal ratePerPerson = cabin?.PricePerPerson ?? cruise.Price;
        decimal totalPrice = ratePerPerson * safeAdults;

        return Ok(new
        {
            cruiseId = cruise.Id,
            title = cruise.Title,
            shipName = cruise.ShipName,
            departurePort = cruise.DeparturePort,
            duration = $"{cruise.DurationDays} Days / {cruise.DurationNights} Nights",
            selectedSailingDate = sailingDate ?? cruise.SailingDates.FirstOrDefault() ?? "Daily",
            selectedCabin = cabin?.Name ?? "Standard Cabin",
            pricePerPerson = ratePerPerson,
            adults = safeAdults,
            totalPrice,
            currency = cruise.Currency,
            isAvailable = true,
            availableCabins = 6,
            inclusions = cruise.Inclusions
        });
    }

    [HttpPost]
    public async Task<ActionResult<Cruise>> Create([FromBody] Cruise cruise)
    {
        if (string.IsNullOrWhiteSpace(cruise.Id))
        {
            cruise.Id = "cruise-" + Guid.NewGuid().ToString("N")[..8];
        }

        var exists = await _db.Cruises.AnyAsync(c => c.Id == cruise.Id);
        if (exists)
        {
            return Conflict(new { message = $"Cruise with id '{cruise.Id}' already exists." });
        }

        cruise.CreatedAt = DateTime.UtcNow;
        _db.Cruises.Add(cruise);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = cruise.Id }, cruise);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<Cruise>> Update(string id, [FromBody] Cruise updated)
    {
        var cruise = await _db.Cruises.FirstOrDefaultAsync(c => c.Id == id);
        if (cruise == null) return NotFound(new { message = $"Cruise '{id}' not found." });

        cruise.Title = updated.Title;
        cruise.Subtitle = updated.Subtitle;
        cruise.CruiseLine = updated.CruiseLine;
        cruise.ShipName = updated.ShipName;
        cruise.DeparturePort = updated.DeparturePort;
        cruise.City = updated.City;
        cruise.Country = updated.Country;
        cruise.DurationDays = updated.DurationDays;
        cruise.DurationNights = updated.DurationNights;
        cruise.Price = updated.Price;
        cruise.Currency = updated.Currency;
        cruise.Badge = updated.Badge;
        cruise.Rating = updated.Rating;
        cruise.ReviewsCount = updated.ReviewsCount;
        cruise.Images = updated.Images;
        cruise.PortsOfCall = updated.PortsOfCall;
        cruise.Inclusions = updated.Inclusions;
        cruise.Exclusions = updated.Exclusions;
        cruise.SailingDates = updated.SailingDates;
        cruise.CabinTypes = updated.CabinTypes;
        cruise.Itinerary = updated.Itinerary;

        await _db.SaveChangesAsync();
        return Ok(cruise);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var cruise = await _db.Cruises.FirstOrDefaultAsync(c => c.Id == id);
        if (cruise == null) return NotFound(new { message = $"Cruise '{id}' not found." });

        _db.Cruises.Remove(cruise);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

