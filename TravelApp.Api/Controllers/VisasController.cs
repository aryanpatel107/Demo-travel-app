using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VisasController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public VisasController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<VisaService>>> GetAll([FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        IQueryable<VisaService> query = _db.VisaServices.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(targetBrand))
        {
            query = query.Where(v => v.BrandId == targetBrand);
        }

        var results = await query.ToListAsync();
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<VisaService>> GetById(string id)
    {
        var visa = await _db.VisaServices.AsNoTracking().FirstOrDefaultAsync(v => v.Id == id || v.Country.ToLower() == id.ToLower());
        if (visa == null)
        {
            return NotFound(new { message = $"Visa service for '{id}' was not found." });
        }
        return Ok(visa);
    }
}

