using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HotelsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public HotelsController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Hotel>>> GetAll(
        [FromQuery] string? city = null,
        [FromQuery] string? starRating = null,
        [FromQuery] string? category = null,
        [FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        IQueryable<Hotel> query = _db.Hotels.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(targetBrand))
        {
            query = query.Where(h => h.BrandId == targetBrand);
        }

        if (!string.IsNullOrWhiteSpace(city) && !city.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = city.Trim().ToLower();
            query = query.Where(h => h.City.ToLower().Contains(c) || h.Country.ToLower().Contains(c));
        }

        if (!string.IsNullOrWhiteSpace(starRating) && !starRating.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(h => h.StarRating == starRating);
        }

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cat = category.Trim().ToLower();
            query = query.Where(h => h.PropertyCategory.ToLower().Contains(cat));
        }

        var results = await query.ToListAsync();
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Hotel>> GetById(string id)
    {
        var hotel = await _db.Hotels.AsNoTracking().FirstOrDefaultAsync(h => h.Id == id);
        if (hotel == null)
        {
            return NotFound(new { message = $"Hotel with id '{id}' was not found." });
        }
        return Ok(hotel);
    }
}

