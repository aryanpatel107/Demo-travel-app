using System.ComponentModel.DataAnnotations;

namespace TravelApp.Api.Models;

/// <summary>
/// Exchange rate entity for currency conversion.
/// Seeded with demo rates clearly marked with Source = "demo rates".
/// </summary>
public class ExchangeRate
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Required]
    [MaxLength(8)]
    public string FromCurrency { get; set; } = "INR";

    [Required]
    [MaxLength(8)]
    public string ToCurrency { get; set; } = "USD";

    public decimal Rate { get; set; }

    [Required]
    [MaxLength(64)]
    public string Source { get; set; } = "demo rates";

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
