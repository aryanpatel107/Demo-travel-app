using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AirportsController : ControllerBase
{
    private readonly AppDbContext _db;

    public AirportsController(AppDbContext db)
    {
        _db = db;
    }

    public record AirportDto(
        string Id,
        string Name,
        string Label,
        string City,
        string Code,
        string Country,
        string Type,
        string Subtitle
    );

    [HttpGet("suggest")]
    public async Task<ActionResult<IEnumerable<AirportDto>>> Suggest([FromQuery] string? q = null)
    {
        var query = q?.Trim().ToLowerInvariant() ?? "";
        var flights = await _db.FlightOffers.AsNoTracking().ToListAsync();

        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var result = new List<AirportDto>();

        foreach (var f in flights)
        {
            if (!string.IsNullOrWhiteSpace(f.OriginAirport) && !string.IsNullOrWhiteSpace(f.OriginCity))
            {
                var code = f.OriginAirport.Trim().ToUpperInvariant();
                var city = f.OriginCity.Trim();
                if (!seen.Contains(code))
                {
                    if (string.IsNullOrEmpty(query) ||
                        city.ToLowerInvariant().Contains(query) ||
                        code.ToLowerInvariant().Contains(query))
                    {
                        seen.Add(code);
                        result.Add(new AirportDto(
                            Id: $"apt-{code.ToLowerInvariant()}",
                            Name: $"{city} ({code})",
                            Label: $"{city} ({code})",
                            City: city,
                            Code: code,
                            Country: city.Equals("Mumbai", StringComparison.OrdinalIgnoreCase) || city.Equals("Delhi", StringComparison.OrdinalIgnoreCase) || city.Equals("Ahmedabad", StringComparison.OrdinalIgnoreCase) ? "India" : "International",
                            Type: "airport",
                            Subtitle: "Commercial Airport"
                        ));
                    }
                }
            }

            if (!string.IsNullOrWhiteSpace(f.DestinationAirport) && !string.IsNullOrWhiteSpace(f.DestinationCity))
            {
                var code = f.DestinationAirport.Trim().ToUpperInvariant();
                var city = f.DestinationCity.Trim();
                if (!seen.Contains(code))
                {
                    if (string.IsNullOrEmpty(query) ||
                        city.ToLowerInvariant().Contains(query) ||
                        code.ToLowerInvariant().Contains(query))
                    {
                        seen.Add(code);
                        result.Add(new AirportDto(
                            Id: $"apt-{code.ToLowerInvariant()}",
                            Name: $"{city} ({code})",
                            Label: $"{city} ({code})",
                            City: city,
                            Code: code,
                            Country: city.Equals("Mumbai", StringComparison.OrdinalIgnoreCase) || city.Equals("Delhi", StringComparison.OrdinalIgnoreCase) || city.Equals("Ahmedabad", StringComparison.OrdinalIgnoreCase) ? "India" : "International",
                            Type: "airport",
                            Subtitle: "Commercial Airport"
                        ));
                    }
                }
            }
        }

        return Ok(result.OrderBy(a => a.City).ToList());
    }
}
