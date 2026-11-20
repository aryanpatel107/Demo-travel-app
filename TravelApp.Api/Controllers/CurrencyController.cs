using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CurrencyController : ControllerBase
{
    private readonly AppDbContext _db;

    public CurrencyController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// GET /api/currency/rates?base=INR
    /// Returns current exchange rates clearly marked with disclaimer "demo rates".
    /// </summary>
    [HttpGet("rates")]
    [HttpGet]
    public async Task<ActionResult<object>> GetRates([FromQuery] string? @base = "INR")
    {
        var baseCur = string.IsNullOrWhiteSpace(@base) ? "INR" : @base.Trim().ToUpperInvariant();
        var allRates = await _db.ExchangeRates.AsNoTracking().ToListAsync();

        var ratesDict = new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase);
        ratesDict[baseCur] = 1.0m;

        // Populate direct rates from the requested base currency
        foreach (var r in allRates.Where(r => r.FromCurrency.Equals(baseCur, StringComparison.OrdinalIgnoreCase)))
        {
            ratesDict[r.ToCurrency] = r.Rate;
        }

        // Cross-calculate if base is not INR and direct rate not present
        if (!baseCur.Equals("INR", StringComparison.OrdinalIgnoreCase) && ratesDict.TryGetValue("INR", out var baseToInr) && baseToInr > 0)
        {
            foreach (var r in allRates.Where(r => r.FromCurrency.Equals("INR", StringComparison.OrdinalIgnoreCase)))
            {
                if (!ratesDict.ContainsKey(r.ToCurrency))
                {
                    ratesDict[r.ToCurrency] = Math.Round(baseToInr * r.Rate, 6);
                }
            }
        }

        return Ok(new
        {
            BaseCurrency = baseCur,
            Disclaimer = "demo rates",
            UpdatedAt = DateTime.UtcNow,
            Rates = ratesDict,
            Items = allRates
        });
    }

    /// <summary>
    /// GET /api/currency/convert?amount=100&from=INR&to=USD
    /// Converts an amount between currencies using demo exchange rates.
    /// </summary>
    [HttpGet("convert")]
    public async Task<ActionResult<object>> Convert(
        [FromQuery] decimal amount,
        [FromQuery] string from = "INR",
        [FromQuery] string to = "USD")
    {
        var fromCur = from.Trim().ToUpperInvariant();
        var toCur = to.Trim().ToUpperInvariant();

        if (fromCur == toCur)
        {
            return Ok(new
            {
                Amount = amount,
                From = fromCur,
                To = toCur,
                Rate = 1.0m,
                Converted = amount,
                Disclaimer = "demo rates"
            });
        }

        var directRate = await _db.ExchangeRates.AsNoTracking()
            .FirstOrDefaultAsync(r => r.FromCurrency == fromCur && r.ToCurrency == toCur);

        decimal rate = 1.0m;
        if (directRate != null)
        {
            rate = directRate.Rate;
        }
        else
        {
            // Reverse rate check
            var reverseRate = await _db.ExchangeRates.AsNoTracking()
                .FirstOrDefaultAsync(r => r.FromCurrency == toCur && r.ToCurrency == fromCur);
            if (reverseRate != null && reverseRate.Rate > 0)
            {
                rate = Math.Round(1.0m / reverseRate.Rate, 6);
            }
        }

        var converted = Math.Round(amount * rate, 2);

        return Ok(new
        {
            Amount = amount,
            From = fromCur,
            To = toCur,
            Rate = rate,
            Converted = converted,
            Disclaimer = "demo rates"
        });
    }
}
