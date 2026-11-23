using Microsoft.AspNetCore.Mvc;

namespace TravelApp.Api.Controllers;

public class CountryDto
{
    public string Iso { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Flag { get; set; } = string.Empty;
    public string FlagUrl => $"/flags/{Iso.ToLowerInvariant()}.svg";
}

[ApiController]
[Route("api/[controller]")]
public class CountriesController : ControllerBase
{
    private static readonly List<CountryDto> CountriesList = new()
    {
        new() { Iso = "IN", Name = "India", Flag = "🇮🇳" },
        new() { Iso = "AE", Name = "United Arab Emirates", Flag = "🇦🇪" },
        new() { Iso = "US", Name = "United States", Flag = "🇺🇸" },
        new() { Iso = "GB", Name = "United Kingdom", Flag = "🇬🇧" },
        new() { Iso = "SG", Name = "Singapore", Flag = "🇸🇬" },
        new() { Iso = "TH", Name = "Thailand", Flag = "🇹🇭" },
        new() { Iso = "MY", Name = "Malaysia", Flag = "🇲🇾" },
        new() { Iso = "ID", Name = "Indonesia", Flag = "🇮🇩" },
        new() { Iso = "SA", Name = "Saudi Arabia", Flag = "🇸🇦" },
        new() { Iso = "QA", Name = "Qatar", Flag = "🇶🇦" },
        new() { Iso = "OM", Name = "Oman", Flag = "🇴🇲" },
        new() { Iso = "AU", Name = "Australia", Flag = "🇦🇺" },
        new() { Iso = "CA", Name = "Canada", Flag = "🇨🇦" },
        new() { Iso = "FR", Name = "France", Flag = "🇫🇷" },
        new() { Iso = "DE", Name = "Germany", Flag = "🇩🇪" },
        new() { Iso = "IT", Name = "Italy", Flag = "🇮🇹" },
        new() { Iso = "ES", Name = "Spain", Flag = "🇪🇸" },
        new() { Iso = "CH", Name = "Switzerland", Flag = "🇨🇭" },
        new() { Iso = "JP", Name = "Japan", Flag = "🇯🇵" },
        new() { Iso = "KR", Name = "South Korea", Flag = "🇰🇷" },
        new() { Iso = "MV", Name = "Maldives", Flag = "🇲🇻" },
        new() { Iso = "LK", Name = "Sri Lanka", Flag = "🇱🇰" },
        new() { Iso = "NP", Name = "Nepal", Flag = "🇳🇵" },
        new() { Iso = "VN", Name = "Vietnam", Flag = "🇻🇳" },
        new() { Iso = "TR", Name = "Turkey", Flag = "🇹🇷" },
        new() { Iso = "ZA", Name = "South Africa", Flag = "🇿🇦" },
        new() { Iso = "NZ", Name = "New Zealand", Flag = "🇳🇿" },
        new() { Iso = "NL", Name = "Netherlands", Flag = "🇳🇱" },
        new() { Iso = "EG", Name = "Egypt", Flag = "🇪🇬" },
        new() { Iso = "MU", Name = "Mauritius", Flag = "🇲🇺" }
    };

    [HttpGet]
    public ActionResult<IEnumerable<CountryDto>> GetAll([FromQuery] string? q = null)
    {
        if (string.IsNullOrWhiteSpace(q))
        {
            return Ok(CountriesList);
        }

        var search = q.Trim().ToLowerInvariant();
        var matches = CountriesList.Where(c =>
            c.Name.ToLowerInvariant().Contains(search) ||
            c.Iso.ToLowerInvariant().Contains(search)
        ).ToList();

        return Ok(matches);
    }
}
