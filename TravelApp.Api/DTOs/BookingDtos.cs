using System.ComponentModel.DataAnnotations;

namespace TravelApp.Api.DTOs;

public class CreateBookingRequestDto
{
    [Required]
    public string ModuleType { get; set; } = string.Empty; // HOTEL, TOUR, PACKAGE, FLIGHT, TRANSFER, VISA, RESTAURANT, BUILDPACKAGE, CRUISE, CARRENTAL

    [Required]
    public string ItemId { get; set; } = string.Empty;

    public string? ItemTitle { get; set; }
    public string? ItemSubtitle { get; set; }
    public string? ItemImage { get; set; }

    public string? BrandId { get; set; }
    public string? UserId { get; set; }

    [Required]
    [MinLength(2)]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string CustomerEmail { get; set; } = string.Empty;

    [Required]
    [MinLength(5)]
    public string CustomerPhone { get; set; } = string.Empty;

    public string? SpecialRequests { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }

    public string? OptionName { get; set; } // RoomType, CabinType, Vehicle, VisaType, DiningTime, FlightClass

    public int GuestsCount { get; set; } = 1;
    public int AdultsCount { get; set; } = 1;
    public int ChildrenCount { get; set; } = 0;
    public int InfantsCount { get; set; } = 0;

    public string? GuestDetailsJson { get; set; }

    public decimal? ClientEstimatedPrice { get; set; }
    public string? Currency { get; set; }

    public string? BookingDetailsJson { get; set; } // Add-ons, pickup address, flight number, dining note, custom combo details
}

public class UpdateBookingStatusDto
{
    [Required]
    public string Status { get; set; } = string.Empty; // Confirmed, Voucher Issued, Pending, Cancelled, Completed
    public string? Notes { get; set; }
}

public class CancelBookingDto
{
    public string? Reason { get; set; }
}

public class BuildPackageCalculateRequestDto
{
    public string? BrandId { get; set; }
    public string? UserId { get; set; }
    public string Destination { get; set; } = string.Empty;
    public int Nights { get; set; } = 4;
    public string? HotelId { get; set; }
    public string? RoomTypeId { get; set; }
    public string? FlightOfferId { get; set; }
    public string? TransferServiceId { get; set; }
    public List<string>? TourIds { get; set; }
    public int AdultsCount { get; set; } = 2;
    public int ChildrenCount { get; set; } = 0;
}

public class BuildPackageCalculateResponseDto
{
    public decimal HotelTotal { get; set; }
    public decimal FlightTotal { get; set; }
    public decimal TransferTotal { get; set; }
    public decimal ToursTotal { get; set; }
    public decimal Subtotal { get; set; }
    public int DiscountPercentage { get; set; } = 20;
    public decimal DiscountAmount { get; set; }
    public decimal GrandTotal { get; set; }
    public string Currency { get; set; } = "INR";
    public List<string> InclusionsSummary { get; set; } = new();
}

