using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TravelApp.Api.Models;

/// <summary>
/// Defines a content section on a module home page.
/// Supports server-side expansion (e.g., top N cities by item count).
/// </summary>
public class ModuleHomeSection
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Required]
    [MaxLength(32)]
    public string Module { get; set; } = string.Empty; // HOTEL, TOUR, PACKAGE, FLIGHT, TRANSFER, VISA, RESTAURANT, BUILDPACKAGE, CRUISE

    [Required]
    [MaxLength(32)]
    public string Type { get; set; } = "grid"; // grid, row, tiles, carousel

    [Required]
    [MaxLength(256)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(512)]
    public string Subtitle { get; set; } = string.Empty;

    public int Order { get; set; }

    [MaxLength(64)]
    public string? Theme { get; set; }

    [Required]
    [MaxLength(32)]
    public string CardType { get; set; } = "package"; // hotel, tour, package, flight, vehicle, route, visa, restaurant, cruise

    [Required]
    [MaxLength(256)]
    public string DataSourceEndpoint { get; set; } = string.Empty; // e.g. /api/hotels, /api/tours

    public string? DataSourceParams { get; set; } // JSON string, e.g. {"brand":"all","category":"Hill Station"}

    [MaxLength(64)]
    public string? ExpandBy { get; set; } // city, country, or null

    public int? ExpandTop { get; set; } // e.g. 3, 5

    [MaxLength(256)]
    public string? ExpandTitleTemplate { get; set; } // e.g. "Top Things to Do in {value}"

    public int MinItems { get; set; } = 3;

    [MaxLength(256)]
    public string? ViewAllHref { get; set; }

    [MaxLength(256)]
    public string? FilterEndpoint { get; set; }

    public bool IsActive { get; set; } = true;
}

/// <summary>
/// Defines a dynamic search field for a module's hero search widget.
/// </summary>
public class ModuleSearchField
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Required]
    [MaxLength(32)]
    public string Module { get; set; } = string.Empty;

    [Required]
    [MaxLength(64)]
    public string Key { get; set; } = string.Empty; // e.g. destination, checkIn, origin

    [Required]
    [MaxLength(32)]
    public string Type { get; set; } = "text"; // autocomplete, date, select, text, radio

    [Required]
    [MaxLength(128)]
    public string Label { get; set; } = string.Empty;

    [MaxLength(256)]
    public string? Placeholder { get; set; }

    public bool Required { get; set; }

    [MaxLength(256)]
    public string? DataSource { get; set; } // e.g. /api/locations/suggest?module=HOTEL

    public string? OptionsJson { get; set; } // JSON array of options: [{"label":"...","value":"..."}]

    [MaxLength(128)]
    public string? DefaultRule { get; set; } // e.g. "now+7d", "Ahmedabad (AMD)"

    [MaxLength(128)]
    public string? MinRule { get; set; }

    [MaxLength(64)]
    public string? Group { get; set; }

    public int Order { get; set; }

    [MaxLength(64)]
    public string? SwapWith { get; set; } // e.g. "destination" for origin swap

    public string? RulesJson { get; set; } // Custom JSON rules: maxStayNights, maxRooms, etc.
}

/// <summary>
/// Trust or feature pill card shown on the module home page.
/// </summary>
public class ModuleFeatureCard
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Required]
    [MaxLength(32)]
    public string Module { get; set; } = string.Empty;

    [Required]
    [MaxLength(16)]
    public string Icon { get; set; } = "✨";

    [Required]
    [MaxLength(128)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(512)]
    public string Text { get; set; } = string.Empty;

    [MaxLength(64)]
    public string? ColorToken { get; set; } = "primary";

    public int Order { get; set; }
}

/// <summary>
/// Grouping of SEO or category links.
/// </summary>
public class ModuleLinkGroup
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Required]
    [MaxLength(32)]
    public string Module { get; set; } = string.Empty;

    [Required]
    [MaxLength(128)]
    public string GroupTitle { get; set; } = string.Empty;

    public int Order { get; set; }

    public List<ModuleLink> Links { get; set; } = new();
}

/// <summary>
/// An individual link inside a link group.
/// </summary>
public class ModuleLink
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Required]
    [MaxLength(32)]
    public string Module { get; set; } = string.Empty;

    [MaxLength(128)]
    public string? GroupTitle { get; set; }

    [Required]
    [MaxLength(128)]
    public string Label { get; set; } = string.Empty;

    [Required]
    [MaxLength(256)]
    public string Href { get; set; } = string.Empty;

    public int Order { get; set; }

    public string? ModuleLinkGroupId { get; set; }

    [ForeignKey(nameof(ModuleLinkGroupId))]
    public ModuleLinkGroup? LinkGroup { get; set; }
}

/// <summary>
/// Promotional banner for the module page.
/// </summary>
public class ModuleBanner
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Required]
    [MaxLength(32)]
    public string Module { get; set; } = string.Empty;

    [Required]
    [MaxLength(512)]
    public string ImageUrl { get; set; } = string.Empty;

    [Required]
    [MaxLength(256)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(256)]
    public string Href { get; set; } = string.Empty;

    public int Order { get; set; }
}
