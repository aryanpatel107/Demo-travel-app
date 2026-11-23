using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FlightsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public FlightsController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet("facets")]
    public async Task<ActionResult<object>> GetFacets()
    {
        var flights = await _db.FlightOffers.AsNoTracking().ToListAsync();
        var airlines = flights
            .Where(f => !string.IsNullOrWhiteSpace(f.Airline))
            .GroupBy(f => f.Airline.Trim(), StringComparer.OrdinalIgnoreCase)
            .Select(g => new
            {
                value = g.Key,
                label = g.Key,
                count = g.Count()
            })
            .OrderByDescending(x => x.count)
            .ToList();

        var cabinClasses = new[]
        {
            new { value = "Economy", label = "Economy" },
            new { value = "Premium Economy", label = "Premium Economy" },
            new { value = "Business", label = "Business Class" },
            new { value = "First", label = "First Class" }
        };

        return Ok(new
        {
            airlines,
            cabinClasses
        });
    }

    [HttpGet("airlines")]
    public async Task<ActionResult<IEnumerable<object>>> GetAirlines()
    {
        var flights = await _db.FlightOffers.AsNoTracking().ToListAsync();
        var airlines = flights
            .Where(f => !string.IsNullOrWhiteSpace(f.Airline))
            .GroupBy(f => f.Airline.Trim(), StringComparer.OrdinalIgnoreCase)
            .Select(g => new
            {
                value = g.Key,
                label = g.Key,
                count = g.Count()
            })
            .OrderByDescending(x => x.count)
            .ToList();

        return Ok(airlines);
    }

    [HttpGet("cabins")]
    public ActionResult<IEnumerable<object>> GetCabins()
    {
        var cabinClasses = new[]
        {
            new { value = "Economy", label = "Economy" },
            new { value = "Premium Economy", label = "Premium Economy" },
            new { value = "Business", label = "Business Class" },
            new { value = "First", label = "First Class" }
        };

        return Ok(cabinClasses);
    }

    private static readonly List<string> DomesticCities = new()
    {
        "Ahmedabad", "Mumbai", "Delhi", "Bengaluru", "Bangalore", "Kolkata", "Chennai", "Jaipur", "Goa", "Pune", "Hyderabad", "Kochi", "Srinagar"
    };

    [HttpGet]
    public async Task<ActionResult<IEnumerable<FlightOffer>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? origin = null,
        [FromQuery] string? originId = null,
        [FromQuery] string? destination = null,
        [FromQuery] string? destinationId = null,
        [FromQuery] string? dates_start = null,
        [FromQuery] string? dates_end = null,
        [FromQuery] string? departureDate = null,
        [FromQuery] string? returnDate = null,
        [FromQuery] string? cabinClass = null,
        [FromQuery] string? cabin = null,
        [FromQuery] string? passengers = null,
        [FromQuery] string? airlines = null,
        [FromQuery] string? brand = null,
        [FromQuery] decimal? minPrice = null,
        [FromQuery] decimal? maxPrice = null,
        [FromQuery] string? sortBy = null,
        [FromQuery] bool? isDomestic = null,
        [FromQuery] int? limit = null,
        [FromQuery] int? page = null,
        [FromQuery] int? pageSize = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        if (!string.IsNullOrWhiteSpace(module))
        {
            var allowedModules = new[] { "flight", "flights" };
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }

        IQueryable<FlightOffer> query = _db.FlightOffers.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);
        if (brandAliases.Count > 0)
        {
            query = query.Where(f => brandAliases.Contains(f.BrandId));
        }

        var effOrigin = !string.IsNullOrWhiteSpace(origin) ? origin : originId;
        if (!string.IsNullOrWhiteSpace(effOrigin) && !effOrigin.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var o = effOrigin.Trim().ToLower();
            if (o.StartsWith("apt-")) o = o.Substring(4);
            if (o.StartsWith("city-")) o = o.Substring(5).Split('-')[0];
            query = query.Where(f => f.OriginCity.ToLower().Contains(o) || f.OriginAirport.ToLower().Contains(o));
        }

        var effDest = !string.IsNullOrWhiteSpace(destination) ? destination : destinationId;
        if (!string.IsNullOrWhiteSpace(effDest) && !effDest.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var d = effDest.Trim().ToLower();
            if (d.StartsWith("apt-")) d = d.Substring(4);
            if (d.StartsWith("city-")) d = d.Substring(5).Split('-')[0];
            query = query.Where(f => f.DestinationCity.ToLower().Contains(d) || f.DestinationAirport.ToLower().Contains(d));
        }

        var effCabin = !string.IsNullOrWhiteSpace(cabin) ? cabin : cabinClass;
        if (!string.IsNullOrWhiteSpace(effCabin) && !effCabin.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = effCabin.Trim().ToLower();
            query = query.Where(f => f.CabinClass.ToLower() == c || f.CabinClass.ToLower().Contains(c));
        }

        if (!string.IsNullOrWhiteSpace(airlines) && !airlines.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var airlineTokens = airlines.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            if (airlineTokens.Length > 0)
            {
                query = query.Where(f => airlineTokens.Any(a => f.Airline.ToLower().Contains(a.ToLower())));
            }
        }

        if (minPrice.HasValue) query = query.Where(f => f.Price >= minPrice.Value);
        if (maxPrice.HasValue) query = query.Where(f => f.Price <= maxPrice.Value);

        query = sortBy?.ToLower() switch
        {
            "price_asc" => query.OrderBy(f => f.Price),
            "price_desc" => query.OrderByDescending(f => f.Price),
            "airline" => query.OrderBy(f => f.Airline),
            _ => query.OrderBy(f => f.Price)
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

        if (isDomestic.HasValue)
        {
            if (isDomestic.Value)
            {
                results = results.Where(f => DomesticCities.Any(c => c.Equals(f.OriginCity, StringComparison.OrdinalIgnoreCase)) &&
                                             DomesticCities.Any(c => c.Equals(f.DestinationCity, StringComparison.OrdinalIgnoreCase))).ToList();
            }
            else
            {
                results = results.Where(f => !DomesticCities.Any(c => c.Equals(f.OriginCity, StringComparison.OrdinalIgnoreCase)) ||
                                             !DomesticCities.Any(c => c.Equals(f.DestinationCity, StringComparison.OrdinalIgnoreCase))).ToList();
            }
        }

        if (limit.HasValue && limit.Value > 0)
        {
            results = results.Take(limit.Value).ToList();
        }

        foreach (var f in results)
        {
            f.PriceUnit = "person";
            PriceHelper.ValidatePrice(f.Price, f.Currency, f.DataIssues);
        }

        return Ok(results);
    }

    [HttpGet("route-groups")]
    public async Task<ActionResult<IEnumerable<object>>> GetRouteGroups([FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");
        IQueryable<FlightOffer> query = _db.FlightOffers.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);
        if (brandAliases.Count > 0)
        {
            query = query.Where(f => brandAliases.Contains(f.BrandId));
        }

        var flights = await query.ToListAsync();

        var routeGroups = flights
            .GroupBy(f => new { f.OriginCity, f.OriginAirport })
            .Select(og => new
            {
                originCity = og.Key.OriginCity,
                originAirport = og.Key.OriginAirport,
                routes = og.GroupBy(f => new { f.DestinationCity, f.DestinationAirport })
                    .Select(dg => new
                    {
                        destinationCity = dg.Key.DestinationCity,
                        destinationAirport = dg.Key.DestinationAirport,
                        startingPrice = dg.Min(f => f.Price),
                        currency = dg.FirstOrDefault()?.Currency ?? "INR",
                        priceUnit = "person",
                        flightCount = dg.Count(),
                        isDirect = dg.Any(f => f.Stops.Equals("Non-Stop", StringComparison.OrdinalIgnoreCase)),
                        airlines = dg.Select(f => f.Airline).Distinct().ToList()
                    })
                    .OrderBy(r => r.startingPrice)
                    .ToList()
            })
            .OrderBy(g => g.originCity)
            .ToList();

        return Ok(routeGroups);
    }

    [HttpGet("recent-searches")]
    public ActionResult<IEnumerable<object>> GetRecentSearches()
    {
        // Fresh session: returns empty list so RecentSearches is hidden per Prompt 6 ("recent searches (hidden if empty)")
        return Ok(Array.Empty<object>());
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<FlightOffer>> GetById(string id)
    {
        var flight = await _db.FlightOffers.AsNoTracking().FirstOrDefaultAsync(f => f.Id == id);
        if (flight == null)
        {
            return NotFound(new { message = $"Flight offer with id '{id}' was not found." });
        }
        return Ok(flight);
    }

    [HttpGet("{id}/availability")]
    public async Task<ActionResult<object>> CheckAvailability(string id, [FromQuery] int passengers = 1)
    {
        var flight = await _db.FlightOffers.AsNoTracking().FirstOrDefaultAsync(f => f.Id == id);
        if (flight == null) return NotFound(new { message = $"Flight '{id}' not found." });

        int safePax = Math.Max(1, passengers);
        bool hasSeats = flight.AvailableSeats >= safePax;
        decimal totalPrice = flight.Price * safePax;

        return Ok(new
        {
            flightId = flight.Id,
            airline = flight.Airline,
            flightNumber = flight.FlightNumber,
            origin = flight.OriginCity,
            destination = flight.DestinationCity,
            departureTime = flight.DepartureTime,
            arrivalTime = flight.ArrivalTime,
            cabinClass = flight.CabinClass,
            pricePerSeat = flight.Price,
            passengers = safePax,
            totalPrice,
            currency = flight.Currency,
            isAvailable = hasSeats,
            availableSeats = flight.AvailableSeats,
            baggageAllowance = flight.BaggageAllowance,
            mealIncluded = flight.MealIncluded
        });
    }

    [HttpPost]
    public async Task<ActionResult<FlightOffer>> Create([FromBody] FlightOffer flight)
    {
        if (string.IsNullOrWhiteSpace(flight.Id))
        {
            flight.Id = "flt-" + Guid.NewGuid().ToString("N")[..8];
        }

        var exists = await _db.FlightOffers.AnyAsync(f => f.Id == flight.Id);
        if (exists)
        {
            return Conflict(new { message = $"Flight with id '{flight.Id}' already exists." });
        }

        flight.CreatedAt = DateTime.UtcNow;
        _db.FlightOffers.Add(flight);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = flight.Id }, flight);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<FlightOffer>> Update(string id, [FromBody] FlightOffer updated)
    {
        var flight = await _db.FlightOffers.FirstOrDefaultAsync(f => f.Id == id);
        if (flight == null) return NotFound(new { message = $"Flight '{id}' not found." });

        flight.Airline = updated.Airline;
        flight.FlightNumber = updated.FlightNumber;
        flight.OriginCity = updated.OriginCity;
        flight.DestinationCity = updated.DestinationCity;
        flight.OriginAirport = updated.OriginAirport;
        flight.DestinationAirport = updated.DestinationAirport;
        flight.DepartureTime = updated.DepartureTime;
        flight.ArrivalTime = updated.ArrivalTime;
        flight.Duration = updated.Duration;
        flight.Stops = updated.Stops;
        flight.CabinClass = updated.CabinClass;
        flight.Price = updated.Price;
        flight.Currency = updated.Currency;
        flight.BaggageAllowance = updated.BaggageAllowance;
        flight.MealIncluded = updated.MealIncluded;
        flight.AvailableSeats = updated.AvailableSeats;
        flight.AirlineLogo = updated.AirlineLogo;
        flight.Inclusions = updated.Inclusions;

        await _db.SaveChangesAsync();
        return Ok(flight);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var flight = await _db.FlightOffers.FirstOrDefaultAsync(f => f.Id == id);
        if (flight == null) return NotFound(new { message = $"Flight '{id}' not found." });

        _db.FlightOffers.Remove(flight);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

