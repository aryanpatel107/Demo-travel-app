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

    [HttpGet]
    public async Task<ActionResult<IEnumerable<HolidayPackage>>> GetAll(
        [FromQuery] string? destination = null,
        [FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        IQueryable<HolidayPackage> query = _db.HolidayPackages.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(targetBrand))
        {
            query = query.Where(p => p.BrandId == targetBrand);
        }

        if (!string.IsNullOrWhiteSpace(destination) && !destination.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var d = destination.Trim().ToLower();
            query = query.Where(p => p.Title.ToLower().Contains(d) || p.Subtitle.ToLower().Contains(d));
        }

        var results = await query.ToListAsync();
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<HolidayPackage>> GetById(string id)
    {
        var pkg = await _db.HolidayPackages.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
        if (pkg == null)
        {
            return NotFound(new { message = $"Holiday package with id '{id}' was not found." });
        }
        return Ok(pkg);
    }
}

