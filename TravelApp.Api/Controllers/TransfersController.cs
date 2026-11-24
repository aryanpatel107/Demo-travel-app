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

    [HttpGet("vehicle-classes")]
    public async Task<ActionResult<IEnumerable<object>>> GetVehicleClasses()
    {
        var list = await _db.Vehicles.AsNoTracking().Take(7).ToListAsync();
        var results = list.Select(v => new
        {
            id = v.Id,
            name = v.Name,
            category = v.Category,
            seats = v.Seats,
            luggage = v.Luggage,
            ac = v.Ac,
            image = v.Image,
            fromPrice = v.MinimumFare > 0 ? v.MinimumFare : v.Price,
            price = v.MinimumFare > 0 ? v.MinimumFare : v.Price,
            currency = v.Currency ?? "INR",
            priceUnit = "vehicle",
            href = $"/transfers?category={Uri.EscapeDataString(v.Category)}"
        });
        return Ok(results);
    }

    [HttpGet("routes")]
    public async Task<ActionResult<object>> GetTransferRoutes(
        [FromQuery] string? country = null,
        [FromQuery] string? city = null,
        [FromQuery] int? limit = null,
        [FromQuery] string? sort = null)
    {
        var allServices = await _db.TransferServices.AsNoTracking().ToListAsync();

        var countryGroups = allServices
            .Where(s => !string.IsNullOrWhiteSpace(s.Country))
            .GroupBy(s => s.Country, StringComparer.OrdinalIgnoreCase)
            .Where(g => g.Count() >= 3)
            .ToList();

        var cityGroups = allServices
            .Where(s => !string.IsNullOrWhiteSpace(s.City))
            .GroupBy(s => s.City, StringComparer.OrdinalIgnoreCase)
            .Where(g => g.Count() >= 3)
            .ToList();

        var tabs = new List<object>
        {
            new { id = "all", label = "All Routes", type = "all", value = "all", count = allServices.Count }
        };

        foreach (var cg in countryGroups)
        {
            tabs.Add(new { id = cg.Key.ToLowerInvariant(), label = cg.Key, type = "country", value = cg.Key, count = cg.Count() });
        }
        foreach (var cg in cityGroups)
        {
            if (!tabs.Any(t => string.Equals((t as dynamic)?.label, cg.Key, StringComparison.OrdinalIgnoreCase)))
            {
                tabs.Add(new { id = cg.Key.ToLowerInvariant(), label = cg.Key, type = "city", value = cg.Key, count = cg.Count() });
            }
        }

        var filtered = allServices.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            filtered = filtered.Where(t => string.Equals(t.Country, country.Trim(), StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(city) && !city.Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            filtered = filtered.Where(t => string.Equals(t.City, city.Trim(), StringComparison.OrdinalIgnoreCase));
        }

        filtered = sort?.ToLowerInvariant() switch
        {
            "popular" => filtered.OrderByDescending(t => t.Rating).ThenByDescending(t => t.ReviewsCount),
            "price_asc" => filtered.OrderBy(t => t.Price),
            "price_desc" => filtered.OrderByDescending(t => t.Price),
            _ => filtered.OrderByDescending(t => t.Rating).ThenByDescending(t => t.ReviewsCount)
        };

        var totalMatching = filtered.Count();

        if (limit.HasValue && limit.Value > 0)
        {
            filtered = filtered.Take(limit.Value);
        }

        var routeResults = filtered.Select(t =>
        {
            var (pickupShort, dropShort) = ComputeShortNames(t);

            // Effective price & currency in INR
            decimal effPrice = t.Price;
            string effCurrency = (t.Currency ?? "INR").ToUpperInvariant();
            if (effPrice <= 0 && t.VehicleTypes != null && t.VehicleTypes.Any())
            {
                var minVeh = t.VehicleTypes.Where(v => v.Price > 0).OrderBy(v => v.Price).FirstOrDefault();
                if (minVeh != null)
                {
                    effPrice = minVeh.Price;
                    effCurrency = (minVeh.Currency ?? "INR").ToUpperInvariant();
                }
            }

            if (effCurrency == "USD" && effPrice > 0)
            {
                effPrice = Math.Round(effPrice * 83m, 0);
            }
            else if (effCurrency == "AED" && effPrice > 0)
            {
                effPrice = Math.Round(effPrice * 22.5m, 0);
            }
            else if (effPrice <= 0)
            {
                effPrice = 1800m;
            }

            return new
            {
                id = t.Id,
                title = $"{pickupShort} -> {dropShort}",
                pickupShort,
                dropShort,
                fromIata = t.From?.Code ?? (pickupShort.Contains("(") ? pickupShort.Split('(')[1].Replace(")", "").Trim() : ""),
                toIata = t.To?.Code ?? "",
                iata = t.From?.Code ?? t.To?.Code ?? "",
                city = t.City,
                country = t.Country,
                distanceKm = t.DistanceKm > 0 ? t.DistanceKm : 35,
                durationMinutes = t.DurationMinutes > 0 ? t.DurationMinutes : 45,
                distance = !string.IsNullOrWhiteSpace(t.Distance) ? t.Distance : $"{t.DistanceKm} km",
                duration = !string.IsNullOrWhiteSpace(t.Duration) ? t.Duration : (t.DurationMinutes > 0 ? $"{t.DurationMinutes / 60}h {t.DurationMinutes % 60}m" : ""),
                fromPrice = effPrice,
                price = effPrice,
                currency = "INR",
                routeImage = (string?)null // missing in DB, reported in BLOCKED list
            };
        }).ToList();

        return Ok(new
        {
            tabs,
            total = totalMatching,
            items = routeResults
        });
    }

    private static (string pickupShort, string dropShort) ComputeShortNames(TransferService t)
    {
        string pShort = "";
        string dShort = "";

        if (t.From != null && !string.IsNullOrWhiteSpace(t.From.City))
        {
            pShort = !string.IsNullOrWhiteSpace(t.From.Code) ? $"{t.From.City} ({t.From.Code})" : t.From.City;
        }

        if (t.To != null && !string.IsNullOrWhiteSpace(t.To.Name))
        {
            dShort = t.To.Name;
        }

        if (string.IsNullOrWhiteSpace(pShort) || string.IsNullOrWhiteSpace(dShort) || dShort.Equals("Dropoff", StringComparison.OrdinalIgnoreCase))
        {
            var title = t.Title ?? "";
            if (title.Contains(" to ", StringComparison.OrdinalIgnoreCase))
            {
                var parts = System.Text.RegularExpressions.Regex.Split(title, @"\s+to\s+", System.Text.RegularExpressions.RegexOptions.IgnoreCase);
                if (string.IsNullOrWhiteSpace(pShort) && parts.Length > 0)
                {
                    pShort = parts[0].Replace("International", "").Replace("Private Transfer", "").Trim();
                }
                if (parts.Length > 1)
                {
                    dShort = parts[1].Replace("Private Transfer", "").Replace("Luxury Resorts", "Resorts").Replace("Private Chauffeur", "").Trim();
                }
            }
        }

        if (string.IsNullOrWhiteSpace(pShort)) pShort = t.City ?? "Pickup";
        if (string.IsNullOrWhiteSpace(dShort)) dShort = t.City ?? "Dropoff";

        pShort = pShort.Replace("Sardar Vallabhbhai Patel International Airport", "Ahmedabad Airport")
                       .Replace("Sardar Vallabhbhai Patel Airport", "Ahmedabad Airport")
                       .Replace("Indira Gandhi International Airport", "Delhi Airport")
                       .Replace("Chhatrapati Shivaji Maharaj International Airport", "Mumbai Airport")
                       .Replace("Chhatrapati Shivaji Maharaj Airport", "Mumbai Airport")
                       .Replace("Cochin International Airport", "Cochin Airport")
                       .Replace("Jaipur International Airport", "Jaipur Airport")
                       .Replace("Ngurah Rai International Airport", "Bali Airport")
                       .Replace("Suvarnabhumi International Airport", "Bangkok Airport")
                       .Replace("Singapore Changi International Airport", "Changi Airport")
                       .Replace("Dubai International Airport", "Dubai Airport");

        if (dShort.Contains("Statue of Unity", StringComparison.OrdinalIgnoreCase)) dShort = "Statue of Unity";
        else if (dShort.Contains("Munnar", StringComparison.OrdinalIgnoreCase)) dShort = "Munnar";
        else if (dShort.Contains("Taj", StringComparison.OrdinalIgnoreCase) || dShort.Contains("Agra", StringComparison.OrdinalIgnoreCase)) dShort = "Agra Taj Mahal";
        else if (dShort.Contains("Downtown", StringComparison.OrdinalIgnoreCase)) dShort = "Downtown Dubai";
        else if (dShort.Contains("Abu Dhabi", StringComparison.OrdinalIgnoreCase)) dShort = "Abu Dhabi";
        else if (dShort.Contains("Candolim", StringComparison.OrdinalIgnoreCase) || dShort.Contains("Beach", StringComparison.OrdinalIgnoreCase)) dShort = "Candolim Beach";
        else if (dShort.Contains("Amer", StringComparison.OrdinalIgnoreCase)) dShort = "Amer Fort";
        else if (dShort.Contains("Hinjewadi", StringComparison.OrdinalIgnoreCase) || dShort.Contains("Pune", StringComparison.OrdinalIgnoreCase)) dShort = "Pune";
        else if (dShort.Contains("Dwarka", StringComparison.OrdinalIgnoreCase) || dShort.Contains("Somnath", StringComparison.OrdinalIgnoreCase)) dShort = "Dwarka & Somnath";
        else if (dShort.Contains("Ubud", StringComparison.OrdinalIgnoreCase)) dShort = "Ubud";
        else if (dShort.Contains("Pattaya", StringComparison.OrdinalIgnoreCase)) dShort = "Pattaya";
        else if (dShort.Contains("Sentosa", StringComparison.OrdinalIgnoreCase) || dShort.Contains("Marina", StringComparison.OrdinalIgnoreCase)) dShort = "Sentosa & Marina";
        else if (dShort.Contains("Datai", StringComparison.OrdinalIgnoreCase) || dShort.Contains("Tanjung Rhu", StringComparison.OrdinalIgnoreCase)) dShort = "Datai & Tanjung Rhu";
        else if (dShort.Contains("Kuala Lumpur", StringComparison.OrdinalIgnoreCase)) dShort = "Kuala Lumpur City";
        else if (dShort.Contains("Seminyak", StringComparison.OrdinalIgnoreCase)) dShort = "Seminyak & Canggu";
        else if (dShort.Contains("Cenang", StringComparison.OrdinalIgnoreCase)) dShort = "Pantai Cenang";

        if (dShort.Length > 28)
        {
            dShort = dShort.Substring(0, 25).Trim() + "...";
        }

        return (pShort, dShort);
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
