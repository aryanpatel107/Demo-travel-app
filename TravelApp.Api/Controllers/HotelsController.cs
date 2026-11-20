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

    [HttpGet("facets")]
    public async Task<ActionResult<object>> GetFacets(
        [FromQuery] string? destination = null,
        [FromQuery] string? destinationId = null,
        [FromQuery] string? city = null,
        [FromQuery] string? country = null,
        [FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");
        IQueryable<Hotel> query = _db.Hotels.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);

        string? targetCity = null;
        string? targetCountry = null;
        string? searchTarget = null;
        string? targetHotelId = null;

        if (!string.IsNullOrWhiteSpace(destinationId))
        {
            var dId = destinationId.Trim();
            if (dId.StartsWith("hotel-", StringComparison.OrdinalIgnoreCase))
            {
                targetHotelId = dId;
            }
            else if (dId.StartsWith("city-", StringComparison.OrdinalIgnoreCase))
            {
                var slug = dId.Substring(5).Trim();
                var dest = await _db.Destinations.AsNoTracking().FirstOrDefaultAsync(d => d.Id.ToLower() == slug.ToLower() || ("city-" + d.Id.ToLower()) == dId.ToLower());
                if (dest != null)
                {
                    targetCity = dest.Name;
                    targetCountry = dest.Country;
                }
                else
                {
                    var parts = slug.Split('-', StringSplitOptions.RemoveEmptyEntries);
                    if (parts.Length > 0)
                    {
                        targetCity = parts[0];
                        if (parts.Length > 1) targetCountry = parts[1];
                    }
                }
            }
            else
            {
                searchTarget = dId;
            }
        }

        if (!string.IsNullOrWhiteSpace(destination) && !destination.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            searchTarget = destination.Trim();
        }
        else if (!string.IsNullOrWhiteSpace(city) && !city.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            targetCity = city.Trim();
        }

        if (!string.IsNullOrWhiteSpace(targetHotelId))
        {
            var hId = targetHotelId.ToLower();
            query = query.Where(h => h.Id.ToLower() == hId);
        }
        else if (!string.IsNullOrWhiteSpace(targetCity))
        {
            var cLower = targetCity.ToLower();
            var cityKey = cLower.Split(' ')[0];
            query = query.Where(h => h.City.ToLower().Contains(cLower) ||
                                     h.Name.ToLower().Contains(cLower) ||
                                     (cityKey.Length >= 4 && h.City.ToLower().Contains(cityKey)) ||
                                     (cLower.Contains("scotland") && (h.Id.ToLower().Contains("scotland") || h.City.ToLower().Contains("edinburgh"))) ||
                                     (cLower.Contains("bali") && h.City.ToLower().Contains("bali")));
        }
        else if (!string.IsNullOrWhiteSpace(searchTarget) && !searchTarget.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var sLower = searchTarget.ToLower();
            var cityKey = sLower.Split(' ')[0];
            query = query.Where(h => h.City.ToLower().Contains(sLower) ||
                                     h.Name.ToLower().Contains(sLower) ||
                                     (cityKey.Length >= 4 && h.City.ToLower().Contains(cityKey)) ||
                                     (sLower.Contains("scotland") && (h.Id.ToLower().Contains("scotland") || h.City.ToLower().Contains("edinburgh"))) ||
                                     (sLower.Contains("bali") && h.City.ToLower().Contains("bali")) ||
                                     h.Id.ToLower() == sLower);
        }

        if (brandAliases.Count > 0)
        {
            bool hasTarget = !string.IsNullOrWhiteSpace(targetHotelId) || !string.IsNullOrWhiteSpace(targetCity) || (!string.IsNullOrWhiteSpace(searchTarget) && !searchTarget.Equals("All", StringComparison.OrdinalIgnoreCase));
            if (hasTarget)
            {
                query = query.Where(h => brandAliases.Contains(h.BrandId) || h.BrandId.Contains("wanderly") || h.IsDemo);
            }
            else
            {
                query = query.Where(h => brandAliases.Contains(h.BrandId) || h.BrandId.Contains("wanderly"));
            }
        }

        var hotels = await query.ToListAsync();

        var starRatings = new[] { 5, 4, 3 }
            .Select(s => new
            {
                value = s,
                label = $"{s} Star",
                count = hotels.Count(h => (h.StarRating != null && h.StarRating.Contains(s.ToString())) || Math.Floor(h.Rating) == s)
            })
            .ToList();

        var propertyCategories = hotels
            .Where(h => !string.IsNullOrWhiteSpace(h.PropertyCategory))
            .GroupBy(h => h.PropertyCategory.Trim(), StringComparer.OrdinalIgnoreCase)
            .OrderByDescending(g => g.Count())
            .Select(g => new
            {
                value = g.Key,
                label = g.Key,
                count = g.Count()
            })
            .ToList();

        return Ok(new
        {
            starRatings,
            propertyCategories
        });
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Hotel>>> GetAll(
        [FromQuery] string? module = null,
        [FromQuery] string? city = null,
        [FromQuery] string? country = null,
        [FromQuery] string? destination = null,
        [FromQuery] string? destinationId = null,
        [FromQuery] string? destType = null,
        [FromQuery] string? checkIn = null,
        [FromQuery] string? checkOut = null,
        [FromQuery] int? adults = null,
        [FromQuery] int? children = null,
        [FromQuery] int? rooms = null,
        [FromQuery] string? childAges = null,
        [FromQuery] string? nationality = null,
        [FromQuery] string? stars = null,
        [FromQuery] string? types = null,
        [FromQuery] string? starRating = null,
        [FromQuery] string? category = null,
        [FromQuery] string? brand = null,
        [FromQuery] decimal? minPrice = null,
        [FromQuery] decimal? maxPrice = null,
        [FromQuery] string? sortBy = null,
        [FromQuery] int? limit = null,
        [FromQuery] int? page = null,
        [FromQuery] int? pageSize = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        if (!string.IsNullOrWhiteSpace(module))
        {
            var allowedModules = new[] { "hotel", "hotels" };
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }

        IQueryable<Hotel> query = _db.Hotels.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);

        // Resolve destinationId, destination, and city
        string? targetCity = null;
        string? targetCountry = null;
        string? searchTarget = null;
        string? targetHotelId = null;

        if (!string.IsNullOrWhiteSpace(destinationId))
        {
            var dId = destinationId.Trim();
            if (dId.StartsWith("hotel-", StringComparison.OrdinalIgnoreCase))
            {
                targetHotelId = dId;
            }
            else if (dId.StartsWith("city-", StringComparison.OrdinalIgnoreCase))
            {
                var slug = dId.Substring(5).Trim();
                var dest = await _db.Destinations.AsNoTracking().FirstOrDefaultAsync(d => d.Id.ToLower() == slug.ToLower() || ("city-" + d.Id.ToLower()) == dId.ToLower());
                if (dest != null)
                {
                    targetCity = dest.Name;
                    targetCountry = dest.Country;
                }
                else
                {
                    var parts = slug.Split('-', StringSplitOptions.RemoveEmptyEntries);
                    if (parts.Length > 0)
                    {
                        targetCity = parts[0];
                        if (parts.Length > 1) targetCountry = parts[1];
                    }
                }
            }
            else
            {
                searchTarget = dId;
            }
        }

        if (!string.IsNullOrWhiteSpace(destination) && !destination.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            searchTarget = destination.Trim();
        }
        else if (!string.IsNullOrWhiteSpace(city) && !city.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            targetCity = city.Trim();
        }

        if (!string.IsNullOrWhiteSpace(targetHotelId))
        {
            var hId = targetHotelId.ToLower();
            query = query.Where(h => h.Id.ToLower() == hId);
        }
        else if (!string.IsNullOrWhiteSpace(targetCity))
        {
            var cLower = targetCity.ToLower();
            var cityKey = cLower.Split(' ')[0];
            query = query.Where(h => h.City.ToLower().Contains(cLower) ||
                                     h.Name.ToLower().Contains(cLower) ||
                                     (cityKey.Length >= 4 && h.City.ToLower().Contains(cityKey)) ||
                                     (cLower.Contains("scotland") && (h.Id.ToLower().Contains("scotland") || h.City.ToLower().Contains("edinburgh"))) ||
                                     (cLower.Contains("bali") && h.City.ToLower().Contains("bali")));
        }
        else if (!string.IsNullOrWhiteSpace(searchTarget) && !searchTarget.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var sLower = searchTarget.ToLower();
            var cityKey = sLower.Split(' ')[0];
            query = query.Where(h => h.City.ToLower().Contains(sLower) ||
                                     h.Name.ToLower().Contains(sLower) ||
                                     (cityKey.Length >= 4 && h.City.ToLower().Contains(cityKey)) ||
                                     (sLower.Contains("scotland") && (h.Id.ToLower().Contains("scotland") || h.City.ToLower().Contains("edinburgh"))) ||
                                     (sLower.Contains("bali") && h.City.ToLower().Contains("bali")) ||
                                     h.Id.ToLower() == sLower);
        }

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var ctry = country.Trim().ToLower();
            query = query.Where(h => h.Country.ToLower().Contains(ctry));
        }

        // Brand filtering with demo fallback for requested destinations
        if (brandAliases.Count > 0)
        {
            bool hasTarget = !string.IsNullOrWhiteSpace(targetHotelId) || !string.IsNullOrWhiteSpace(targetCity) || (!string.IsNullOrWhiteSpace(searchTarget) && !searchTarget.Equals("All", StringComparison.OrdinalIgnoreCase));
            if (hasTarget)
            {
                query = query.Where(h => brandAliases.Contains(h.BrandId) || h.BrandId.Contains("wanderly") || h.IsDemo);
            }
            else
            {
                query = query.Where(h => brandAliases.Contains(h.BrandId) || h.BrandId.Contains("wanderly"));
            }
        }

        // Echo search params and compute nights
        int nights = 1;
        if (!string.IsNullOrWhiteSpace(checkIn) && !string.IsNullOrWhiteSpace(checkOut) &&
            DateTime.TryParse(checkIn, out var ci) && DateTime.TryParse(checkOut, out var co) && co > ci)
        {
            nights = Math.Max(1, (int)(co - ci).TotalDays);
        }

        Response.Headers["X-Search-Destination"] = searchTarget ?? targetCity ?? "";
        Response.Headers["X-Search-CheckIn"] = checkIn ?? "";
        Response.Headers["X-Search-CheckOut"] = checkOut ?? "";
        Response.Headers["X-Search-Adults"] = adults?.ToString() ?? "2";
        Response.Headers["X-Search-Children"] = children?.ToString() ?? "0";
        Response.Headers["X-Search-Rooms"] = rooms?.ToString() ?? "1";
        Response.Headers["X-Search-Nationality"] = nationality ?? "";
        Response.Headers["X-Search-Nights"] = nights.ToString();

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var ctry = country.Trim().ToLower();
            query = query.Where(h => h.Country.ToLower().Contains(ctry));
        }

        var effectiveStars = !string.IsNullOrWhiteSpace(stars) ? stars : starRating;
        if (!string.IsNullOrWhiteSpace(effectiveStars) && !effectiveStars.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var starTokens = effectiveStars.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            if (starTokens.Length > 0)
            {
                query = query.Where(h => starTokens.Any(st => (h.StarRating != null && h.StarRating.Contains(st)) || Math.Floor(h.Rating).ToString() == st));
            }
        }

        var effectiveTypes = !string.IsNullOrWhiteSpace(types) ? types : category;
        if (!string.IsNullOrWhiteSpace(effectiveTypes) && !effectiveTypes.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var typeTokens = effectiveTypes.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            if (typeTokens.Length > 0)
            {
                query = query.Where(h => typeTokens.Any(tp => h.PropertyCategory.ToLower().Contains(tp.ToLower())));
            }
        }

        if (minPrice.HasValue) query = query.Where(h => h.PriceFrom >= minPrice.Value);
        if (maxPrice.HasValue) query = query.Where(h => h.PriceFrom <= maxPrice.Value);

        query = sortBy?.ToLower() switch
        {
            "price_asc" => query.OrderBy(h => h.PriceFrom),
            "price_desc" => query.OrderByDescending(h => h.PriceFrom),
            "rating" => query.OrderByDescending(h => h.Rating),
            "reviews" => query.OrderByDescending(h => h.ReviewsCount),
            _ => query.OrderByDescending(h => h.Rating).ThenBy(h => h.PriceFrom)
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
        if (!string.IsNullOrWhiteSpace(nationality) && !nationality.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var nat = nationality.Trim().ToUpperInvariant();
            results = results.Where(h => h.Policies == null || !h.Policies.Any(p => p.Contains("RESTRICTED_NATIONALITY_" + nat))).ToList();
        }
        foreach (var h in results)
        {
            h.PriceUnit = "night";
            PriceHelper.ValidatePrice(h.PriceFrom, h.Currency, h.DataIssues);
        }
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

    [HttpGet("{id}/availability")]
    public async Task<ActionResult<object>> CheckAvailability(
        string id,
        [FromQuery] DateTime? checkIn,
        [FromQuery] DateTime? checkOut,
        [FromQuery] string? roomTypeId,
        [FromQuery] int adults = 2)
    {
        var hotel = await _db.Hotels.AsNoTracking().FirstOrDefaultAsync(h => h.Id == id);
        if (hotel == null) return NotFound(new { message = $"Hotel '{id}' not found." });

        int nights = 1;
        if (checkIn.HasValue && checkOut.HasValue && checkOut > checkIn)
        {
            nights = Math.Max(1, (int)(checkOut.Value - checkIn.Value).TotalDays);
        }

        var room = hotel.RoomTypes.FirstOrDefault(r => r.Id == roomTypeId || r.Name.Equals(roomTypeId, StringComparison.OrdinalIgnoreCase))
                   ?? hotel.RoomTypes.FirstOrDefault();

        decimal pricePerNight = room?.PricePerNight ?? hotel.PriceFrom;
        decimal totalPrice = pricePerNight * nights;

        return Ok(new
        {
            hotelId = hotel.Id,
            hotelName = hotel.Name,
            isAvailable = true,
            availableRooms = 5,
            nights,
            selectedRoom = room?.Name ?? "Standard Room",
            pricePerNight,
            totalPrice,
            currency = hotel.Currency,
            cancellationPolicy = room?.CancellationRule ?? "Free cancellation up to 48 hours prior to check-in."
        });
    }

    [HttpPost]
    public async Task<ActionResult<Hotel>> Create([FromBody] Hotel hotel)
    {
        if (string.IsNullOrWhiteSpace(hotel.Id))
        {
            hotel.Id = "hotel-" + Guid.NewGuid().ToString("N")[..8];
        }

        var exists = await _db.Hotels.AnyAsync(h => h.Id == hotel.Id);
        if (exists)
        {
            return Conflict(new { message = $"Hotel with id '{hotel.Id}' already exists." });
        }

        hotel.CreatedAt = DateTime.UtcNow;
        _db.Hotels.Add(hotel);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = hotel.Id }, hotel);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<Hotel>> Update(string id, [FromBody] Hotel updated)
    {
        var hotel = await _db.Hotels.FirstOrDefaultAsync(h => h.Id == id);
        if (hotel == null) return NotFound(new { message = $"Hotel '{id}' not found." });

        hotel.Name = updated.Name;
        hotel.City = updated.City;
        hotel.Country = updated.Country;
        hotel.StarRating = updated.StarRating;
        hotel.PropertyCategory = updated.PropertyCategory;
        hotel.Description = updated.Description;
        hotel.Address = updated.Address;
        hotel.Latitude = updated.Latitude;
        hotel.Longitude = updated.Longitude;
        hotel.CheckInTime = updated.CheckInTime;
        hotel.CheckOutTime = updated.CheckOutTime;
        hotel.PriceFrom = updated.PriceFrom;
        hotel.Currency = updated.Currency;
        hotel.Rating = updated.Rating;
        hotel.ReviewsCount = updated.ReviewsCount;
        hotel.Badge = updated.Badge;
        hotel.Images = updated.Images;
        hotel.Amenities = updated.Amenities;
        hotel.Policies = updated.Policies;
        hotel.RoomTypes = updated.RoomTypes;

        await _db.SaveChangesAsync();
        return Ok(hotel);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var hotel = await _db.Hotels.FirstOrDefaultAsync(h => h.Id == id);
        if (hotel == null) return NotFound(new { message = $"Hotel '{id}' not found." });

        _db.Hotels.Remove(hotel);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
