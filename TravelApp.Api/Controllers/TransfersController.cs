using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TransfersController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public TransfersController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TransferService>>> GetAll(
        [FromQuery] string? city = null,
        [FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        IQueryable<TransferService> query = _db.TransferServices.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(targetBrand))
        {
            query = query.Where(t => t.BrandId == targetBrand);
        }

        if (!string.IsNullOrWhiteSpace(city) && !city.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = city.Trim().ToLower();
            query = query.Where(t => t.City.ToLower().Contains(c) || t.Country.ToLower().Contains(c) || t.Route.ToLower().Contains(c));
        }

        var results = await query.ToListAsync();
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TransferService>> GetById(string id)
    {
        var transfer = await _db.TransferServices.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id);
        if (transfer == null)
        {
            return NotFound(new { message = $"Transfer service with id '{id}' was not found." });
        }
        return Ok(transfer);
    }
}

