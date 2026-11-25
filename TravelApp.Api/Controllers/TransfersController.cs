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

            // Resolve real destination / route photo (never a vehicle photo)
            string? destinationPhoto = null;
            if (t.Images != null && t.Images.Any())
            {
                destinationPhoto = t.Images.FirstOrDefault(img => img.Contains("route", StringComparison.OrdinalIgnoreCase))
                    ?? t.Images.FirstOrDefault(img => img.Contains("pickup", StringComparison.OrdinalIgnoreCase));
            }

            if (string.IsNullOrWhiteSpace(destinationPhoto))
            {
                var c = (t.City ?? "").ToLowerInvariant();
                var ctry = (t.Country ?? "").ToLowerInvariant();

                destinationPhoto = c switch
                {
                    var x when x.Contains("langkawi") => "/images/build-packages/combo-langkawi-island-getaway/main.jpg",
                    var x when x.Contains("kuala") || x.Contains("klia") => "/images/packages/pkg-singapore-malaysia-twin/main.jpg",
                    var x when x.Contains("dubai") => "/images/locations/dubai/main.jpg",
                    var x when x.Contains("singapore") => "/images/locations/singapore/main.jpg",
                    var x when x.Contains("bali") || x.Contains("denpasar") || x.Contains("ubud") => "/images/locations/bali/main.jpg",
                    var x when x.Contains("bangkok") || x.Contains("pattaya") => "/images/locations/thailand/main.jpg",
                    var x when x.Contains("goa") => "/images/locations/goa/main.jpg",
                    var x when x.Contains("jaipur") => "/images/locations/rajasthan/main.jpg",
                    var x when x.Contains("munnar") || x.Contains("cochin") => "/images/locations/kerala/main.jpg",
                    var x when x.Contains("dwarka") || x.Contains("somnath") => "/images/locations/dwarka-somnath/main.jpg",
                    var x when x.Contains("delhi") || x.Contains("agra") => "/images/transfers/trf-delhi-agra-expressway/5-route.jpg",
                    var x when x.Contains("mumbai") || x.Contains("pune") => "/images/transfers/trf-mumbai-pune-expressway/5-route.jpg",
                    var x when x.Contains("ahmedabad") => "/images/transfers/trf-ahmedabad-statue-unity/5-route.jpg",
                    _ => ctry switch
                    {
                        var y when y.Contains("thailand") => "/images/locations/thailand/main.jpg",
                        var y when y.Contains("malaysia") => "/images/packages/pkg-singapore-malaysia-twin/main.jpg",
                        var y when y.Contains("indonesia") => "/images/locations/bali/main.jpg",
                        var y when y.Contains("singapore") => "/images/locations/singapore/main.jpg",
                        var y when y.Contains("emirates") || y.Contains("uae") => "/images/locations/dubai/main.jpg",
                        var y when y.Contains("india") => "/images/locations/rajasthan/main.jpg",
                        _ => null
                    }
                };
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
                routeImage = destinationPhoto,
                destinationImage = destinationPhoto,
                image = destinationPhoto,
                images = destinationPhoto != null ? new List<string> { destinationPhoto } : new List<string>()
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

    private List<string> ExtractKeyWords(string input)
    {
        if (string.IsNullOrWhiteSpace(input)) return new List<string>();
        var stopwords = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "airport", "international", "city", "hotel", "hotels", "resort", "resorts", "terminal",
            "to", "from", "and", "the", "in", "at", "for", "station", "expressway"
        };
        var separators = new[] { ' ', ',', '-', '/', '(', ')', '&' };
        return input.Split(separators, StringSplitOptions.RemoveEmptyEntries)
                    .Select(s => s.Trim().ToLowerInvariant())
                    .Where(s => s.Length >= 3 && !stopwords.Contains(s))
                    .Distinct()
                    .ToList();
    }

    private async Task<TransferService?> FindMatchingRouteAsync(string? pickupId, string? dropId, string? pickup, string? dropoff)
    {
        var allServices = await _db.TransferServices.AsNoTracking().ToListAsync();
        if (!allServices.Any()) return null;

        var pId = (pickupId ?? "").Trim().ToLowerInvariant();
        var dId = (dropId ?? "").Trim().ToLowerInvariant();
        var pStr = (pickup ?? "").Trim().ToLowerInvariant();
        var dStr = (dropoff ?? "").Trim().ToLowerInvariant();

        // 1. Direct code/ID match
        if (!string.IsNullOrEmpty(pId) || !string.IsNullOrEmpty(dId))
        {
            var matched = allServices.FirstOrDefault(s =>
                (!string.IsNullOrEmpty(pId) && (
                    (s.From?.Code != null && s.From.Code.ToLowerInvariant() == pId) ||
                    s.Id.ToLowerInvariant().Contains(pId) ||
                    (s.From?.City != null && s.From.City.ToLowerInvariant() == pId)
                )) &&
                (!string.IsNullOrEmpty(dId) && (
                    (s.To?.Code != null && s.To.Code.ToLowerInvariant() == dId) ||
                    s.Id.ToLowerInvariant().Contains(dId) ||
                    (s.To?.City != null && s.To.City.ToLowerInvariant() == dId)
                ))
            );
            if (matched != null) return matched;
        }

        // 2. Keyword substring matching with pickup & dropoff
        if (!string.IsNullOrEmpty(pStr) || !string.IsNullOrEmpty(dStr))
        {
            var pClean = ExtractKeyWords(pStr);
            var dClean = ExtractKeyWords(dStr);

            if (pClean.Any() && dClean.Any())
            {
                var matched = allServices.FirstOrDefault(s =>
                {
                    var fromText = $"{s.From?.Name} {s.From?.City} {s.From?.Code} {s.Title} {s.Route}".ToLowerInvariant();
                    var toText = $"{s.To?.Name} {s.To?.City} {s.To?.Code} {s.Title} {s.Route}".ToLowerInvariant();

                    bool pMatch = pClean.Any(w => fromText.Contains(w));
                    bool dMatch = dClean.Any(w => toText.Contains(w));

                    return pMatch && dMatch;
                });
                if (matched != null) return matched;
            }

            // Fallback: match either pickup or dropoff keywords
            if (pClean.Any() || dClean.Any())
            {
                var matched = allServices.FirstOrDefault(s =>
                {
                    var allText = $"{s.From?.Name} {s.From?.City} {s.From?.Code} {s.To?.Name} {s.To?.City} {s.To?.Code} {s.Title} {s.Route} {s.City}".ToLowerInvariant();
                    return (pClean.Any() && pClean.Any(w => allText.Contains(w))) ||
                           (dClean.Any() && dClean.Any(w => allText.Contains(w)));
                });
                if (matched != null) return matched;
            }
        }

        // Default to the first available service
        return allServices.FirstOrDefault();
    }

    [HttpGet("search")]
    public async Task<ActionResult<object>> Search(
        [FromQuery] string? pickupId = null,
        [FromQuery] string? dropId = null,
        [FromQuery] string? dropoffId = null,
        [FromQuery] string? pickup = null,
        [FromQuery] string? drop = null,
        [FromQuery] string? dropoff = null,
        [FromQuery] string? date = null,
        [FromQuery] string? time = null,
        [FromQuery] int passengers = 1,
        [FromQuery] string? tripType = null,
        [FromQuery] string? returnDate = null,
        [FromQuery] string? returnTime = null,
        [FromQuery] string? category = null,
        [FromQuery] string? seats = null,
        [FromQuery] decimal? price = null,
        [FromQuery] decimal? maxPrice = null,
        [FromQuery] string? freeCancellation = null,
        [FromQuery] string? meetAndGreet = null,
        [FromQuery] string? sortBy = null,
        [FromQuery] string? sort = null,
        [FromQuery] string? format = null)
    {
        var effDropId = !string.IsNullOrWhiteSpace(dropId) ? dropId : dropoffId;
        var effDrop = !string.IsNullOrWhiteSpace(dropoff) ? dropoff : drop;

        var service = await FindMatchingRouteAsync(pickupId, effDropId, pickup, effDrop);
        if (service == null)
        {
            return Ok(new
            {
                items = Array.Empty<object>(),
                total = 0,
                options = Array.Empty<object>()
            });
        }

        var vehicleTypes = service.VehicleTypes ?? new List<TransferVehicle>();
        if (!vehicleTypes.Any())
        {
            var masterVehicles = await _db.Vehicles.AsNoTracking().ToListAsync();
            vehicleTypes = masterVehicles.Select(m => new TransferVehicle
            {
                Id = m.Id,
                VehicleModel = m.Name,
                Category = m.Category,
                MaxPax = m.Seats,
                MaxBags = m.Luggage,
                Price = m.MinimumFare > 0 ? m.MinimumFare : m.Price,
                Currency = m.Currency ?? "INR",
                ImageUrl = m.Image,
                Features = m.Features
            }).ToList();
        }

        var options = vehicleTypes.Select(v =>
        {
            var featuresList = new List<string>();
            featuresList.Add("Air Conditioning");
            if (service.FreeWaitingMinutes > 0)
            {
                featuresList.Add($"{service.FreeWaitingMinutes}m Free Waiting");
            }
            if (service.FlightTracking)
            {
                featuresList.Add("Flight Tracking");
            }
            if (service.MeetAndGreet)
            {
                featuresList.Add("Meet & Greet");
            }

            var pShortNames = ComputeShortNames(service);
            var optionPrice = v.Price;
            if (string.Equals(v.Currency, "USD", StringComparison.OrdinalIgnoreCase))
            {
                optionPrice = Math.Round(v.Price * 83m, 0);
            }
            else if (string.Equals(v.Currency, "AED", StringComparison.OrdinalIgnoreCase))
            {
                optionPrice = Math.Round(v.Price * 22.5m, 0);
            }

            var pax = v.MaxPax > 0 ? v.MaxPax : 4;
            var bags = v.MaxBags > 0 ? v.MaxBags : 3;

            return new
            {
                id = v.Id,
                vehicleClass = v.Category,
                category = v.Category,
                model = v.VehicleModel,
                name = v.VehicleModel,
                seats = pax,
                maxPax = pax,
                luggage = bags,
                maxBags = bags,
                features = featuresList.Take(4).ToList(),
                price = optionPrice,
                currency = "INR",
                cancellationPolicy = !string.IsNullOrWhiteSpace(service.CancellationPolicy)
                    ? service.CancellationPolicy
                    : "Free cancellation up to 24 hours before pickup.",
                image = v.ImageUrl,
                imageUrl = v.ImageUrl,
                hasAc = true,
                hasFreeWaiting = service.FreeWaitingMinutes > 0,
                freeWaitingMinutes = service.FreeWaitingMinutes,
                hasFlightTracking = service.FlightTracking,
                hasMeetAndGreet = service.MeetAndGreet,
                transferServiceId = service.Id,
                routeTitle = $"{pShortNames.pickupShort} → {pShortNames.dropShort}",
                pickup = service.From?.Name ?? pickup,
                dropoff = service.To?.Name ?? effDrop
            };
        }).ToList();

        // 1. Passenger filtering: only vehicles with seats >= passengers are offered
        var requestedPassengers = Math.Max(1, passengers);
        var filtered = options.Where(o => o.seats >= requestedPassengers).ToList();

        // 2. Vehicle Category filter
        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            var cats = category.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            filtered = filtered.Where(o => cats.Any(c => string.Equals(c, o.category, StringComparison.OrdinalIgnoreCase) || string.Equals(c, o.vehicleClass, StringComparison.OrdinalIgnoreCase))).ToList();
        }

        // 3. Minimum Seats filter
        if (!string.IsNullOrWhiteSpace(seats) && !seats.Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            var seatParts = seats.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            var minSeats = seatParts.Select(s => int.TryParse(s, out var n) ? n : 0).Where(n => n > 0).ToList();
            if (minSeats.Any())
            {
                var min = minSeats.Min();
                filtered = filtered.Where(o => o.seats >= min).ToList();
            }
        }

        // 4. Price range filter
        var effectiveMaxPrice = maxPrice ?? price;
        if (effectiveMaxPrice.HasValue && effectiveMaxPrice.Value > 0)
        {
            filtered = filtered.Where(o => o.price <= effectiveMaxPrice.Value).ToList();
        }

        // 5. Free Cancellation filter
        if (!string.IsNullOrWhiteSpace(freeCancellation) && freeCancellation.Equals("true", StringComparison.OrdinalIgnoreCase))
        {
            filtered = filtered.Where(o => !string.IsNullOrWhiteSpace(o.cancellationPolicy) && o.cancellationPolicy.Contains("Free", StringComparison.OrdinalIgnoreCase)).ToList();
        }

        // 6. Meet & Greet filter
        if (!string.IsNullOrWhiteSpace(meetAndGreet) && meetAndGreet.Equals("true", StringComparison.OrdinalIgnoreCase))
        {
            filtered = filtered.Where(o => o.hasMeetAndGreet).ToList();
        }

        // 7. Sort
        var sortMode = (sortBy ?? sort ?? "recommended").ToLowerInvariant();
        filtered = sortMode switch
        {
            "price_asc" => filtered.OrderBy(o => o.price).ToList(),
            "price_desc" => filtered.OrderByDescending(o => o.price).ToList(),
            "capacity" => filtered.OrderByDescending(o => o.seats).ThenBy(o => o.price).ToList(),
            _ => filtered.OrderBy(o => o.price).ToList()
        };

        var pNames = ComputeShortNames(service);
        var response = new
        {
            items = filtered,
            total = filtered.Count,
            options = filtered,
            route = new
            {
                id = service.Id,
                title = $"{pNames.pickupShort} → {pNames.dropShort}",
                pickup = service.From?.Name,
                dropoff = service.To?.Name,
                city = service.City,
                country = service.Country,
                distance = service.Distance,
                duration = service.Duration,
                distanceKm = service.DistanceKm,
                durationMinutes = service.DurationMinutes,
                meetAndGreet = service.MeetAndGreet,
                flightTracking = service.FlightTracking,
                cancellationPolicy = service.CancellationPolicy
            },
            sortOptions = new[]
            {
                new { value = "recommended", label = "Recommended" },
                new { value = "price_asc", label = "Price: Low to High" },
                new { value = "capacity", label = "Capacity: High to Low" }
            }
        };

        return Ok(response);
    }

    [HttpGet("facets")]
    public async Task<ActionResult<object>> GetFacets(
        [FromQuery] string? pickupId = null,
        [FromQuery] string? dropId = null,
        [FromQuery] string? dropoffId = null,
        [FromQuery] string? pickup = null,
        [FromQuery] string? drop = null,
        [FromQuery] string? dropoff = null,
        [FromQuery] int passengers = 1)
    {
        var effDropId = !string.IsNullOrWhiteSpace(dropId) ? dropId : dropoffId;
        var effDrop = !string.IsNullOrWhiteSpace(dropoff) ? dropoff : drop;

        var service = await FindMatchingRouteAsync(pickupId, effDropId, pickup, effDrop);
        if (service == null)
        {
            return Ok(new
            {
                categories = Array.Empty<object>(),
                seatOptions = Array.Empty<object>(),
                priceRange = new { min = 0, max = 50000 },
                freeCancellation = Array.Empty<object>(),
                meetAndGreet = Array.Empty<object>()
            });
        }

        var vehicleTypes = service.VehicleTypes ?? new List<TransferVehicle>();
        if (!vehicleTypes.Any())
        {
            var masterVehicles = await _db.Vehicles.AsNoTracking().ToListAsync();
            vehicleTypes = masterVehicles.Select(m => new TransferVehicle
            {
                Id = m.Id,
                VehicleModel = m.Name,
                Category = m.Category,
                MaxPax = m.Seats,
                MaxBags = m.Luggage,
                Price = m.MinimumFare > 0 ? m.MinimumFare : m.Price,
                Currency = m.Currency ?? "INR",
                ImageUrl = m.Image
            }).ToList();
        }

        var requestedPassengers = Math.Max(1, passengers);
        var eligible = vehicleTypes
            .Where(v => (v.MaxPax > 0 ? v.MaxPax : 4) >= requestedPassengers)
            .Select(v =>
            {
                var price = v.Price;
                if (string.Equals(v.Currency, "USD", StringComparison.OrdinalIgnoreCase))
                {
                    price = Math.Round(v.Price * 83m, 0);
                }
                else if (string.Equals(v.Currency, "AED", StringComparison.OrdinalIgnoreCase))
                {
                    price = Math.Round(v.Price * 22.5m, 0);
                }
                return new
                {
                    category = v.Category,
                    seats = v.MaxPax > 0 ? v.MaxPax : 4,
                    price = price,
                    hasFreeCancel = !string.IsNullOrWhiteSpace(service.CancellationPolicy) && service.CancellationPolicy.Contains("Free", StringComparison.OrdinalIgnoreCase),
                    hasMeetAndGreet = service.MeetAndGreet
                };
            }).ToList();

        // 1. Categories facet (only count > 0)
        var categories = eligible
            .GroupBy(v => v.category, StringComparer.OrdinalIgnoreCase)
            .Select(g => new
            {
                value = g.Key,
                label = g.Key,
                count = g.Count()
            })
            .Where(c => c.count > 0)
            .OrderByDescending(c => c.count)
            .ToList();

        // 2. Minimum seats facet (only count > 0)
        var seatThresholds = new[] { 4, 6, 7, 10, 14 };
        var seatOptions = seatThresholds
            .Select(t => new
            {
                value = t.ToString(),
                label = $"{t}+ Seats",
                count = eligible.Count(v => v.seats >= t)
            })
            .Where(s => s.count > 0)
            .ToList();

        // 3. Price range
        var minPrice = eligible.Any() ? eligible.Min(v => v.price) : 1000m;
        var maxPrice = eligible.Any() ? eligible.Max(v => v.price) : 30000m;

        // 4. Free cancellation (only if count > 0)
        var freeCancelCount = eligible.Count(v => v.hasFreeCancel);
        var freeCancellation = freeCancelCount > 0
            ? new List<object> { new { value = "true", label = "Free Cancellation", count = freeCancelCount } }
            : new List<object>();

        // 5. Meet & Greet (only if count > 0)
        var meetCount = eligible.Count(v => v.hasMeetAndGreet);
        var meetAndGreetList = meetCount > 0
            ? new List<object> { new { value = "true", label = "Meet & Greet Included", count = meetCount } }
            : new List<object>();

        return Ok(new
        {
            categories,
            seatOptions,
            priceRange = new { min = minPrice, max = maxPrice },
            freeCancellation,
            meetAndGreet = meetAndGreetList
        });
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
    public async Task<ActionResult<object>> GetById(
        string id,
        [FromQuery] string? vehicleId = null,
        [FromQuery] string? date = null,
        [FromQuery] string? time = null,
        [FromQuery] int? passengers = null)
    {
        var trf = await _db.TransferServices.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id);
        if (trf == null)
        {
            var all = await _db.TransferServices.AsNoTracking().ToListAsync();
            var idClean = id.Trim().ToLowerInvariant();
            trf = all.FirstOrDefault(t => t.Id.ToLowerInvariant() == idClean ||
                                          t.Title.ToLowerInvariant().Contains(idClean) ||
                                          t.Route.ToLowerInvariant().Contains(idClean));
            if (trf == null)
            {
                return NotFound(new { message = $"Transfer service with id '{id}' was not found." });
            }
        }

        var vehicleTypes = trf.VehicleTypes ?? new List<TransferVehicle>();
        if (!vehicleTypes.Any())
        {
            var masterVehicles = await _db.Vehicles.AsNoTracking().ToListAsync();
            vehicleTypes = masterVehicles.Select(m => new TransferVehicle
            {
                Id = m.Id,
                VehicleModel = m.Name,
                Category = m.Category,
                MaxPax = m.Seats,
                MaxBags = m.Luggage,
                Price = m.MinimumFare > 0 ? m.MinimumFare : m.Price,
                Currency = m.Currency ?? "INR",
                ImageUrl = m.Image,
                Features = m.Features
            }).ToList();
        }

        var options = vehicleTypes.Select(v =>
        {
            var featuresList = new List<string> { "Air Conditioning" };
            if (trf.FreeWaitingMinutes > 0) featuresList.Add($"{trf.FreeWaitingMinutes}m Free Waiting");
            if (trf.FlightTracking) featuresList.Add("Flight Tracking");
            if (trf.MeetAndGreet) featuresList.Add("Meet & Greet");

            var optionPrice = v.Price;
            if (string.Equals(v.Currency, "USD", StringComparison.OrdinalIgnoreCase)) optionPrice = Math.Round(v.Price * 83m, 0);
            else if (string.Equals(v.Currency, "AED", StringComparison.OrdinalIgnoreCase)) optionPrice = Math.Round(v.Price * 22.5m, 0);

            var pax = v.MaxPax > 0 ? v.MaxPax : 4;
            var bags = v.MaxBags > 0 ? v.MaxBags : 3;

            var optionGallery = new List<string>();
            if (!string.IsNullOrWhiteSpace(v.ImageUrl)) optionGallery.Add(v.ImageUrl);
            if (trf.Images != null) optionGallery.AddRange(trf.Images.Where(img => !string.IsNullOrWhiteSpace(img)));
            optionGallery = optionGallery.Distinct().ToList();

            return new
            {
                id = v.Id,
                vehicleClass = v.Category,
                category = v.Category,
                model = v.VehicleModel,
                name = v.VehicleModel,
                seats = pax,
                maxPax = pax,
                luggage = bags,
                maxBags = bags,
                features = featuresList.Take(4).ToList(),
                price = optionPrice,
                currency = "INR",
                cancellationPolicy = trf.CancellationPolicy,
                image = v.ImageUrl,
                imageUrl = v.ImageUrl,
                gallery = optionGallery,
                hasAc = true,
                hasFreeWaiting = trf.FreeWaitingMinutes > 0,
                freeWaitingMinutes = trf.FreeWaitingMinutes,
                hasFlightTracking = trf.FlightTracking,
                hasMeetAndGreet = trf.MeetAndGreet,
                transferServiceId = trf.Id
            };
        }).ToList();

        var selected = !string.IsNullOrWhiteSpace(vehicleId)
            ? options.FirstOrDefault(o => o.id.Equals(vehicleId, StringComparison.OrdinalIgnoreCase) || o.category.Equals(vehicleId, StringComparison.OrdinalIgnoreCase))
            : options.FirstOrDefault();

        var pNames = ComputeShortNames(trf);

        var response = new
        {
            id = trf.Id,
            slug = trf.Id,
            title = trf.Title,
            route = trf.Route,
            city = trf.City,
            country = trf.Country,
            transferType = trf.TransferType,
            from = trf.From,
            to = trf.To,
            pickupShort = pNames.pickupShort,
            dropShort = pNames.dropShort,
            routeTitle = $"{pNames.pickupShort} → {pNames.dropShort}",
            distance = trf.Distance,
            duration = trf.Duration,
            distanceKm = trf.DistanceKm,
            durationMinutes = trf.DurationMinutes,
            price = selected?.price ?? trf.Price,
            currency = "INR",
            meetAndGreet = trf.MeetAndGreet,
            flightTracking = trf.FlightTracking,
            freeWaitingMinutes = trf.FreeWaitingMinutes,
            tollsIncluded = trf.TollsIncluded,
            driverLanguages = trf.DriverLanguages,
            rating = trf.Rating,
            reviewsCount = trf.ReviewsCount,
            cancellationPolicy = trf.CancellationPolicy,
            luggageRules = trf.LuggageRules,
            images = trf.Images ?? new List<string>(),
            inclusions = trf.Inclusions ?? new List<string>(),
            exclusions = trf.Exclusions ?? new List<string>(),
            faqs = trf.Faqs ?? new List<FaqItem>(),
            reviews = trf.Reviews ?? new List<ModuleReview>(),
            options = options,
            selectedOption = selected,
            selectedVehicleId = selected?.id,
            howItWorks = new[]
            {
                new { step = 1, title = "Book Online", text = "Choose your vehicle class, enter flight or pickup details and get instant confirmation." },
                new { step = 2, title = "Meet Your Chauffeur", text = "Your driver tracks your schedule, waits with a nameboard at arrival, and assists with bags." },
                new { step = 3, title = "Enjoy the Journey", text = "Relax in a sanitized air-conditioned vehicle with all tolls and taxes included." }
            }
        };

        return Ok(response);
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
