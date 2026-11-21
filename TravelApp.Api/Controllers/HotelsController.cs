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
        [FromQuery] string? checkIn = null,
        [FromQuery] string? checkOut = null,
        [FromQuery] int? adults = null,
        [FromQuery] int? children = null,
        [FromQuery] int? rooms = null,
        [FromQuery] string? nationality = null,
        [FromQuery] string? stars = null,
        [FromQuery] string? types = null,
        [FromQuery] string? meal = null,
        [FromQuery] string? refundable = null,
        [FromQuery] decimal? priceMin = null,
        [FromQuery] decimal? priceMax = null,
        [FromQuery] string? amenities = null,
        [FromQuery] string? landmark = null,
        [FromQuery] string? q = null,
        [FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");
        IQueryable<Hotel> baseQuery = _db.Hotels.AsNoTracking();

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
            baseQuery = baseQuery.Where(h => h.Id.ToLower() == hId);
        }
        else if (!string.IsNullOrWhiteSpace(targetCity))
        {
            var cLower = targetCity.ToLower();
            var cityKey = cLower.Split(' ')[0];
            baseQuery = baseQuery.Where(h => h.City.ToLower().Contains(cLower) ||
                                     h.Name.ToLower().Contains(cLower) ||
                                     (cityKey.Length >= 4 && h.City.ToLower().Contains(cityKey)) ||
                                     (cLower.Contains("scotland") && (h.Id.ToLower().Contains("scotland") || h.City.ToLower().Contains("edinburgh"))) ||
                                     (cLower.Contains("bali") && h.City.ToLower().Contains("bali")));
        }
        else if (!string.IsNullOrWhiteSpace(searchTarget) && !searchTarget.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var sLower = searchTarget.ToLower();
            var cityKey = sLower.Split(' ')[0];
            baseQuery = baseQuery.Where(h => h.City.ToLower().Contains(sLower) ||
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
                baseQuery = baseQuery.Where(h => brandAliases.Contains(h.BrandId) || h.BrandId.Contains("wanderly") || h.IsDemo);
            }
            else
            {
                baseQuery = baseQuery.Where(h => brandAliases.Contains(h.BrandId) || h.BrandId.Contains("wanderly"));
            }
        }

        var allHotels = await baseQuery.ToListAsync();

        // 1. Star ratings (0 to 5 in ascending order matching design)
        var starOptions = new[] { 0, 1, 2, 3, 4, 5 };
        var starsList = starOptions.Select(s => new
        {
            value = s.ToString(),
            label = $"{s} ★",
            count = allHotels.Count(h => (h.StarRating != null && h.StarRating.Contains(s.ToString())) || Math.Floor(h.Rating) == s)
        }).ToList();

        // 2. Property types (Standard categories matching target design)
        var standardCategories = new[] { "Hotel", "Aparthotel", "Apartment", "Hostel", "Villa" };
        var categoryCounts = allHotels
            .Where(h => !string.IsNullOrWhiteSpace(h.PropertyCategory))
            .GroupBy(h => h.PropertyCategory.Trim(), StringComparer.OrdinalIgnoreCase)
            .ToDictionary(g => g.Key, g => g.Count(), StringComparer.OrdinalIgnoreCase);

        var propertyTypesList = standardCategories.Select(cat => new
        {
            value = cat,
            label = cat,
            count = categoryCounts.GetValueOrDefault(cat, 0)
        }).ToList();

        // 3. Booking Policy (Refundable / Non-refundable)
        int refundableCount = allHotels.Count(h => h.RoomTypes != null && h.RoomTypes.Any(r => r.CancellationRule != null && r.CancellationRule.Contains("free cancellation", StringComparison.OrdinalIgnoreCase)));
        int nonRefundableCount = allHotels.Count - refundableCount;
        var bookingPolicyList = new List<object>();
        if (refundableCount > 0)
        {
            bookingPolicyList.Add(new { value = "refundable", label = "Free Cancellation", count = refundableCount });
        }
        if (nonRefundableCount > 0)
        {
            bookingPolicyList.Add(new { value = "non_refundable", label = "Non-Refundable", count = nonRefundableCount });
        }

        // 4. Meal Plans
        int roomOnlyCount = allHotels.Count;
        int breakfastCount = allHotels.Count(h => (h.Amenities != null && h.Amenities.Any(a => a.Contains("breakfast", StringComparison.OrdinalIgnoreCase) || a.Contains("meal", StringComparison.OrdinalIgnoreCase))) || (h.RoomTypes != null && h.RoomTypes.Any(r => r.Name.Contains("breakfast", StringComparison.OrdinalIgnoreCase))));
        var mealPlansList = new List<object>
        {
            new { value = "room_only", label = "Room Only", count = roomOnlyCount }
        };
        if (breakfastCount > 0)
        {
            mealPlansList.Add(new { value = "breakfast", label = "Breakfast Included", count = breakfastCount });
        }

        // 5. Price Range
        decimal minP = allHotels.Count > 0 ? allHotels.Min(h => h.PriceFrom) : 0m;
        decimal maxP = allHotels.Count > 0 ? allHotels.Max(h => h.PriceFrom) : 50000m;
        var priceRangeObj = new
        {
            min = minP,
            max = maxP,
            currency = allHotels.FirstOrDefault()?.Currency ?? "INR"
        };

        // 6. Amenities (Top 12)
        var amenitiesDict = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        foreach (var h in allHotels)
        {
            if (h.Amenities != null)
            {
                foreach (var a in h.Amenities)
                {
                    var cleanA = a.Trim();
                    if (!string.IsNullOrWhiteSpace(cleanA))
                    {
                        amenitiesDict[cleanA] = amenitiesDict.GetValueOrDefault(cleanA, 0) + 1;
                    }
                }
            }
        }
        var amenitiesList = amenitiesDict
            .OrderByDescending(kv => kv.Value)
            .Take(12)
            .Select(kv => new
            {
                value = kv.Key,
                label = kv.Key,
                count = kv.Value
            })
            .ToList();

        // 7. Guest Ratings (4.5+, 4.0+, 3.5+)
        var guestRatingsList = new List<object>
        {
            new { value = "4.5", label = "4.5+ Excellent", count = allHotels.Count(h => h.Rating >= 4.5) },
            new { value = "4.0", label = "4.0+ Very Good", count = allHotels.Count(h => h.Rating >= 4.0) },
            new { value = "3.5", label = "3.5+ Good", count = allHotels.Count(h => h.Rating >= 3.5) }
        }.Where(r => (int)r.GetType().GetProperty("count")!.GetValue(r)! > 0).ToList();

        // Legacy compatibility for home search widget
        var starRatings = starsList.Select(s => new
        {
            value = int.Parse(s.value),
            label = $"{s.value} Star",
            count = s.count
        }).ToList();

        var propertyCategories = propertyTypesList;

        return Ok(new
        {
            stars = starsList,
            starRatings, // backwards compatibility
            propertyTypes = propertyTypesList,
            propertyCategories, // backwards compatibility
            bookingPolicy = bookingPolicyList,
            mealPlans = mealPlansList,
            priceRange = priceRangeObj,
            amenities = amenitiesList,
            guestRatings = guestRatingsList
        });
    }

    [HttpGet]
    public async Task<ActionResult<object>> GetAll(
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
        [FromQuery] decimal? priceMin = null,
        [FromQuery] decimal? priceMax = null,
        [FromQuery] string? meal = null,
        [FromQuery] string? refundable = null,
        [FromQuery] string? amenities = null,
        [FromQuery] string? landmark = null,
        [FromQuery] string? q = null,
        [FromQuery] double? minRating = null,
        [FromQuery] double? guestRating = null,
        [FromQuery] string? sort = null,
        [FromQuery] string? sortBy = null,
        [FromQuery] string? format = null,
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

        // 1. Text search by hotel name (q)
        if (!string.IsNullOrWhiteSpace(q))
        {
            var qLower = q.Trim().ToLower();
            query = query.Where(h => h.Name.ToLower().Contains(qLower));
        }

        // 2. Landmark search (landmark)
        if (!string.IsNullOrWhiteSpace(landmark))
        {
            var lmLower = landmark.Trim().ToLower();
            query = query.Where(h => h.Address.ToLower().Contains(lmLower) || (h.Description != null && h.Description.ToLower().Contains(lmLower)));
        }

        // 3. Star ratings
        var effectiveStars = !string.IsNullOrWhiteSpace(stars) ? stars : starRating;
        if (!string.IsNullOrWhiteSpace(effectiveStars) && !effectiveStars.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var starTokens = effectiveStars.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            if (starTokens.Length > 0)
            {
                query = query.Where(h => starTokens.Any(st => (h.StarRating != null && h.StarRating.Contains(st)) || Math.Floor(h.Rating).ToString() == st));
            }
        }

        // 4. Property types
        var effectiveTypes = !string.IsNullOrWhiteSpace(types) ? types : category;
        if (!string.IsNullOrWhiteSpace(effectiveTypes) && !effectiveTypes.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var typeTokens = effectiveTypes.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            if (typeTokens.Length > 0)
            {
                query = query.Where(h => typeTokens.Any(tp => h.PropertyCategory.ToLower().Contains(tp.ToLower())));
            }
        }

        // 5. Price filtering
        var effMinPrice = priceMin ?? minPrice;
        var effMaxPrice = priceMax ?? maxPrice;
        if (effMinPrice.HasValue) query = query.Where(h => h.PriceFrom >= effMinPrice.Value);
        if (effMaxPrice.HasValue) query = query.Where(h => h.PriceFrom <= effMaxPrice.Value);

        // 6. Guest Rating
        var effRating = minRating ?? guestRating;
        if (effRating.HasValue && effRating.Value > 0)
        {
            query = query.Where(h => h.Rating >= effRating.Value);
        }

        // 7. Sorting
        var effSort = !string.IsNullOrWhiteSpace(sort) ? sort : sortBy;
        query = effSort?.ToLower() switch
        {
            "price_asc" or "price-asc" or "price_low" => query.OrderBy(h => h.PriceFrom),
            "price_desc" or "price-desc" or "price_high" => query.OrderByDescending(h => h.PriceFrom),
            "rating" or "rating_desc" => query.OrderByDescending(h => h.Rating).ThenBy(h => h.PriceFrom),
            "stars" or "stars_desc" => query.OrderByDescending(h => h.StarRating).ThenByDescending(h => h.Rating),
            "reviews" => query.OrderByDescending(h => h.ReviewsCount),
            _ => query.OrderByDescending(h => h.Rating).ThenBy(h => h.PriceFrom)
        };

        // Materialize list for in-memory checks (amenities, meals, cancellation, nationality)
        var candidates = await query.ToListAsync();

        // 8. Nationality restriction
        if (!string.IsNullOrWhiteSpace(nationality) && !nationality.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var nat = nationality.Trim().ToUpperInvariant();
            candidates = candidates.Where(h => h.Policies == null || !h.Policies.Any(p => p.Contains("RESTRICTED_NATIONALITY_" + nat))).ToList();
        }

        // 9. Amenities filter
        if (!string.IsNullOrWhiteSpace(amenities))
        {
            var amenityTokens = amenities.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            if (amenityTokens.Length > 0)
            {
                candidates = candidates.Where(h => h.Amenities != null && amenityTokens.All(tok => h.Amenities.Any(a => a.Contains(tok, StringComparison.OrdinalIgnoreCase)))).ToList();
            }
        }

        // 10. Refundable / Booking Policy filter
        if (!string.IsNullOrWhiteSpace(refundable))
        {
            var rLower = refundable.Trim().ToLowerInvariant();
            if (rLower == "1" || rLower == "true" || rLower == "refundable")
            {
                candidates = candidates.Where(h => h.RoomTypes != null && h.RoomTypes.Any(r => r.CancellationRule != null && r.CancellationRule.Contains("free cancellation", StringComparison.OrdinalIgnoreCase))).ToList();
            }
            else if (rLower == "0" || rLower == "false" || rLower == "non_refundable")
            {
                candidates = candidates.Where(h => h.RoomTypes == null || !h.RoomTypes.Any(r => r.CancellationRule != null && r.CancellationRule.Contains("free cancellation", StringComparison.OrdinalIgnoreCase))).ToList();
            }
        }

        // 11. Meal plan filter
        if (!string.IsNullOrWhiteSpace(meal))
        {
            var mLower = meal.Trim().ToLowerInvariant();
            if (mLower.Contains("breakfast"))
            {
                candidates = candidates.Where(h => (h.Amenities != null && h.Amenities.Any(a => a.Contains("breakfast", StringComparison.OrdinalIgnoreCase) || a.Contains("meal", StringComparison.OrdinalIgnoreCase))) || (h.RoomTypes != null && h.RoomTypes.Any(r => r.Name.Contains("breakfast", StringComparison.OrdinalIgnoreCase)))).ToList();
            }
        }

        int totalCount = candidates.Count;

        // Pagination
        var effLimit = limit ?? pageSize;
        var pagedResults = candidates;
        if (page.HasValue && page.Value > 1 && effLimit.HasValue && effLimit.Value > 0)
        {
            pagedResults = pagedResults.Skip((page.Value - 1) * effLimit.Value).ToList();
        }
        if (effLimit.HasValue && effLimit.Value > 0)
        {
            pagedResults = pagedResults.Take(effLimit.Value).ToList();
        }

        foreach (var h in pagedResults)
        {
            h.PriceUnit = "night";
            PriceHelper.ValidatePrice(h.PriceFrom, h.Currency, h.DataIssues);
        }

        Response.Headers["X-Total-Count"] = totalCount.ToString();
        Response.Headers["X-Page-Size"] = (effLimit ?? totalCount).ToString();
        Response.Headers["X-Current-Page"] = (page ?? 1).ToString();

        if (string.Equals(format, "envelope", StringComparison.OrdinalIgnoreCase))
        {
            int pageVal = page ?? 1;
            int limitVal = effLimit ?? totalCount;
            int totalPages = limitVal > 0 ? (int)Math.Ceiling((double)totalCount / limitVal) : 1;
            return Ok(new
            {
                items = pagedResults,
                total = totalCount,
                page = pageVal,
                pageSize = limitVal,
                totalPages,
                meta = new
                {
                    destination = searchTarget ?? targetCity ?? "",
                    checkIn = checkIn ?? "",
                    checkOut = checkOut ?? "",
                    nights,
                    adults = adults ?? 2,
                    children = children ?? 0,
                    rooms = rooms ?? 1,
                    nationality = nationality ?? ""
                }
            });
        }

        return Ok(pagedResults);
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
