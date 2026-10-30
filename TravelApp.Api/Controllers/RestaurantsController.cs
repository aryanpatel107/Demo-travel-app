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
        [FromQuery] string? city = null,
        [FromQuery] string? cuisine = null,
        [FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        IQueryable<RestaurantItem> query = _db.RestaurantItems.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(targetBrand))
        {
            query = query.Where(r => r.BrandId == targetBrand);
        }

        if (!string.IsNullOrWhiteSpace(city) && !city.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = city.Trim().ToLower();
            query = query.Where(r => r.City.ToLower().Contains(c) || r.Country.ToLower().Contains(c));
        }

        if (!string.IsNullOrWhiteSpace(cuisine) && !cuisine.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cuis = cuisine.Trim().ToLower();
            query = query.Where(r => r.Cuisine.ToLower().Contains(cuis));
        }

        var results = await query.ToListAsync();
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<RestaurantItem>> GetById(string id)
    {
        var restaurant = await _db.RestaurantItems.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id);
        if (restaurant == null)
        {
            return NotFound(new { message = $"Restaurant with id '{id}' was not found." });
        }
        return Ok(restaurant);
    }
}

