using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

public record ModuleHomeHeroDto(
    string Title,
    string Subtitle,
    string? Badge = null,
    string? Module = null
);

public record SearchFieldOptionDto(
    string Label,
    string Value
);

public record SearchFieldDto(
    string Key,
    string Name, // Alias for Key for backwards compatibility
    string Type,
    string Label,
    string? Placeholder = null,
    bool Required = false,
    string? DataSource = null,
    string? OptionsJson = null,
    List<SearchFieldOptionDto>? Options = null,
    string? DefaultRule = null,
    string? MinRule = null,
    string? Group = null,
    int Order = 0,
    string? SwapWith = null,
    JsonElement? Rules = null
);

public record ModuleHomeSearchDto(
    string ActionUrl,
    List<SearchFieldDto> Fields,
    string? SubmitLabel = null
);

public record ModuleHomeSectionResponseDto(
    string Id,
    string Module,
    string Type,
    string Title,
    string Subtitle,
    int Order,
    string? Theme,
    string CardType,
    string DataSourceEndpoint,
    string DataSource, // full URL or path with default params
    string? DataSourceParams,
    string? ExpandBy,
    int? ExpandTop,
    string? ExpandTitleTemplate,
    int MinItems,
    string? ViewAllHref,
    bool IsActive,
    string? FilterEndpoint = null
);

public record ModuleFeatureCardDto(
    string Id,
    string Module,
    string Icon,
    string Title,
    string Text,
    string? ColorToken,
    int Order
);

public record ModuleLinkItemDto(
    string Id,
    string Label,
    string Href,
    int Order
);

public record ModuleLinkGroupDto(
    string Id,
    string Module,
    string GroupTitle,
    string Title, // alias for GroupTitle
    int Order,
    List<ModuleLinkItemDto> Links
);

public record ModuleBannerDto(
    string Id,
    string Module,
    string ImageUrl,
    string Title,
    string Href,
    int Order
);

public record ModuleHomeResponseDto(
    string Module,
    ModuleHomeHeroDto Hero,
    ModuleHomeSearchDto Search,
    List<ModuleHomeSectionResponseDto> Sections,
    List<ModuleFeatureCardDto> FeatureCards,
    List<ModuleLinkGroupDto> LinkGroups,
    List<ModuleBannerDto> Banners
);

[ApiController]
[Route("api/module-home")]
public class ModuleHomeController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public ModuleHomeController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet("{module}")]
    public async Task<ActionResult<ModuleHomeResponseDto>> GetModuleHome(string module)
    {
        if (string.IsNullOrWhiteSpace(module))
        {
            return BadRequest(new { message = "Module parameter is required." });
        }

        var normalized = NormalizeModuleName(module);
        if (normalized == null)
        {
            return NotFound(new { message = $"Module layout not found for '{module}'." });
        }

        // Ensure database layout data is seeded if empty or missing updated sections
        if (!await _db.ModuleHomeSections.AnyAsync(s => s.Module == normalized) ||
            (normalized == "TOUR" && !await _db.ModuleHomeSections.AnyAsync(s => s.Id == "sec-tour-best-cities")) ||
            (normalized == "PACKAGE" && !await _db.ModuleHomeSections.AnyAsync(s => s.Id == "sec-pkg-seo")) ||
            (normalized == "VISA" && !await _db.ModuleHomeSections.AnyAsync(s => s.Id == "sec-visa-banners")) ||
            (normalized == "RESTAURANT" && !await _db.ModuleHomeSections.AnyAsync(s => s.Id == "sec-rest-links" && s.Order >= 20)))
        {
            ModuleHomeLayoutSeeder.Seed(_db);
        }

        // 1. Hero
        var hero = GetModuleHero(normalized);

        // 2. Search Fields
        var searchFieldsFromDb = await _db.ModuleSearchFields.AsNoTracking()
            .Where(f => f.Module == normalized)
            .OrderBy(f => f.Order)
            .ToListAsync();

        var searchFields = searchFieldsFromDb.Select(f =>
        {
            List<SearchFieldOptionDto>? options = null;
            if (!string.IsNullOrWhiteSpace(f.OptionsJson))
            {
                try
                {
                    options = JsonSerializer.Deserialize<List<SearchFieldOptionDto>>(f.OptionsJson, new JsonSerializerOptions
                    {
                        PropertyNameCaseInsensitive = true
                    });
                }
                catch
                {
                    // Ignore JSON parsing errors
                }
            }

            JsonElement? rulesObj = null;
            if (!string.IsNullOrWhiteSpace(f.RulesJson))
            {
                try
                {
                    rulesObj = JsonSerializer.Deserialize<JsonElement>(f.RulesJson);
                }
                catch
                {
                    // Ignore JSON parsing errors
                }
            }

            return new SearchFieldDto(
                Key: f.Key,
                Name: f.Key,
                Type: f.Type,
                Label: f.Label,
                Placeholder: f.Placeholder,
                Required: f.Required,
                DataSource: f.DataSource,
                OptionsJson: f.OptionsJson,
                Options: options,
                DefaultRule: f.DefaultRule,
                MinRule: f.MinRule,
                Group: f.Group,
                Order: f.Order,
                SwapWith: f.SwapWith,
                Rules: rulesObj
            );
        }).ToList();

        var search = new ModuleHomeSearchDto(
            ActionUrl: GetModuleActionUrl(normalized),
            Fields: searchFields,
            SubmitLabel: GetModuleSubmitLabel(normalized)
        );

        // 3. Sections with Server-Side Expansion & Active-only filter
        var rawSections = await _db.ModuleHomeSections.AsNoTracking()
            .Where(s => s.Module == normalized && s.IsActive)
            .OrderBy(s => s.Order)
            .ToListAsync();

        var expandedSections = new List<ModuleHomeSectionResponseDto>();
        foreach (var sec in rawSections)
        {
            if (!string.IsNullOrWhiteSpace(sec.ExpandBy))
            {
                var expansionValues = await GetTopExpansionValuesAsync(normalized, sec.ExpandBy, sec.ExpandTop ?? 3);
                if (expansionValues.Count > 0)
                {
                    int index = 0;
                    foreach (var val in expansionValues)
                    {
                        var titleTemplate = !string.IsNullOrWhiteSpace(sec.ExpandTitleTemplate) ? sec.ExpandTitleTemplate : sec.Title;
                        var title = titleTemplate.Replace("{value}", val);
                        var subtitle = (sec.Subtitle ?? "").Replace("{value}", val);
                        var safeSlug = val.ToLowerInvariant().Replace(" ", "-");
                        var newParams = MergeParams(sec.DataSourceParams, sec.ExpandBy.ToLowerInvariant(), val);
                        var dataSource = BuildDataSourceUrl(sec.DataSourceEndpoint, newParams);
                        var viewAll = !string.IsNullOrWhiteSpace(sec.ViewAllHref)
                            ? $"{sec.ViewAllHref}?{sec.ExpandBy.ToLowerInvariant()}={Uri.EscapeDataString(val)}"
                            : $"{GetModuleActionUrl(normalized)}?{sec.ExpandBy.ToLowerInvariant()}={Uri.EscapeDataString(val)}";

                        expandedSections.Add(new ModuleHomeSectionResponseDto(
                            Id: $"{sec.Id}-{safeSlug}",
                            Module: sec.Module,
                            Type: sec.Type,
                            Title: title,
                            Subtitle: subtitle,
                            Order: sec.Order * 10 + index,
                            Theme: sec.Theme,
                            CardType: sec.CardType,
                            DataSourceEndpoint: sec.DataSourceEndpoint,
                            DataSource: dataSource,
                            DataSourceParams: newParams,
                            ExpandBy: sec.ExpandBy,
                            ExpandTop: sec.ExpandTop,
                            ExpandTitleTemplate: sec.ExpandTitleTemplate,
                            MinItems: sec.MinItems,
                            ViewAllHref: viewAll,
                            IsActive: true,
                            FilterEndpoint: sec.FilterEndpoint
                        ));
                        index++;
                    }
                }
                else
                {
                    // Fallback if no expansion values returned
                    expandedSections.Add(MapSectionToDto(sec, normalized));
                }
            }
            else
            {
                expandedSections.Add(MapSectionToDto(sec, normalized));
            }
        }

        // 4. Feature Cards
        var featureCards = await _db.ModuleFeatureCards.AsNoTracking()
            .Where(c => c.Module == normalized)
            .OrderBy(c => c.Order)
            .Select(c => new ModuleFeatureCardDto(
                c.Id,
                c.Module,
                c.Icon,
                c.Title,
                c.Text,
                c.ColorToken,
                c.Order
            ))
            .ToListAsync();

        // 5. Link Groups with Links
        var linkGroups = await _db.ModuleLinkGroups.AsNoTracking()
            .Where(g => g.Module == normalized)
            .Include(g => g.Links)
            .OrderBy(g => g.Order)
            .Select(g => new ModuleLinkGroupDto(
                g.Id,
                g.Module,
                g.GroupTitle,
                g.GroupTitle,
                g.Order,
                g.Links.OrderBy(l => l.Order).Select(l => new ModuleLinkItemDto(
                    l.Id,
                    l.Label,
                    l.Href,
                    l.Order
                )).ToList()
            ))
            .ToListAsync();

        // 6. Banners
        var banners = await _db.ModuleBanners.AsNoTracking()
            .Where(b => b.Module == normalized)
            .OrderBy(b => b.Order)
            .Select(b => new ModuleBannerDto(
                b.Id,
                b.Module,
                b.ImageUrl,
                b.Title,
                b.Href,
                b.Order
            ))
            .ToListAsync();

        var response = new ModuleHomeResponseDto(
            Module: normalized,
            Hero: hero,
            Search: search,
            Sections: expandedSections,
            FeatureCards: featureCards,
            LinkGroups: linkGroups,
            Banners: banners
        );

        return Ok(response);
    }

    private static string? NormalizeModuleName(string module)
    {
        var m = module.Trim().ToUpperInvariant();
        return m switch
        {
            "HOTEL" or "HOTELS" => "HOTEL",
            "TOUR" or "TOURS" => "TOUR",
            "PACKAGE" or "PACKAGES" or "HOLIDAY" or "HOLIDAYS" => "PACKAGE",
            "FLIGHT" or "FLIGHTS" => "FLIGHT",
            "TRANSFER" or "TRANSFERS" => "TRANSFER",
            "VISA" or "VISAS" => "VISA",
            "RESTAURANT" or "RESTAURANTS" or "DINING" => "RESTAURANT",
            "BUILDPACKAGE" or "BUILD-PACKAGE" or "CUSTOM-ITINERARY" or "BUILDPACKAGES" => "BUILDPACKAGE",
            "CRUISE" or "CRUISES" => "CRUISE",
            _ => null
        };
    }

    private static string GetModuleActionUrl(string normalizedModule) => normalizedModule switch
    {
        "HOTEL" => "/hotels",
        "TOUR" => "/tours",
        "PACKAGE" => "/packages",
        "FLIGHT" => "/flights",
        "TRANSFER" => "/transfers",
        "VISA" => "/visas",
        "RESTAURANT" => "/restaurants",
        "BUILDPACKAGE" => "/build-package",
        "CRUISE" => "/cruises",
        _ => "/"
    };

    private static string GetModuleSubmitLabel(string normalizedModule) => normalizedModule switch
    {
        "HOTEL" => "Search",
        "TOUR" => "Search",
        "PACKAGE" => "Search",
        "FLIGHT" => "Search Flights",
        "TRANSFER" => "Search Transfers",
        "VISA" => "Check Visa Requirements",
        "RESTAURANT" => "Find Restaurants",
        "CRUISE" => "Search Cruises",
        "BUILDPACKAGE" => "Build Custom Package",
        _ => "Search Experiences"
    };

    private static ModuleHomeHeroDto GetModuleHero(string normalizedModule) => normalizedModule switch
    {
        "HOTEL" => new(
            Title: "Luxury Stays & Handpicked Resorts",
            Subtitle: "Book verified 4-Star & 5-Star hotels, boutique heritage havelis, and luxury beach resorts with instant confirmation",
            Badge: "Verified Stays",
            Module: "HOTEL"
        ),
        "TOUR" => new(
            Title: "Top Tourist Attractions & Experiences",
            Subtitle: "Curated sightseeing tours, iconic theme parks, desert adventures, and skip-the-line attraction tickets",
            Badge: "Iconic Sightseeing",
            Module: "TOUR"
        ),
        "PACKAGE" => new(
            Title: "Curated Holiday Packages for Every Budget",
            Subtitle: "Customized holiday packages with luxury stays, sightseeing, private airport transfers, and 100% vegetarian culinary arrangements",
            Badge: "Handcrafted Holidays",
            Module: "PACKAGE"
        ),
        "FLIGHT" => new(
            Title: "Book Commercial & International Flights",
            Subtitle: "Find guaranteed lowest airfares, non-stop routes, instant digital e-tickets, and 24/7 passenger coordination",
            Badge: "Verified Airfares",
            Module: "FLIGHT"
        ),
        "TRANSFER" => new(
            Title: "Reliable Chauffeur Transfers & City Transit",
            Subtitle: "Private airport pickups, luxury sedans, family MPVs, and intercity chauffeur-driven routes with transparent fixed pricing",
            Badge: "Licensed Chauffeurs",
            Module: "TRANSFER"
        ),
        "VISA" => new(
            Title: "Express Tourist & Business E-Visas",
            Subtitle: "Fast-track document pre-screening, verified embassy submissions, and 99.4% guaranteed approval rate",
            Badge: "Fast-Track Visas",
            Module: "VISA"
        ),
        "RESTAURANT" => new(
            Title: "100% Pure Vegetarian & Jain Dining",
            Subtitle: "Handpicked vegetarian restaurants, certified Jain kitchens, authentic Gujarati thalis, and gourmet vegetarian dining worldwide",
            Badge: "Jain & Veg Food",
            Module: "RESTAURANT"
        ),
        "BUILDPACKAGE" => new(
            Title: "Build Your Custom Holiday Itinerary",
            Subtitle: "Handpick your destinations, boutique stays, chauffeur vehicles, and sightseeing tours in one seamless personalized package",
            Badge: "Custom Itinerary",
            Module: "BUILDPACKAGE"
        ),
        "CRUISE" => new(
            Title: "Luxury Ocean & River Cruise Journeys",
            Subtitle: "All-inclusive luxury staterooms, full-board dining with guaranteed pure veg & Jain galleys, and breathtaking oceanfront ports",
            Badge: "Oceanfront Staterooms",
            Module: "CRUISE"
        ),
        _ => new("Travel Experiences", "Handpicked travel arrangements", null, normalizedModule)
    };

    private async Task<List<string>> GetTopExpansionValuesAsync(string module, string expandBy, int top)
    {
        var isCity = expandBy.Equals("city", StringComparison.OrdinalIgnoreCase);

        switch (module)
        {
            case "HOTEL":
                if (isCity)
                {
                    return await _db.Hotels.AsNoTracking()
                        .Where(h => !string.IsNullOrEmpty(h.City))
                        .GroupBy(h => h.City)
                        .OrderByDescending(g => g.Count())
                        .Select(g => g.Key)
                        .Take(top)
                        .ToListAsync();
                }
                else
                {
                    return await _db.Hotels.AsNoTracking()
                        .Where(h => !string.IsNullOrEmpty(h.Country))
                        .GroupBy(h => h.Country)
                        .OrderByDescending(g => g.Count())
                        .Select(g => g.Key)
                        .Take(top)
                        .ToListAsync();
                }

            case "TOUR":
                if (isCity)
                {
                    return await _db.Tours.AsNoTracking()
                        .Where(t => !string.IsNullOrEmpty(t.City))
                        .GroupBy(t => t.City)
                        .OrderByDescending(g => g.Count())
                        .Select(g => g.Key)
                        .Take(top)
                        .ToListAsync();
                }
                else
                {
                    return await _db.Tours.AsNoTracking()
                        .Where(t => !string.IsNullOrEmpty(t.Country))
                        .GroupBy(t => t.Country)
                        .OrderByDescending(g => g.Count())
                        .Select(g => g.Key)
                        .Take(top)
                        .ToListAsync();
                }

            case "TRANSFER":
                return await _db.TransferServices.AsNoTracking()
                    .Where(t => !string.IsNullOrEmpty(t.City))
                    .GroupBy(t => t.City)
                    .OrderByDescending(g => g.Count())
                    .Select(g => g.Key)
                    .Take(top)
                    .ToListAsync();

            case "RESTAURANT":
                return await _db.RestaurantItems.AsNoTracking()
                    .Where(r => !string.IsNullOrEmpty(r.City))
                    .GroupBy(r => r.City)
                    .Where(g => g.Count() >= 3)
                    .OrderByDescending(g => g.Count())
                    .Select(g => g.Key)
                    .Take(top)
                    .ToListAsync();

            case "FLIGHT":
                return await _db.FlightOffers.AsNoTracking()
                    .Where(f => !string.IsNullOrEmpty(f.DestinationCity))
                    .GroupBy(f => f.DestinationCity)
                    .OrderByDescending(g => g.Count())
                    .Select(g => g.Key)
                    .Take(top)
                    .ToListAsync();

            case "PACKAGE":
                var pkgs = await _db.HolidayPackages.AsNoTracking().ToListAsync();
                return pkgs.SelectMany(p => p.Destinations ?? new List<string>())
                    .Where(d => !string.IsNullOrWhiteSpace(d))
                    .GroupBy(d => d)
                    .OrderByDescending(g => g.Count())
                    .Select(g => g.Key)
                    .Take(top)
                    .ToList();

            default:
                var dests = await _db.Destinations.AsNoTracking().Take(top).Select(d => d.Name).ToListAsync();
                return dests.Count > 0 ? dests : new List<string> { "Dubai", "Goa" };
        }
    }

    private static string MergeParams(string? originalJson, string key, string value)
    {
        var dict = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        if (!string.IsNullOrWhiteSpace(originalJson))
        {
            try
            {
                var parsed = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(originalJson);
                if (parsed != null)
                {
                    foreach (var kvp in parsed)
                    {
                        dict[kvp.Key] = kvp.Value.ToString();
                    }
                }
            }
            catch
            {
                // Ignore parse errors
            }
        }

        dict[key] = value;
        return JsonSerializer.Serialize(dict);
    }

    private static string BuildDataSourceUrl(string endpoint, string? paramsJson)
    {
        if (string.IsNullOrWhiteSpace(paramsJson))
        {
            return endpoint;
        }

        try
        {
            var dict = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(paramsJson);
            if (dict == null || dict.Count == 0) return endpoint;

            var qb = new List<string>();
            foreach (var kvp in dict)
            {
                qb.Add($"{Uri.EscapeDataString(kvp.Key)}={Uri.EscapeDataString(kvp.Value.ToString())}");
            }

            var separator = endpoint.Contains('?') ? "&" : "?";
            return $"{endpoint}{separator}{string.Join("&", qb)}";
        }
        catch
        {
            return endpoint;
        }
    }

    [HttpGet("/api/feature-cards")]
    public async Task<ActionResult<IEnumerable<ModuleFeatureCardDto>>> GetFeatureCards([FromQuery] string? module = null)
    {
        IQueryable<ModuleFeatureCard> query = _db.ModuleFeatureCards.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(module))
        {
            var norm = NormalizeModuleName(module) ?? module.ToUpperInvariant();
            query = query.Where(c => c.Module == norm);
        }
        var cards = await query.OrderBy(c => c.Order)
            .Select(c => new ModuleFeatureCardDto(c.Id, c.Module, c.Icon, c.Title, c.Text, c.ColorToken, c.Order))
            .ToListAsync();
        return Ok(cards);
    }

    [HttpGet("/api/link-groups")]
    public async Task<ActionResult<IEnumerable<object>>> GetLinkGroups([FromQuery] string? module = null)
    {
        IQueryable<ModuleLinkGroup> query = _db.ModuleLinkGroups.AsNoTracking().Include(g => g.Links);
        if (!string.IsNullOrWhiteSpace(module))
        {
            var norm = NormalizeModuleName(module) ?? module.ToUpperInvariant();
            query = query.Where(g => g.Module == norm);
        }
        var groups = await query.OrderBy(g => g.Order).ToListAsync();
        var projected = groups.Select(g => new
        {
            id = g.Id,
            module = g.Module,
            groupTitle = g.GroupTitle,
            order = g.Order,
            links = g.Links.OrderBy(l => l.Order).Select(l => new
            {
                id = l.Id,
                label = l.Label,
                href = l.Href,
                order = l.Order
            }).ToList()
        }).ToList();
        return Ok(projected);
    }

    private static ModuleHomeSectionResponseDto MapSectionToDto(ModuleHomeSection sec, string normalizedModule)
    {
        var dataSource = BuildDataSourceUrl(sec.DataSourceEndpoint, sec.DataSourceParams);
        var viewAll = !string.IsNullOrWhiteSpace(sec.ViewAllHref) ? sec.ViewAllHref : GetModuleActionUrl(normalizedModule);

        return new ModuleHomeSectionResponseDto(
            Id: sec.Id,
            Module: sec.Module,
            Type: sec.Type,
            Title: sec.Title,
            Subtitle: sec.Subtitle,
            Order: sec.Order,
            Theme: sec.Theme,
            CardType: sec.CardType,
            DataSourceEndpoint: sec.DataSourceEndpoint,
            DataSource: dataSource,
            DataSourceParams: sec.DataSourceParams,
            ExpandBy: sec.ExpandBy,
            ExpandTop: sec.ExpandTop,
            ExpandTitleTemplate: sec.ExpandTitleTemplate,
            MinItems: sec.MinItems,
            ViewAllHref: viewAll,
            IsActive: sec.IsActive,
            FilterEndpoint: sec.FilterEndpoint
        );
    }
}
