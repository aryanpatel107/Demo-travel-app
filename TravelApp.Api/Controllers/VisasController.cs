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
    public async Task<ActionResult<IEnumerable<VisaService>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? country = null,
        [FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        if (!string.IsNullOrWhiteSpace(module))
        {
            var allowedModules = new[] { "visa", "visas" };
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }


        IQueryable<VisaService> query = _db.VisaServices.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);
        if (brandAliases.Count > 0)
        {
            query = query.Where(v => brandAliases.Contains(v.BrandId));
        }

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = country.Trim().ToLower();
            query = query.Where(v => v.Country.ToLower().Contains(c) || v.Title.ToLower().Contains(c));
        }

        var results = await query.OrderByDescending(v => v.Rating).ToListAsync();
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<VisaService>> GetById(string id)
    {
        var visa = await _db.VisaServices.AsNoTracking().FirstOrDefaultAsync(v => v.Id == id);
        if (visa == null)
        {
            return NotFound(new { message = $"Visa service with id '{id}' was not found." });
        }
        return Ok(visa);
    }

    [HttpPost]
    public async Task<ActionResult<VisaService>> Create([FromBody] VisaService visa)
    {
        if (string.IsNullOrWhiteSpace(visa.Id))
        {
            visa.Id = "visa-" + Guid.NewGuid().ToString("N")[..8];
        }

        var exists = await _db.VisaServices.AnyAsync(v => v.Id == visa.Id);
        if (exists)
        {
            return Conflict(new { message = $"Visa with id '{visa.Id}' already exists." });
        }

        visa.CreatedAt = DateTime.UtcNow;
        _db.VisaServices.Add(visa);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = visa.Id }, visa);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<VisaService>> Update(string id, [FromBody] VisaService updated)
    {
        var visa = await _db.VisaServices.FirstOrDefaultAsync(v => v.Id == id);
        if (visa == null) return NotFound(new { message = $"Visa '{id}' not found." });

        visa.Country = updated.Country;
        visa.Title = updated.Title;
        visa.Description = updated.Description;
        visa.HeroImage = updated.HeroImage;
        visa.Rating = updated.Rating;
        visa.SuccessRate = updated.SuccessRate;
        visa.VisaTypes = updated.VisaTypes;
        visa.DocumentsRequired = updated.DocumentsRequired;
        visa.Faqs = updated.Faqs;

        await _db.SaveChangesAsync();
        return Ok(visa);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var visa = await _db.VisaServices.FirstOrDefaultAsync(v => v.Id == id);
        if (visa == null) return NotFound(new { message = $"Visa '{id}' not found." });

        _db.VisaServices.Remove(visa);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
