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

    [HttpGet]
    public async Task<ActionResult<IEnumerable<FlightOffer>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? origin = null,
        [FromQuery] string? destination = null,
        [FromQuery] string? cabinClass = null,
        [FromQuery] string? brand = null,
        [FromQuery] decimal? minPrice = null,
        [FromQuery] decimal? maxPrice = null,
        [FromQuery] string? sortBy = null)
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

        if (!string.IsNullOrWhiteSpace(origin) && !origin.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var o = origin.Trim().ToLower();
            query = query.Where(f => f.OriginCity.ToLower().Contains(o) || f.OriginAirport.ToLower().Contains(o));
        }

        if (!string.IsNullOrWhiteSpace(destination) && !destination.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var d = destination.Trim().ToLower();
            query = query.Where(f => f.DestinationCity.ToLower().Contains(d) || f.DestinationAirport.ToLower().Contains(d));
        }

        if (!string.IsNullOrWhiteSpace(cabinClass) && !cabinClass.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = cabinClass.Trim().ToLower();
            query = query.Where(f => f.CabinClass.ToLower() == c);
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

        var results = await query.ToListAsync();
        return Ok(results);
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

