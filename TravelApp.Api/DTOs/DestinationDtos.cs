namespace TravelApp.Api.DTOs;

public record DestinationResponseDto(
    string Id,
    string Name,
    string Country,
    string Description,
    string? LongDescription,
    string ImageUrl,
    decimal Price,
    string Currency,
    int DurationDays,
    string Duration,
    List<string> Tags,
    double Rating,
    bool IsActive,
    string? Brand,
    string PriceUnit = "person",
    List<string>? DataIssues = null,
    int HotelCount = 0,
    int TourCount = 0,
    int PackageCount = 0,
    int Count = 0,
    string Type = "international",
    bool IsDomestic = false,
    string? ParentId = null,
    string Slug = "",
    List<string>? Images = null
);
