namespace TravelApp.Api.Models;

public static class PriceHelper
{
    public static void ValidatePrice(decimal price, string? currency, List<string> dataIssues)
    {
        if (price <= 0)
        {
            if (!dataIssues.Contains("Price is missing or <= 0 (Price on request)"))
            {
                dataIssues.Add("Price is missing or <= 0 (Price on request)");
            }
        }

        if (string.IsNullOrWhiteSpace(currency))
        {
            if (!dataIssues.Contains("Currency is missing"))
            {
                dataIssues.Add("Currency is missing");
            }
        }
    }
}
