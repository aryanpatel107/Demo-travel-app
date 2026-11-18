using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CarRentalsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public CarRentalsController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CarRental>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? city = null,
        [FromQuery] string? category = null,
        [FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand)
            ? brand.Trim().ToLower()
            : (_brandContext.CurrentBrandId ?? "travelpro");

        if (!string.IsNullOrWhiteSpace(module))
        {
            var allowedModules = new[] { "carrental", "car_rental", "car", "cars" };
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }


        IQueryable<CarRental> query = _db.CarRentals.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);
        if (brandAliases.Count > 0)
        {
            query = query.Where(c => brandAliases.Contains(c.BrandId));
        }

        if (!string.IsNullOrWhiteSpace(city) && !city.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = city.Trim().ToLower();
            query = query.Where(x => x.City.ToLower().Contains(c) || x.Country.ToLower().Contains(c) || x.Location.ToLower().Contains(c));
        }

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cat = category.Trim().ToLower();
            query = query.Where(x => x.Category.ToLower() == cat);
        }

        var results = await query.ToListAsync();
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<CarRental>> GetById(string id)
    {
        var car = await _db.CarRentals.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id);
        if (car == null)
        {
            return NotFound(new { message = $"Car rental with id '{id}' was not found." });
        }
        return Ok(car);
    }

    [HttpPost]
    public async Task<ActionResult<CarRental>> Create([FromBody] CarRental car)
    {
        if (string.IsNullOrWhiteSpace(car.Id))
        {
            car.Id = "car-" + Guid.NewGuid().ToString("N")[..8];
        }

        if (string.IsNullOrWhiteSpace(car.BrandId))
        {
            car.BrandId = _brandContext.CurrentBrandId ?? "travelpro";
        }

        _db.CarRentals.Add(car);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = car.Id }, car);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] CarRental updated)
    {
        var existing = await _db.CarRentals.FirstOrDefaultAsync(c => c.Id == id);
        if (existing == null)
        {
            return NotFound(new { message = $"Car rental with id '{id}' was not found." });
        }

        existing.Title = updated.Title;
        existing.Subtitle = updated.Subtitle;
        existing.Category = updated.Category;
        existing.City = updated.City;
        existing.Country = updated.Country;
        existing.Location = updated.Location;
        existing.Seats = updated.Seats;
        existing.Doors = updated.Doors;
        existing.LargeBags = updated.LargeBags;
        existing.SmallBags = updated.SmallBags;
        existing.Transmission = updated.Transmission;
        existing.FuelType = updated.FuelType;
        existing.HasAirConditioning = updated.HasAirConditioning;
        existing.Mileage = updated.Mileage;
        existing.PricePerDay = updated.PricePerDay;
        existing.Currency = updated.Currency;
        existing.Rating = updated.Rating;
        existing.ReviewsCount = updated.ReviewsCount;
        existing.Badge = updated.Badge;
        existing.CancellationPolicy = updated.CancellationPolicy;
        existing.SecurityDeposit = updated.SecurityDeposit;
        existing.MinimumAge = updated.MinimumAge;
        existing.Images = updated.Images;
        existing.Features = updated.Features;
        existing.Inclusions = updated.Inclusions;
        existing.Requirements = updated.Requirements;

        await _db.SaveChangesAsync();
        return Ok(existing);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var existing = await _db.CarRentals.FirstOrDefaultAsync(c => c.Id == id);
        if (existing == null)
        {
            return NotFound(new { message = $"Car rental with id '{id}' was not found." });
        }

        _db.CarRentals.Remove(existing);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

