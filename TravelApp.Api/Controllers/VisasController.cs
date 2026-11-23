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
        [FromQuery] string? destination = null,
        [FromQuery] string? destinationId = null,
        [FromQuery] string? nationality = null,
        [FromQuery] string? livingCountry = null,
        [FromQuery] string? category = null,
        [FromQuery] string? brand = null,
        [FromQuery] string? sortBy = null,
        [FromQuery] int? limit = null,
        [FromQuery] int? page = null,
        [FromQuery] int? pageSize = null)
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

        var effectiveCountry = !string.IsNullOrWhiteSpace(destination) ? destination : (!string.IsNullOrWhiteSpace(country) ? country : destinationId);
        if (!string.IsNullOrWhiteSpace(effectiveCountry) && !effectiveCountry.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = effectiveCountry.Trim().ToLower();
            query = query.Where(v => v.Country.ToLower().Contains(c) || v.Title.ToLower().Contains(c) || v.Id.ToLower() == c);
        }

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cat = category.Trim().ToLower();
            query = query.Where(v => v.Title.ToLower().Contains(cat) || v.Description.ToLower().Contains(cat) || v.VisaTypes.Any(vt => vt.Name.ToLower().Contains(cat)));
        }

        query = sortBy?.ToLower() switch
        {
            "price_asc" => query.OrderBy(v => v.Price),
            "price_desc" => query.OrderByDescending(v => v.Price),
            _ => query.OrderByDescending(v => v.Rating)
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
        foreach (var v in results)
        {
            v.PriceUnit = "person";
            PriceHelper.ValidatePrice(v.Price, v.Currency, v.DataIssues);
            foreach (var vt in v.VisaTypes)
            {
                vt.PriceUnit = "person";
                PriceHelper.ValidatePrice(vt.Price, vt.Currency, vt.DataIssues);
            }
        }

        // Group duplicate visas of the same country into one card with a "N visa types" link
        var grouped = results
            .GroupBy(v => v.Country, StringComparer.OrdinalIgnoreCase)
            .Select(g =>
            {
                var rep = g.First();
                rep.VisaTypesCount = g.Sum(x => x.VisaTypes?.Count > 0 ? x.VisaTypes.Count : 1);
                return rep;
            })
            .ToList();

        return Ok(grouped);
    }

    [HttpGet("link-groups")]
    public async Task<ActionResult> GetLinkGroups()
    {
        var groups = await _db.ModuleLinkGroups
            .AsNoTracking()
            .Where(g => g.Module == "VISA")
            .OrderBy(g => g.Order)
            .Include(g => g.Links)
            .Select(g => new
            {
                id = g.Id,
                module = g.Module,
                title = g.GroupTitle,
                groupTitle = g.GroupTitle,
                order = g.Order,
                links = g.Links.OrderBy(l => l.Order).Select(l => new
                {
                    id = l.Id,
                    label = l.Label,
                    href = l.Href,
                    order = l.Order
                }).ToList()
            })
            .ToListAsync();
        return Ok(groups);
    }

    [HttpGet("comparison")]
    public ActionResult<object> GetComparison()
    {
        return Ok(new
        {
            title = "What Makes Our Visa Service Different?",
            subtitle = "Compare standard self-service applications with GujjuTours white-glove visa assistance",
            columns = new[] { "Features", "Self / Other Portals", "GujjuTours Dedicated Desk" },
            rows = new[]
            {
                new
                {
                    feature = "Document Pre-Verification",
                    standard = "Automated OCR or self-check (High rejection risk)",
                    ours = "100% Manual Consular Pre-Screening",
                    isHighlight = true
                },
                new
                {
                    feature = "Approval Success Rate",
                    standard = "85% - 90% industry average",
                    ours = "99.4% Verified Success Rate",
                    isHighlight = true
                },
                new
                {
                    feature = "Turnaround Time",
                    standard = "5 - 10 Business Days",
                    ours = "Express 24 - 48 Hours Processing Available",
                    isHighlight = false
                },
                new
                {
                    feature = "Support Channel",
                    standard = "Email ticketing (24-48h reply)",
                    ours = "Dedicated WhatsApp Visa Specialist 24/7",
                    isHighlight = true
                },
                new
                {
                    feature = "Rejection Support",
                    standard = "No fee refund, no re-file support",
                    ours = "Free re-application review & rejection shield",
                    isHighlight = false
                }
            }
        });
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
