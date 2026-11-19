using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RestaurantsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public RestaurantsController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<RestaurantItem>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? city = null,
        [FromQuery] string? country = null,
        [FromQuery] string? cuisine = null,
        [FromQuery] string? category = null,
        [FromQuery] string? brand = null,
        [FromQuery] int? limit = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        if (!string.IsNullOrWhiteSpace(module))
        {
            var allowedModules = new[] { "restaurant", "restaurants" };
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }


        IQueryable<RestaurantItem> query = _db.RestaurantItems.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);
        if (brandAliases.Count > 0)
        {
            query = query.Where(r => brandAliases.Contains(r.BrandId));
        }

        if (!string.IsNullOrWhiteSpace(city) && !city.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = city.Trim().ToLower();
            query = query.Where(r => r.City.ToLower().Contains(c) || r.Country.ToLower().Contains(c));
        }

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var ctry = country.Trim().ToLower();
            query = query.Where(r => r.Country.ToLower().Contains(ctry));
        }

        var cuisineFilter = !string.IsNullOrWhiteSpace(cuisine) ? cuisine : category;
        if (!string.IsNullOrWhiteSpace(cuisineFilter) && !cuisineFilter.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cu = cuisineFilter.Trim().ToLower();
            query = query.Where(r => r.Cuisine.ToLower().Contains(cu));
        }

        query = query.OrderByDescending(r => r.Rating);

        if (limit.HasValue && limit.Value > 0)
        {
            query = query.Take(limit.Value);
        }

        var results = await query.ToListAsync();
        foreach (var r in results)
        {
            r.PriceUnit = "dish";
            PriceHelper.ValidatePrice(r.Price, r.Currency, r.DataIssues);
        }
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<RestaurantItem>> GetById(string id)
    {
        var rest = await _db.RestaurantItems.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id);
        if (rest == null)
        {
            return NotFound(new { message = $"Restaurant with id '{id}' was not found." });
        }
        return Ok(rest);
    }

    [HttpPost]
    public async Task<ActionResult<RestaurantItem>> Create([FromBody] RestaurantItem rest)
    {
        if (string.IsNullOrWhiteSpace(rest.Id))
        {
            rest.Id = "rest-" + Guid.NewGuid().ToString("N")[..8];
        }

        var exists = await _db.RestaurantItems.AnyAsync(r => r.Id == rest.Id);
        if (exists)
        {
            return Conflict(new { message = $"Restaurant with id '{rest.Id}' already exists." });
        }

        rest.CreatedAt = DateTime.UtcNow;
        _db.RestaurantItems.Add(rest);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = rest.Id }, rest);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<RestaurantItem>> Update(string id, [FromBody] RestaurantItem updated)
    {
        var rest = await _db.RestaurantItems.FirstOrDefaultAsync(r => r.Id == id);
        if (rest == null) return NotFound(new { message = $"Restaurant '{id}' not found." });

        rest.Name = updated.Name;
        rest.Cuisine = updated.Cuisine;
        rest.City = updated.City;
        rest.Country = updated.Country;
        rest.PriceLevel = updated.PriceLevel;
        rest.Address = updated.Address;
        rest.OpeningHours = updated.OpeningHours;
        rest.Phone = updated.Phone;
        rest.Rating = updated.Rating;
        rest.ReviewsCount = updated.ReviewsCount;
        rest.Images = updated.Images;
        rest.MenuHighlights = updated.MenuHighlights;
        rest.Features = updated.Features;

        await _db.SaveChangesAsync();
        return Ok(rest);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var rest = await _db.RestaurantItems.FirstOrDefaultAsync(r => r.Id == id);
        if (rest == null) return NotFound(new { message = $"Restaurant '{id}' not found." });

        _db.RestaurantItems.Remove(rest);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
