using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;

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

    public LocationsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("suggest")]
    [HttpGet("autocomplete")]
    public async Task<ActionResult<IEnumerable<LocationSuggestionDto>>> Suggest(
        [FromQuery] string? q = null,
        [FromQuery] string? module = null,
        [FromQuery] string? type = null)
    {
        var query = q?.Trim().ToLowerInvariant() ?? "";
        var list = new List<LocationSuggestionDto>();

        var mod = module?.Trim().ToUpperInvariant() ?? "";

        // 1. Destinations / Cities
        var destinations = await _db.Destinations.AsNoTracking().Where(d => d.IsActive).ToListAsync();
        foreach (var d in destinations)
        {
            if (string.IsNullOrEmpty(query) ||
                d.Name.ToLowerInvariant().Contains(query) ||
                d.Country.ToLowerInvariant().Contains(query))
            {
                list.Add(new LocationSuggestionDto
                {
                    Id = $"city-{d.Id}",
                    Name = d.Name,
                    Label = $"{d.Name}, {d.Country}",
                    City = d.Name,
                    Country = d.Country,
                    Type = "city",
                    Subtitle = d.Country
                });
            }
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
                            Subtitle = "Commercial Airport"
                        });
                    }
                }
            }
        }

        // 3. Hotels (HOTEL / TRANSFER)
        if (string.IsNullOrEmpty(mod) || mod == "HOTEL" || mod == "TRANSFER")
        {
            var hotels = await _db.Hotels.AsNoTracking().Take(30).ToListAsync();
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
                        Subtitle = $"{h.StarRating} • {h.PropertyCategory} in {h.City}"
                    });
                }
            }
        }

        // 4. Tours & Attractions (TOUR)
        if (string.IsNullOrEmpty(mod) || mod == "TOUR")
        {
            var tours = await _db.Tours.AsNoTracking().Take(30).ToListAsync();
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
