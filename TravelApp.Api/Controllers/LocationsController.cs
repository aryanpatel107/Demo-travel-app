using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

public class LocationSuggestionDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Type { get; set; } = "city"; // city, hotel, airport, country, attraction, port, address
    public string? Code { get; set; }
    public string? Subtitle { get; set; }
    public int? Count { get; set; }
}

[ApiController]
[Route("api/[controller]")]
public class LocationsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext? _brandContext;

    public LocationsController(AppDbContext db, BrandContext? brandContext = null)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet("suggest")]
    [HttpGet("autocomplete")]
    public async Task<ActionResult<IEnumerable<LocationSuggestionDto>>> Suggest(
        [FromQuery] string? q = null,
        [FromQuery] string? module = null,
        [FromQuery] string? type = null,
        [FromQuery] string? brand = null)
    {
        var query = q?.Trim().ToLowerInvariant() ?? "";
        var list = new List<LocationSuggestionDto>();

        var mod = module?.Trim().ToUpperInvariant() ?? "";
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext?.CurrentBrandId ?? "wanderly");
        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);

        // Preload module items to calculate accurate itemCount
        List<Hotel>? allHotels = null;
        List<Tour>? allTours = null;
        List<HolidayPackage>? allPackages = null;
        List<TransferService>? allTransfers = null;

        if (mod == "HOTEL" || string.IsNullOrEmpty(mod))
        {
            allHotels = await _db.Hotels.AsNoTracking().ToListAsync();
        }
        if (mod == "TOUR" || string.IsNullOrEmpty(mod))
        {
            allTours = await _db.Tours.AsNoTracking().ToListAsync();
        }
        if (mod == "PACKAGE" || string.IsNullOrEmpty(mod))
        {
            allPackages = await _db.HolidayPackages.AsNoTracking().ToListAsync();
        }
        if (mod == "TRANSFER" || string.IsNullOrEmpty(mod))
        {
            allTransfers = await _db.TransferServices.AsNoTracking().ToListAsync();
        }

        // 1. Destinations / Cities
        var destinations = await _db.Destinations.AsNoTracking().Where(d => d.IsActive).ToListAsync();
        foreach (var d in destinations)
        {
            if (!string.IsNullOrEmpty(query) &&
                !d.Name.ToLowerInvariant().Contains(query) &&
                !d.Country.ToLowerInvariant().Contains(query))
            {
                continue;
            }

            int itemCount = 0;
            string unitLabel = "options";

            if (mod == "HOTEL")
            {
                var dNameLower = d.Name.ToLowerInvariant();
                var cityKey = dNameLower.Split(' ')[0];
                var dSlug = d.Id.ToLowerInvariant();

                itemCount = allHotels?.Count(h =>
                {
                    var hBrand = h.BrandId.ToLower();
                    bool brandMatch = brandAliases.Count == 0 || brandAliases.Any(b => hBrand.Contains(b)) || h.IsDemo;
                    if (!brandMatch) return false;

                    var hCity = h.City.ToLower();
                    var hId = h.Id.ToLower();

                    if (hCity.Contains(dNameLower) || dNameLower.Contains(hCity)) return true;
                    if (cityKey.Length >= 4 && (hCity.Contains(cityKey) || cityKey.Contains(hCity))) return true;
                    if (dSlug.Contains("scotland") && (hId.Contains("scotland") || hCity.Contains("edinburgh"))) return true;
                    if (dSlug.Contains("bali") && hCity.Contains("bali")) return true;

                    return false;
                }) ?? 0;
                unitLabel = itemCount == 1 ? "hotel" : "hotels";
            }
            else if (mod == "TOUR")
            {
                var dNameLower = d.Name.ToLowerInvariant();
                var dCtryLower = d.Country.ToLowerInvariant();
                itemCount = allTours?.Count(t =>
                    (brandAliases.Count == 0 || brandAliases.Any(b => t.BrandId.ToLower().Contains(b)) || t.IsDemo) &&
                    (t.City.ToLower().Contains(dNameLower) || dNameLower.Contains(t.City.ToLower()) ||
                     t.Country.ToLower().Contains(dCtryLower))) ?? 0;
                unitLabel = itemCount == 1 ? "tour" : "tours";
            }
            else if (mod == "PACKAGE")
            {
                var dNameLower = d.Name.ToLowerInvariant();
                var dCtryLower = d.Country.ToLowerInvariant();
                itemCount = allPackages?.Count(p =>
                    (brandAliases.Count == 0 || brandAliases.Any(b => p.BrandId.ToLower().Contains(b))) &&
                    ((p.Destinations != null && p.Destinations.Any(x => x.ToLower().Contains(dNameLower) || dNameLower.Contains(x.ToLower()))) ||
                     (p.Title != null && p.Title.ToLower().Contains(dNameLower)) ||
                     (p.Subtitle != null && p.Subtitle.ToLower().Contains(dNameLower)))) ?? 0;
                unitLabel = itemCount == 1 ? "package" : "packages";
            }
            else if (mod == "TRANSFER")
            {
                var dNameLower = d.Name.ToLowerInvariant();
                var dCtryLower = d.Country.ToLowerInvariant();
                itemCount = allTransfers?.Count(t =>
                    (brandAliases.Count == 0 || brandAliases.Any(b => t.BrandId.ToLower().Contains(b))) &&
                    (t.City.ToLower().Contains(dNameLower) || dNameLower.Contains(t.City.ToLower()) ||
                     t.Country.ToLower().Contains(dCtryLower) ||
                     (t.From != null && t.From.City.ToLower().Contains(dNameLower)) ||
                     (t.To != null && t.To.City.ToLower().Contains(dNameLower)))) ?? 0;
                unitLabel = itemCount == 1 ? "transfer" : "transfers";
            }
            else
            {
                itemCount = 1;
            }

            // Only return destinations that have at least 1 item for the requested module
            if (!string.IsNullOrEmpty(mod) && itemCount <= 0)
            {
                continue;
            }

            list.Add(new LocationSuggestionDto
            {
                Id = $"city-{d.Id}",
                Name = d.Name,
                Label = $"{d.Name}, {d.Country}",
                City = d.Name,
                Country = d.Country,
                Type = "city",
                Count = itemCount > 0 ? itemCount : null,
                Subtitle = itemCount > 0 ? $"{d.Country} • {itemCount} {unitLabel}" : d.Country
            });
        }

        // 2. Airports (FLIGHT / TRANSFER)
        if (string.IsNullOrEmpty(mod) || mod == "FLIGHT" || mod == "TRANSFER")
        {
            var flights = await _db.FlightOffers.AsNoTracking().ToListAsync();
            foreach (var f in flights)
            {
                if (!string.IsNullOrEmpty(f.OriginCity) && !string.IsNullOrEmpty(f.OriginAirport))
                {
                    if (string.IsNullOrEmpty(query) ||
                        f.OriginCity.ToLowerInvariant().Contains(query) ||
                        f.OriginAirport.ToLowerInvariant().Contains(query))
                    {
                        list.Add(new LocationSuggestionDto
                        {
                            Id = $"apt-{f.OriginAirport.ToLowerInvariant()}",
                            Name = $"{f.OriginCity} ({f.OriginAirport})",
                            Label = $"{f.OriginCity} ({f.OriginAirport})",
                            City = f.OriginCity,
                            Country = "International",
                            Type = "airport",
                            Code = f.OriginAirport,
                            Count = 1,
                            Subtitle = "Commercial Airport"
                        });
                    }
                }

                if (!string.IsNullOrEmpty(f.DestinationCity) && !string.IsNullOrEmpty(f.DestinationAirport))
                {
                    if (string.IsNullOrEmpty(query) ||
                        f.DestinationCity.ToLowerInvariant().Contains(query) ||
                        f.DestinationAirport.ToLowerInvariant().Contains(query))
                    {
                        list.Add(new LocationSuggestionDto
                        {
                            Id = $"apt-{f.DestinationAirport.ToLowerInvariant()}",
                            Name = $"{f.DestinationCity} ({f.DestinationAirport})",
                            Label = $"{f.DestinationCity} ({f.DestinationAirport})",
                            City = f.DestinationCity,
                            Country = "International",
                            Type = "airport",
                            Code = f.DestinationAirport,
                            Count = 1,
                            Subtitle = "Commercial Airport"
                        });
                    }
                }
            }
        }

        // 3. Hotels (HOTEL / TRANSFER)
        if (string.IsNullOrEmpty(mod) || mod == "HOTEL" || mod == "TRANSFER")
        {
            var hotels = (allHotels ?? await _db.Hotels.AsNoTracking().ToListAsync())
                .Where(h => brandAliases.Count == 0 || brandAliases.Any(b => h.BrandId.ToLower().Contains(b)) || h.IsDemo)
                .Take(30)
                .ToList();
            foreach (var h in hotels)
            {
                if (string.IsNullOrEmpty(query) ||
                    h.Name.ToLowerInvariant().Contains(query) ||
                    h.City.ToLowerInvariant().Contains(query))
                {
                    list.Add(new LocationSuggestionDto
                    {
                        Id = $"hotel-{h.Id}",
                        Name = h.Name,
                        Label = $"{h.Name}, {h.City}",
                        City = h.City,
                        Country = h.Country,
                        Type = "hotel",
                        Count = 1,
                        Subtitle = $"{h.StarRating} • {h.PropertyCategory} in {h.City}"
                    });
                }
            }
        }

        // 3b. Transfer Specific Locations (Airport, Hotel, Address)
        if (mod == "TRANSFER")
        {
            var popularAddresses = new[]
            {
                new { Name = "Downtown Dubai (Burj Khalifa)", City = "Dubai", Country = "UAE", Sub = "Landmark & City Center" },
                new { Name = "Dubai Marina Walk", City = "Dubai", Country = "UAE", Sub = "Waterfront Promenade" },
                new { Name = "Palm Jumeirah Boardwalk", City = "Dubai", Country = "UAE", Sub = "Luxury Island Resort District" },
                new { Name = "Deira City Centre", City = "Dubai", Country = "UAE", Sub = "Commercial Hub & Metro" },
                new { Name = "Yas Island (Abu Dhabi)", City = "Abu Dhabi", Country = "UAE", Sub = "Entertainment & Theme Parks" }
            };

            foreach (var addr in popularAddresses)
            {
                if (string.IsNullOrEmpty(query) || addr.Name.ToLowerInvariant().Contains(query) || addr.City.ToLowerInvariant().Contains(query))
                {
                    list.Add(new LocationSuggestionDto
                    {
                        Id = $"addr-{addr.Name.ToLowerInvariant().Replace(" ", "-")}",
                        Name = addr.Name,
                        Label = $"{addr.Name}, {addr.City}",
                        City = addr.City,
                        Country = addr.Country,
                        Type = "address",
                        Count = 1,
                        Subtitle = addr.Sub
                    });
                }
            }

            var transfers = await _db.TransferServices.AsNoTracking().ToListAsync();
            foreach (var tr in transfers)
            {
                if (tr.From != null && !string.IsNullOrWhiteSpace(tr.From.Name))
                {
                    if (string.IsNullOrEmpty(query) || tr.From.Name.ToLowerInvariant().Contains(query) || tr.From.City.ToLowerInvariant().Contains(query))
                    {
                        var isAirport = tr.From.Name.ToLowerInvariant().Contains("airport") || !string.IsNullOrWhiteSpace(tr.From.Code);
                        var isHotel = tr.From.Name.ToLowerInvariant().Contains("hotel") || tr.From.Name.ToLowerInvariant().Contains("resort");
                        list.Add(new LocationSuggestionDto
                        {
                            Id = $"trf-loc-from-{tr.Id}",
                            Name = tr.From.Name,
                            Label = $"{tr.From.Name} ({tr.City})",
                            City = tr.City,
                            Country = tr.Country,
                            Type = isAirport ? "airport" : isHotel ? "hotel" : "address",
                            Code = tr.From.Code,
                            Count = 1,
                            Subtitle = isAirport ? "Airport Terminal / Gate" : isHotel ? "Hotel / Resort Accommodation" : "Street Address / Landmark"
                        });
                    }
                }

                if (tr.To != null && !string.IsNullOrWhiteSpace(tr.To.Name))
                {
                    if (string.IsNullOrEmpty(query) || tr.To.Name.ToLowerInvariant().Contains(query) || tr.To.City.ToLowerInvariant().Contains(query))
                    {
                        var isAirport = tr.To.Name.ToLowerInvariant().Contains("airport") || !string.IsNullOrWhiteSpace(tr.To.Code);
                        var isHotel = tr.To.Name.ToLowerInvariant().Contains("hotel") || tr.To.Name.ToLowerInvariant().Contains("resort");
                        list.Add(new LocationSuggestionDto
                        {
                            Id = $"trf-loc-to-{tr.Id}",
                            Name = tr.To.Name,
                            Label = $"{tr.To.Name} ({tr.City})",
                            City = tr.City,
                            Country = tr.Country,
                            Type = isAirport ? "airport" : isHotel ? "hotel" : "address",
                            Code = tr.To.Code,
                            Count = 1,
                            Subtitle = isAirport ? "Airport Terminal / Gate" : isHotel ? "Hotel / Resort Accommodation" : "Street Address / Landmark"
                        });
                    }
                }
            }
        }

        // 4. Tours & Attractions (TOUR)
        if (string.IsNullOrEmpty(mod) || mod == "TOUR")
        {
            var tours = (allTours ?? await _db.Tours.AsNoTracking().ToListAsync())
                .Where(t => brandAliases.Count == 0 || brandAliases.Any(b => t.BrandId.ToLower().Contains(b)) || t.IsDemo)
                .Take(30)
                .ToList();
            foreach (var t in tours)
            {
                if (string.IsNullOrEmpty(query) ||
                    t.Title.ToLowerInvariant().Contains(query) ||
                    t.City.ToLowerInvariant().Contains(query))
                {
                    list.Add(new LocationSuggestionDto
                    {
                        Id = $"tour-{t.Id}",
                        Name = t.Title,
                        Label = $"{t.Title} ({t.City})",
                        City = t.City,
                        Country = t.Country,
                        Type = "attraction",
                        Count = 1,
                        Subtitle = $"{t.Category} • {t.Duration}"
                    });
                }
            }
        }

        // 5. Countries (VISA)
        if (mod == "VISA")
        {
            var countries = destinations
                .Select(d => d.Country)
                .Distinct(StringComparer.OrdinalIgnoreCase);

            foreach (var c in countries)
            {
                if (string.IsNullOrEmpty(query) || c.ToLowerInvariant().Contains(query))
                {
                    list.Add(new LocationSuggestionDto
                    {
                        Id = $"country-{c.ToLowerInvariant().Replace(" ", "-")}",
                        Name = c,
                        Label = c,
                        City = "",
                        Country = c,
                        Type = "country",
                        Count = 1,
                        Subtitle = "Destination Country"
                    });
                }
            }
        }

        // 6. Ports (CRUISE)
        if (mod == "CRUISE")
        {
            var cruises = await _db.Cruises.AsNoTracking().Take(20).ToListAsync();
            foreach (var cr in cruises)
            {
                if (string.IsNullOrEmpty(query) ||
                    cr.DeparturePort.ToLowerInvariant().Contains(query) ||
                    cr.City.ToLowerInvariant().Contains(query))
                {
                    list.Add(new LocationSuggestionDto
                    {
                        Id = $"port-{cr.Id}",
                        Name = cr.DeparturePort,
                        Label = $"{cr.DeparturePort} ({cr.City})",
                        City = cr.DeparturePort,
                        Country = cr.Country,
                        Type = "port",
                        Count = 1,
                        Subtitle = $"{cr.ShipName} • {cr.DurationNights} Nights"
                    });
                }
            }
        }

        // Filter by type if explicitly requested
        if (!string.IsNullOrWhiteSpace(type))
        {
            list = list.Where(x => string.Equals(x.Type, type.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
        }

        // Deduplicate by Label
        var distinct = list
            .GroupBy(x => x.Label, StringComparer.OrdinalIgnoreCase)
            .Select(g => g.First())
            .Take(20)
            .ToList();

        return Ok(distinct);
    }
}
