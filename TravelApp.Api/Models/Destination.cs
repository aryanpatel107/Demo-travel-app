using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TravelApp.Api.Models;

public class Destination
{
    [Key]
    public string Id { get; set; } = string.Empty; // string slug, e.g. "bali-indonesia"
    public string Name { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    
    /// <summary>
    /// "domestic" (India) or "international" (outside India).
    /// </summary>
    public string Type { get; set; } = "international";

    /// <summary>
    /// Optional parent destination reference (e.g., country or region).
    /// </summary>
    public string? ParentId { get; set; }

    /// <summary>
    /// URL slug identifier.
    /// </summary>
    public string Slug { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;
    public string? LongDescription { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string Currency { get; set; } = "USD";
    [NotMapped]
    public string PriceUnit { get; set; } = "person";
    [NotMapped]
    public List<string> DataIssues { get; set; } = new();
    [NotMapped]
    public int HotelCount { get; set; }
    [NotMapped]
    public int TourCount { get; set; }
    [NotMapped]
    public int PackageCount { get; set; }
    [NotMapped]
    public int Count { get; set; }
    public int DurationDays { get; set; }
    public string? Duration { get; set; } // e.g. "5-7 days"
    public List<string> Tags { get; set; } = new();
    public double Rating { get; set; }
    public bool IsActive { get; set; } = true;
    public string? Brand { get; set; } // nullable, null = shown on all brands
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<WishlistItem> WishlistItems { get; set; } = new List<WishlistItem>();
}

public class DestinationImage
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Required]
    [MaxLength(128)]
    public string DestinationId { get; set; } = string.Empty;

    [Required]
    [MaxLength(512)]
    public string Url { get; set; } = string.Empty;

    [MaxLength(256)]
    public string Alt { get; set; } = string.Empty;

    [MaxLength(32)]
    public string Role { get; set; } = "main"; // "main" | "gallery"

    public int SortOrder { get; set; } = 0;
}
