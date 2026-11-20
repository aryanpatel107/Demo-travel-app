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

    [HttpGet("/api/vehicles")]
    [HttpGet("vehicles")]
    public async Task<ActionResult<IEnumerable<TransferVehicleMaster>>> GetVehicles([FromQuery] string? category = null)
    {
        IQueryable<TransferVehicleMaster> query = _db.Vehicles.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cat = category.Trim().ToLower();
            query = query.Where(v => v.Category.ToLower().Contains(cat) || v.Name.ToLower().Contains(cat));
        }

        var list = await query.ToListAsync();
        foreach (var v in list)
        {
            v.PriceUnit = "vehicle";
            PriceHelper.ValidatePrice(v.Price, v.Currency, v.DataIssues);
        }
        return Ok(list);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TransferService>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? city = null,
        [FromQuery] string? country = null,
        [FromQuery] string? category = null,
        [FromQuery] string? from = null,
        [FromQuery] string? pickup = null,
        [FromQuery] string? pickupId = null,
        [FromQuery] string? to = null,
        [FromQuery] string? dropoff = null,
        [FromQuery] string? dropoffId = null,
        [FromQuery] string? date = null,
        [FromQuery] string? time = null,
        [FromQuery] string? route = null,
        [FromQuery] string? brand = null,
        [FromQuery] int? limit = null,
        [FromQuery] int? page = null,
        [FromQuery] int? pageSize = null,
        [FromQuery] string? sortBy = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        if (!string.IsNullOrWhiteSpace(module))
        {
            var allowedModules = new[] { "transfer", "transfers" };
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }

        IQueryable<TransferService> query = _db.TransferServices.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);
        if (brandAliases.Count > 0)
        {
            query = query.Where(t => brandAliases.Contains(t.BrandId));
        }

        if (!string.IsNullOrWhiteSpace(city) && !city.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = city.Trim().ToLower();
            query = query.Where(t => t.City.ToLower().Contains(c) || t.Country.ToLower().Contains(c));
        }

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var ctry = country.Trim().ToLower();
            query = query.Where(t => t.Country.ToLower().Contains(ctry));
        }

        var effectiveFrom = !string.IsNullOrWhiteSpace(pickup) ? pickup : (!string.IsNullOrWhiteSpace(from) ? from : pickupId);
        if (!string.IsNullOrWhiteSpace(effectiveFrom) && !effectiveFrom.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var f = effectiveFrom.Trim().ToLower();
            if (f.StartsWith("apt-")) f = f.Substring(4);
            if (f.StartsWith("city-")) f = f.Substring(5).Split('-')[0];
            query = query.Where(t => t.Route.ToLower().Contains(f) || t.Title.ToLower().Contains(f) || t.City.ToLower().Contains(f));
        }

        var effectiveTo = !string.IsNullOrWhiteSpace(dropoff) ? dropoff : (!string.IsNullOrWhiteSpace(to) ? to : dropoffId);
        if (!string.IsNullOrWhiteSpace(effectiveTo) && !effectiveTo.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var targetTo = effectiveTo.Trim().ToLower();
            if (targetTo.StartsWith("apt-")) targetTo = targetTo.Substring(4);
            if (targetTo.StartsWith("city-")) targetTo = targetTo.Substring(5).Split('-')[0];
            query = query.Where(t => t.Route.ToLower().Contains(targetTo) || t.Title.ToLower().Contains(targetTo) || t.City.ToLower().Contains(targetTo));
        }

        if (!string.IsNullOrWhiteSpace(route) && !route.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var r = route.Trim().ToLower();
            query = query.Where(t => t.Route.ToLower().Contains(r) || t.Title.ToLower().Contains(r));
        }

        query = sortBy?.ToLower() switch
        {
            "rating" => query.OrderByDescending(t => t.Rating),
            "reviews" => query.OrderByDescending(t => t.ReviewsCount),
            _ => query.OrderByDescending(t => t.Rating)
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

        if (!string.IsNullOrWhiteSpace(effectiveFrom) && !effectiveFrom.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var f = effectiveFrom.Trim().ToLower();
            if (f.StartsWith("apt-")) f = f.Substring(4);
            if (f.StartsWith("city-")) f = f.Substring(5).Split('-')[0];
            results = results.Where(t =>
                (t.From != null && ((t.From.Name != null && t.From.Name.ToLower().Contains(f)) || (t.From.City != null && t.From.City.ToLower().Contains(f)))) ||
                (t.Route != null && t.Route.ToLower().Contains(f)) ||
                (t.Title != null && t.Title.ToLower().Contains(f)) ||
                (t.City != null && t.City.ToLower().Contains(f))
            ).ToList();
        }

        if (!string.IsNullOrWhiteSpace(effectiveTo) && !effectiveTo.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var targetTo = effectiveTo.Trim().ToLower();
            if (targetTo.StartsWith("apt-")) targetTo = targetTo.Substring(4);
            if (targetTo.StartsWith("city-")) targetTo = targetTo.Substring(5).Split('-')[0];
            results = results.Where(t =>
                (t.To != null && ((t.To.Name != null && t.To.Name.ToLower().Contains(targetTo)) || (t.To.City != null && t.To.City.ToLower().Contains(targetTo)))) ||
                (t.Route != null && t.Route.ToLower().Contains(targetTo)) ||
                (t.Title != null && t.Title.ToLower().Contains(targetTo)) ||
                (t.City != null && t.City.ToLower().Contains(targetTo))
            ).ToList();
        }

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cat = category.Trim().ToLower();
            results = results.Where(t => t.VehicleTypes.Any(v => v.Category.ToLower().Contains(cat))).ToList();
        }

        foreach (var t in results)
        {
            t.PriceUnit = "vehicle";
            PriceHelper.ValidatePrice(t.Price, t.Currency, t.DataIssues);
            foreach (var v in t.VehicleTypes)
            {
                v.PriceUnit = "vehicle";
                PriceHelper.ValidatePrice(v.Price, v.Currency, v.DataIssues);
            }
        }
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TransferService>> GetById(string id)
    {
        var trf = await _db.TransferServices.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id);
        if (trf == null)
        {
            return NotFound(new { message = $"Transfer service with id '{id}' was not found." });
        }
        return Ok(trf);
    }

    [HttpGet("{id}/quote")]
    public async Task<ActionResult<object>> GetQuote(string id, [FromQuery] string? vehicleId, [FromQuery] int passengers = 2)
    {
        var trf = await _db.TransferServices.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id);
        if (trf == null) return NotFound(new { message = $"Transfer service '{id}' not found." });

        var vehicle = trf.VehicleTypes.FirstOrDefault(v => v.Id == vehicleId || v.VehicleModel.Equals(vehicleId, StringComparison.OrdinalIgnoreCase))
                      ?? trf.VehicleTypes.FirstOrDefault();

        if (vehicle == null) return BadRequest(new { message = "No vehicle configuration found." });

        return Ok(new
        {
            transferId = trf.Id,
            title = trf.Title,
            route = trf.Route,
            city = trf.City,
            vehicleModel = vehicle.VehicleModel,
            category = vehicle.Category,
            maxPax = vehicle.MaxPax,
            maxBags = vehicle.MaxBags,
            price = vehicle.Price,
            currency = vehicle.Currency,
            luggageRules = trf.LuggageRules,
            cancellationPolicy = trf.CancellationPolicy,
            isAvailable = true
        });
    }

    [HttpPost]
    public async Task<ActionResult<TransferService>> Create([FromBody] TransferService trf)
    {
        if (string.IsNullOrWhiteSpace(trf.Id))
        {
            trf.Id = "trf-" + Guid.NewGuid().ToString("N")[..8];
        }

        var exists = await _db.TransferServices.AnyAsync(t => t.Id == trf.Id);
        if (exists)
        {
            return Conflict(new { message = $"Transfer service with id '{trf.Id}' already exists." });
        }

        trf.CreatedAt = DateTime.UtcNow;
        _db.TransferServices.Add(trf);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = trf.Id }, trf);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<TransferService>> Update(string id, [FromBody] TransferService updated)
    {
        var trf = await _db.TransferServices.FirstOrDefaultAsync(t => t.Id == id);
        if (trf == null) return NotFound(new { message = $"Transfer service '{id}' not found." });

        trf.Title = updated.Title;
        trf.Route = updated.Route;
        trf.City = updated.City;
        trf.Country = updated.Country;
        trf.LuggageRules = updated.LuggageRules;
        trf.CancellationPolicy = updated.CancellationPolicy;
        trf.Rating = updated.Rating;
        trf.ReviewsCount = updated.ReviewsCount;
        trf.Images = updated.Images;
        trf.VehicleTypes = updated.VehicleTypes;

        await _db.SaveChangesAsync();
        return Ok(trf);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var trf = await _db.TransferServices.FirstOrDefaultAsync(t => t.Id == id);
        if (trf == null) return NotFound(new { message = $"Transfer service '{id}' not found." });

        _db.TransferServices.Remove(trf);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
