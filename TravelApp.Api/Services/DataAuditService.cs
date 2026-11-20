using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;

namespace TravelApp.Api.Services;

public record DataIssueItem(
    string Module,
    string ItemId,
    string Title,
    string IssueType,
    string Details
);

public record DataIssuesReportDto(
    int TotalItemsChecked,
    int TotalIssuesFound,
    Dictionary<string, int> IssueBreakdown,
    List<DataIssueItem> Issues,
    List<string> DestinationRuleViolations
);

public record ImageItemRecord(
    string Module,
    string ItemId,
    string ItemTitle,
    string Subject,
    string Url,
    string Role,
    int DuplicateCount = 1
);

public static class DataAuditService
{
    public static async Task<DataIssuesReportDto> RunDataIssuesAuditAsync(AppDbContext db)
    {
        var issues = new List<DataIssueItem>();
        int totalItems = 0;
        var destinationViolations = new List<string>();

        // 1. HOTELS
        var hotels = await db.Hotels.AsNoTracking().ToListAsync();
        totalItems += hotels.Count;
        var hotelTitles = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);
        foreach (var h in hotels)
        {
            if (h.PriceFrom <= 0)
                issues.Add(new("HOTEL", h.Id, h.Name, "price <= 0", $"PriceFrom is {h.PriceFrom}"));
            if (string.IsNullOrWhiteSpace(h.Currency))
                issues.Add(new("HOTEL", h.Id, h.Name, "missing currency", "Currency field is null or empty"));
            if (h.Latitude == 0 && h.Longitude == 0)
                issues.Add(new("HOTEL", h.Id, h.Name, "missing coordinates", "Latitude and Longitude are 0.0"));
            if (h.Rating > 0 && h.ReviewsCount <= 0)
                issues.Add(new("HOTEL", h.Id, h.Name, "rating without review count", $"Rating is {h.Rating} but ReviewsCount is {h.ReviewsCount}"));

            if (!hotelTitles.ContainsKey(h.Name)) hotelTitles[h.Name] = new();
            hotelTitles[h.Name].Add(h.Id);
        }
        foreach (var kvp in hotelTitles.Where(kvp => kvp.Value.Count > 1))
        {
            issues.Add(new("HOTEL", string.Join(", ", kvp.Value), kvp.Key, "duplicate title", $"Title appears {kvp.Value.Count} times"));
        }

        // 2. TOURS
        var tours = await db.Tours.AsNoTracking().ToListAsync();
        totalItems += tours.Count;
        var tourTitles = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);
        foreach (var t in tours)
        {
            if (t.Price <= 0)
                issues.Add(new("TOUR", t.Id, t.Title, "price <= 0", $"Price is {t.Price}"));
            if (string.IsNullOrWhiteSpace(t.Currency))
                issues.Add(new("TOUR", t.Id, t.Title, "missing currency", "Currency field is null or empty"));
            if (t.Rating > 0 && t.ReviewsCount <= 0)
                issues.Add(new("TOUR", t.Id, t.Title, "rating without review count", $"Rating is {t.Rating} but ReviewsCount is {t.ReviewsCount}"));

            if (!tourTitles.ContainsKey(t.Title)) tourTitles[t.Title] = new();
            tourTitles[t.Title].Add(t.Id);
        }
        foreach (var kvp in tourTitles.Where(kvp => kvp.Value.Count > 1))
        {
            issues.Add(new("TOUR", string.Join(", ", kvp.Value), kvp.Key, "duplicate title", $"Title appears {kvp.Value.Count} times"));
        }

        // 3. HOLIDAY PACKAGES
        var packages = await db.HolidayPackages.AsNoTracking().ToListAsync();
        totalItems += packages.Count;
        var packageTitles = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);
        foreach (var p in packages)
        {
            if (p.Price <= 0)
                issues.Add(new("PACKAGE", p.Id, p.Title, "price <= 0", $"Price is {p.Price}"));
            if (string.IsNullOrWhiteSpace(p.Currency))
                issues.Add(new("PACKAGE", p.Id, p.Title, "missing currency", "Currency field is null or empty"));
            if (p.Rating > 0 && p.ReviewsCount <= 0)
                issues.Add(new("PACKAGE", p.Id, p.Title, "rating without review count", $"Rating is {p.Rating} but ReviewsCount is {p.ReviewsCount}"));

            if (!packageTitles.ContainsKey(p.Title)) packageTitles[p.Title] = new();
            packageTitles[p.Title].Add(p.Id);
        }
        foreach (var kvp in packageTitles.Where(kvp => kvp.Value.Count > 1))
        {
            issues.Add(new("PACKAGE", string.Join(", ", kvp.Value), kvp.Key, "duplicate title", $"Title appears {kvp.Value.Count} times"));
        }

        // 4. TRANSFERS & VEHICLES
        var transfers = await db.TransferServices.AsNoTracking().ToListAsync();
        totalItems += transfers.Count;
        var transferTitles = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);
        foreach (var trf in transfers)
        {
            if (trf.Price <= 0)
                issues.Add(new("TRANSFER", trf.Id, trf.Title, "price <= 0", $"Price is {trf.Price}"));
            if (string.IsNullOrWhiteSpace(trf.Currency))
                issues.Add(new("TRANSFER", trf.Id, trf.Title, "missing currency", "Currency field is null or empty"));
            if (trf.Rating > 0 && trf.ReviewsCount <= 0)
                issues.Add(new("TRANSFER", trf.Id, trf.Title, "rating without review count", $"Rating is {trf.Rating} but ReviewsCount is {trf.ReviewsCount}"));

            if (!transferTitles.ContainsKey(trf.Title)) transferTitles[trf.Title] = new();
            transferTitles[trf.Title].Add(trf.Id);
        }
        foreach (var kvp in transferTitles.Where(kvp => kvp.Value.Count > 1))
        {
            issues.Add(new("TRANSFER", string.Join(", ", kvp.Value), kvp.Key, "duplicate title", $"Title appears {kvp.Value.Count} times"));
        }

        var vehicles = await db.Vehicles.AsNoTracking().ToListAsync();
        totalItems += vehicles.Count;
        foreach (var v in vehicles)
        {
            if (v.MinimumFare <= 0)
                issues.Add(new("VEHICLE", v.Id, v.Name, "price <= 0", $"MinimumFare is {v.MinimumFare}"));
            if (string.IsNullOrWhiteSpace(v.Currency))
                issues.Add(new("VEHICLE", v.Id, v.Name, "missing currency", "Currency field is null or empty"));
        }

        // 5. VISAS
        var visas = await db.VisaServices.AsNoTracking().ToListAsync();
        totalItems += visas.Count;
        var visaTitles = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);
        foreach (var v in visas)
        {
            var firstType = v.VisaTypes?.FirstOrDefault();
            var visaPrice = firstType?.Fees ?? 0m;
            var visaCurrency = firstType?.Currency ?? "INR";

            if (visaPrice <= 0)
                issues.Add(new("VISA", v.Id, v.Title, "price <= 0", $"Price is {visaPrice}"));
            if (string.IsNullOrWhiteSpace(visaCurrency))
                issues.Add(new("VISA", v.Id, v.Title, "missing currency", "Currency is null or empty"));

            // Check duplicate titles across visa records (e.g., UAE visas, Singapore visas)
            if (!visaTitles.ContainsKey(v.Title)) visaTitles[v.Title] = new();
            visaTitles[v.Title].Add(v.Id);
        }
        foreach (var kvp in visaTitles.Where(kvp => kvp.Value.Count > 1))
        {
            issues.Add(new("VISA", string.Join(", ", kvp.Value), kvp.Key, "duplicate title within module", $"Duplicate visa title: appears {kvp.Value.Count} times (e.g. {string.Join(", ", kvp.Value)})"));
        }

        // 6. RESTAURANTS
        var restaurants = await db.RestaurantItems.AsNoTracking().ToListAsync();
        totalItems += restaurants.Count;
        var restTitles = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);
        foreach (var r in restaurants)
        {
            if (r.Price <= 0)
                issues.Add(new("RESTAURANT", r.Id, r.Name, "price <= 0", $"Price is {r.Price}"));
            if (string.IsNullOrWhiteSpace(r.Currency))
                issues.Add(new("RESTAURANT", r.Id, r.Name, "missing currency", "Currency field is null or empty"));
            if (r.Rating > 0 && r.ReviewsCount <= 0)
                issues.Add(new("RESTAURANT", r.Id, r.Name, "rating without review count", $"Rating is {r.Rating} but ReviewsCount is {r.ReviewsCount}"));

            if (!restTitles.ContainsKey(r.Name)) restTitles[r.Name] = new();
            restTitles[r.Name].Add(r.Id);
        }
        foreach (var kvp in restTitles.Where(kvp => kvp.Value.Count > 1))
        {
            issues.Add(new("RESTAURANT", string.Join(", ", kvp.Value), kvp.Key, "duplicate title", $"Title appears {kvp.Value.Count} times"));
        }

        // 7. FLIGHTS
        var flights = await db.FlightOffers.AsNoTracking().ToListAsync();
        totalItems += flights.Count;
        foreach (var f in flights)
        {
            if (f.Price <= 0)
                issues.Add(new("FLIGHT", f.Id, $"{f.Airline} {f.FlightNumber}", "price <= 0", $"Price is {f.Price}"));
            if (string.IsNullOrWhiteSpace(f.Currency))
                issues.Add(new("FLIGHT", f.Id, $"{f.Airline} {f.FlightNumber}", "missing currency", "Currency field is null or empty"));
        }

        // 8. CRUISES
        var cruises = await db.Cruises.AsNoTracking().ToListAsync();
        totalItems += cruises.Count;
        foreach (var c in cruises)
        {
            if (c.Price <= 0)
                issues.Add(new("CRUISE", c.Id, c.Title, "price <= 0", $"Price is {c.Price}"));
            if (string.IsNullOrWhiteSpace(c.Currency))
                issues.Add(new("CRUISE", c.Id, c.Title, "missing currency", "Currency field is null or empty"));
            if (c.Rating > 0 && c.ReviewsCount <= 0)
                issues.Add(new("CRUISE", c.Id, c.Title, "rating without review count", $"Rating is {c.Rating} but ReviewsCount is {c.ReviewsCount}"));
        }

        // 9. BUILD PACKAGE ITEMS
        var buildPackages = await db.BuildPackageItems.AsNoTracking().ToListAsync();
        totalItems += buildPackages.Count;
        foreach (var bp in buildPackages)
        {
            if (bp.FinalPrice <= 0 && bp.BasePrice <= 0)
                issues.Add(new("BUILDPACKAGE", bp.Id, bp.Title, "price <= 0", $"FinalPrice: {bp.FinalPrice}, BasePrice: {bp.BasePrice}"));
            if (string.IsNullOrWhiteSpace(bp.Currency))
                issues.Add(new("BUILDPACKAGE", bp.Id, bp.Title, "missing currency", "Currency field is null or empty"));
        }

        // 10. DESTINATIONS
        var destinations = await db.Destinations.AsNoTracking().ToListAsync();
        totalItems += destinations.Count;
        foreach (var d in destinations)
        {
            if (d.Price <= 0)
                issues.Add(new("DESTINATION", d.Id, d.Name, "price <= 0", $"Price is {d.Price}"));
            if (string.IsNullOrWhiteSpace(d.Currency))
                issues.Add(new("DESTINATION", d.Id, d.Name, "missing currency", "Currency field is null or empty"));

            // Check rule: Hotel names must not appear as destinations
            if (d.Id.Equals("dubai-b2b-hub", StringComparison.OrdinalIgnoreCase) ||
                d.Name.Contains("Corporate Hub", StringComparison.OrdinalIgnoreCase) ||
                d.Id.Equals("singapore-business", StringComparison.OrdinalIgnoreCase) ||
                d.Name.Contains("Financial District", StringComparison.OrdinalIgnoreCase))
            {
                destinationViolations.Add($"Destination ID '{d.Id}' ('{d.Name}') is a hotel/corporate hub name rather than a real destination.");
                issues.Add(new("DESTINATION", d.Id, d.Name, "hotel name used as destination", $"Name '{d.Name}' is a corporate hotel hub rather than a city destination"));
            }
        }

        var breakdown = issues.GroupBy(i => i.IssueType)
            .ToDictionary(g => g.Key, g => g.Count());

        return new DataIssuesReportDto(
            TotalItemsChecked: totalItems,
            TotalIssuesFound: issues.Count,
            IssueBreakdown: breakdown,
            Issues: issues,
            DestinationRuleViolations: destinationViolations
        );
    }

    public static async Task GenerateImageReviewHtmlAsync(AppDbContext db, string outputPath)
    {
        var items = new List<ImageItemRecord>();

        // 1. Hotels
        var hotels = await db.Hotels.AsNoTracking().ToListAsync();
        foreach (var h in hotels)
        {
            int idx = 0;
            foreach (var img in h.Images ?? new())
            {
                if (!string.IsNullOrWhiteSpace(img))
                {
                    items.Add(new("HOTEL", h.Id, h.Name, idx == 0 ? "Main Exterior" : $"Gallery {idx}", img, idx == 0 ? "main" : "gallery"));
                    idx++;
                }
            }
            foreach (var rt in h.RoomTypes ?? new())
            {
                if (!string.IsNullOrWhiteSpace(rt.ImageUrl))
                {
                    items.Add(new("HOTEL", h.Id, $"{h.Name} ({rt.Name})", "Room Type", rt.ImageUrl, "room"));
                }
            }
        }

        // 2. Tours
        var tours = await db.Tours.AsNoTracking().ToListAsync();
        foreach (var t in tours)
        {
            int idx = 0;
            foreach (var img in t.Images ?? new())
            {
                if (!string.IsNullOrWhiteSpace(img))
                {
                    items.Add(new("TOUR", t.Id, t.Title, idx == 0 ? "Main Attraction" : $"Gallery {idx}", img, idx == 0 ? "main" : "gallery"));
                    idx++;
                }
            }
        }

        // 3. Packages
        var packages = await db.HolidayPackages.AsNoTracking().ToListAsync();
        foreach (var p in packages)
        {
            int idx = 0;
            foreach (var img in p.Images ?? new())
            {
                if (!string.IsNullOrWhiteSpace(img))
                {
                    items.Add(new("PACKAGE", p.Id, p.Title, idx == 0 ? "Main Itinerary" : $"Gallery {idx}", img, idx == 0 ? "main" : "gallery"));
                    idx++;
                }
            }
        }

        // 4. Transfers & Vehicles
        var transfers = await db.TransferServices.AsNoTracking().ToListAsync();
        foreach (var trf in transfers)
        {
            int idx = 0;
            foreach (var img in trf.Images ?? new())
            {
                if (!string.IsNullOrWhiteSpace(img))
                {
                    items.Add(new("TRANSFER", trf.Id, trf.Title, idx == 0 ? "Main Route" : $"Gallery {idx}", img, idx == 0 ? "main" : "gallery"));
                    idx++;
                }
            }
        }

        var vehicles = await db.Vehicles.AsNoTracking().ToListAsync();
        foreach (var v in vehicles)
        {
            if (!string.IsNullOrWhiteSpace(v.Image))
            {
                items.Add(new("TRANSFER", v.Id, v.Name, "Vehicle Hero", v.Image, "main"));
            }
            int vIdx = 1;
            foreach (var g in v.Gallery ?? new())
            {
                if (!string.IsNullOrWhiteSpace(g))
                {
                    items.Add(new("TRANSFER", v.Id, v.Name, $"Vehicle Interior {vIdx}", g, "gallery"));
                    vIdx++;
                }
            }
        }

        // 5. Visas
        var visas = await db.VisaServices.AsNoTracking().ToListAsync();
        foreach (var v in visas)
        {
            if (!string.IsNullOrWhiteSpace(v.HeroImage))
            {
                items.Add(new("VISA", v.Id, v.Title, "Country Visa Banner", v.HeroImage, "main"));
            }
        }

        // 6. Restaurants
        var restaurants = await db.RestaurantItems.AsNoTracking().ToListAsync();
        foreach (var r in restaurants)
        {
            int idx = 0;
            foreach (var img in r.Images ?? new())
            {
                if (!string.IsNullOrWhiteSpace(img))
                {
                    items.Add(new("RESTAURANT", r.Id, r.Name, idx == 0 ? "Dining Ambience" : $"Cuisine {idx}", img, idx == 0 ? "main" : "gallery"));
                    idx++;
                }
            }
        }

        // 7. Flights
        var flights = await db.FlightOffers.AsNoTracking().ToListAsync();
        foreach (var f in flights)
        {
            if (!string.IsNullOrWhiteSpace(f.AirlineLogo))
            {
                items.Add(new("FLIGHT", f.Id, $"{f.Airline} {f.FlightNumber}", "Airline Logo", f.AirlineLogo, "logo"));
            }
        }

        // 8. Cruises
        var cruises = await db.Cruises.AsNoTracking().ToListAsync();
        foreach (var c in cruises)
        {
            int idx = 0;
            foreach (var img in c.Images ?? new())
            {
                if (!string.IsNullOrWhiteSpace(img))
                {
                    items.Add(new("CRUISE", c.Id, c.Title, idx == 0 ? "Ship Exterior" : $"Stateroom {idx}", img, idx == 0 ? "main" : "gallery"));
                    idx++;
                }
            }
        }

        // 9. Build Packages
        var buildPkgs = await db.BuildPackageItems.AsNoTracking().ToListAsync();
        foreach (var bp in buildPkgs)
        {
            int idx = 0;
            foreach (var img in bp.Images ?? new())
            {
                if (!string.IsNullOrWhiteSpace(img))
                {
                    items.Add(new("BUILDPACKAGE", bp.Id, bp.Title, idx == 0 ? "Custom Escape" : $"Gallery {idx}", img, idx == 0 ? "main" : "gallery"));
                    idx++;
                }
            }
        }

        // 10. Destinations
        var destinations = await db.Destinations.AsNoTracking().ToListAsync();
        foreach (var d in destinations)
        {
            if (!string.IsNullOrWhiteSpace(d.ImageUrl))
            {
                items.Add(new("DESTINATION", d.Id, $"{d.Name}, {d.Country}", "Destination Tile", d.ImageUrl, "main"));
            }
        }

        // Count URL frequencies to flag duplicates
        var urlCounts = items.GroupBy(i => i.Url)
            .ToDictionary(g => g.Key, g => g.Count());

        var itemsWithCounts = items.Select(i => i with { DuplicateCount = urlCounts.TryGetValue(i.Url, out var c) ? c : 1 }).ToList();

        // Generate HTML
        var html = new StringBuilder();
        html.AppendLine("<!DOCTYPE html>");
        html.AppendLine("<html lang=\"en\">");
        html.AppendLine("<head>");
        html.AppendLine("  <meta charset=\"UTF-8\">");
        html.AppendLine("  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">");
        html.AppendLine("  <title>Image Review Sheet - All Modules Inventory</title>");
        html.AppendLine("  <style>");
        html.AppendLine("    :root { --primary: #0284c7; --bg: #f8fafc; --card: #ffffff; --border: #e2e8f0; --text: #0f172a; --muted: #64748b; --danger: #e11d48; --danger-bg: #ffe4e6; }");
        html.AppendLine("    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: var(--bg); color: var(--text); margin: 0; padding: 24px; }");
        html.AppendLine("    .container { max-width: 1400px; margin: 0 auto; }");
        html.AppendLine("    header { margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid var(--border); }");
        html.AppendLine("    h1 { margin: 0 0 8px 0; font-size: 28px; font-weight: 800; }");
        html.AppendLine("    p.subtitle { color: var(--muted); margin: 0; font-size: 14px; }");
        html.AppendLine("    .stats { display: flex; gap: 16px; margin: 20px 0; flex-wrap: wrap; }");
        html.AppendLine("    .stat-card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px 20px; min-width: 180px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }");
        html.AppendLine("    .stat-val { font-size: 24px; font-weight: 800; color: var(--primary); }");
        html.AppendLine("    .stat-label { font-size: 12px; color: var(--muted); font-weight: 600; text-transform: uppercase; margin-top: 4px; }");
        html.AppendLine("    .tabs { display: flex; gap: 8px; margin: 20px 0; overflow-x: auto; padding-bottom: 8px; }");
        html.AppendLine("    .tab-btn { background: #e2e8f0; border: none; border-radius: 8px; padding: 8px 16px; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.2s; }");
        html.AppendLine("    .tab-btn:hover, .tab-btn.active { background: var(--primary); color: white; }");
        html.AppendLine("    .module-section { margin-bottom: 40px; background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.04); }");
        html.AppendLine("    .module-title { font-size: 20px; font-weight: 800; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px; margin-top: 0; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; }");
        html.AppendLine("    .image-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }");
        html.AppendLine("    .image-card { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; background: white; transition: transform 0.2s, box-shadow 0.2s; position: relative; }");
        html.AppendLine("    .image-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.08); }");
        html.AppendLine("    .image-card.is-duplicate { border-color: #fda4af; }");
        html.AppendLine("    .thumb-wrapper { position: relative; width: 100%; aspect-ratio: 16/10; background: #f1f5f9; overflow: hidden; display: flex; align-items: center; justify-content: center; }");
        html.AppendLine("    .thumb-wrapper img { width: 100%; height: 100%; object-fit: cover; display: block; }");
        html.AppendLine("    .badge { position: absolute; top: 8px; right: 8px; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px; }");
        html.AppendLine("    .badge-dup { background: var(--danger); color: white; }");
        html.AppendLine("    .badge-role { position: absolute; top: 8px; left: 8px; background: rgba(15,23,42,0.8); color: white; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; }");
        html.AppendLine("    .info { padding: 12px 14px; }");
        html.AppendLine("    .item-title { font-size: 13px; font-weight: 700; color: var(--text); margin: 0 0 4px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }");
        html.AppendLine("    .item-subject { font-size: 11px; color: var(--muted); margin: 0 0 6px 0; font-weight: 500; }");
        html.AppendLine("    .item-url { font-size: 11px; color: var(--primary); text-decoration: none; word-break: break-all; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }");
        html.AppendLine("    .item-url:hover { text-decoration: underline; }");
        html.AppendLine("  </style>");
        html.AppendLine("</head>");
        html.AppendLine("<body>");
        html.AppendLine("  <div class=\"container\">");
        html.AppendLine("    <header>");
        html.AppendLine("      <h1>Visual Inventory & Image Review Sheet</h1>");
        html.AppendLine("      <p class=\"subtitle\">Generated by TravelApp Data Audit Service. All media items grouped by module with duplicate detection flags.</p>");
        html.AppendLine("    </header>");

        int totalImages = itemsWithCounts.Count;
        int uniqueUrls = urlCounts.Count;
        int duplicateUrlsCount = urlCounts.Count(kvp => kvp.Value > 1);
        int duplicateInstances = itemsWithCounts.Count(i => i.DuplicateCount > 1);

        html.AppendLine("    <div class=\"stats\">");
        html.AppendLine($"      <div class=\"stat-card\"><div class=\"stat-val\">{totalImages}</div><div class=\"stat-label\">Total Image Slots</div></div>");
        html.AppendLine($"      <div class=\"stat-card\"><div class=\"stat-val\">{uniqueUrls}</div><div class=\"stat-label\">Unique URLs</div></div>");
        html.AppendLine($"      <div class=\"stat-card\"><div class=\"stat-val\" style=\"color: var(--danger);\">{duplicateUrlsCount}</div><div class=\"stat-label\">Duplicate URLs ({duplicateInstances} instances)</div></div>");
        html.AppendLine($"      <div class=\"stat-card\"><div class=\"stat-val\">{itemsWithCounts.Select(i => i.Module).Distinct().Count()}</div><div class=\"stat-label\">Modules Covered</div></div>");
        html.AppendLine("    </div>");

        var modules = itemsWithCounts.GroupBy(i => i.Module).OrderBy(g => g.Key).ToList();

        foreach (var modGroup in modules)
        {
            html.AppendLine($"    <div class=\"module-section\" id=\"mod-{modGroup.Key.ToLowerInvariant()}\">");
            html.AppendLine($"      <div class=\"module-title\"><span>📁 {modGroup.Key} ({modGroup.Count()} images)</span></div>");
            html.AppendLine("      <div class=\"image-grid\">");

            foreach (var img in modGroup)
            {
                bool isDup = img.DuplicateCount > 1;
                html.AppendLine($"        <div class=\"image-card {(isDup ? "is-duplicate" : "")}\">");
                html.AppendLine("          <div class=\"thumb-wrapper\">");
                html.AppendLine($"            <img src=\"{img.Url}\" alt=\"{img.ItemTitle}\" loading=\"lazy\" onerror=\"this.onerror=null; this.src='/placeholders/default.svg';\">");
                html.AppendLine($"            <span class=\"badge-role\">{img.Role}</span>");
                if (isDup)
                {
                    html.AppendLine($"            <span class=\"badge badge-dup\" title=\"Duplicate URL used across items\">⚠️ DUPLICATE ({img.DuplicateCount}x)</span>");
                }
                html.AppendLine("          </div>");
                html.AppendLine("          <div class=\"info\">");
                html.AppendLine($"            <div class=\"item-title\" title=\"{img.ItemTitle}\">{img.ItemTitle}</div>");
                html.AppendLine($"            <div class=\"item-subject\">{img.Subject}</div>");
                html.AppendLine($"            <a class=\"item-url\" href=\"{img.Url}\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"{img.Url}\">{img.Url}</a>");
                html.AppendLine("          </div>");
                html.AppendLine("        </div>");
            }

            html.AppendLine("      </div>");
            html.AppendLine("    </div>");
        }

        html.AppendLine("  </div>");
        html.AppendLine("</body>");
        html.AppendLine("</html>");

        var directory = Path.GetDirectoryName(outputPath);
        if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
        {
            Directory.CreateDirectory(directory);
        }

        await File.WriteAllTextAsync(outputPath, html.ToString(), Encoding.UTF8);
    }

    public static async Task<(bool Success, string Message, int ImportedCount)> ImportImagesAsync(AppDbContext db, string rootFolder)
    {
        if (!Directory.Exists(rootFolder))
        {
            return (false, $"Root folder '{rootFolder}' does not exist.", 0);
        }

        var moduleDirs = Directory.GetDirectories(rootFolder);
        if (moduleDirs.Length == 0)
        {
            return (false, $"No module subdirectories found inside '{rootFolder}'. Expected format: seed-images/<module>/<item-slug>/", 0);
        }

        var seenHashes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        var pendingImports = new List<EntityMedia>();
        int count = 0;

        foreach (var modDir in moduleDirs)
        {
            var moduleName = Path.GetFileName(modDir).ToUpperInvariant();
            var itemDirs = Directory.GetDirectories(modDir);

            foreach (var itemDir in itemDirs)
            {
                var itemSlug = Path.GetFileName(itemDir);

                // 1. Check for main image: main.jpg (or main.png/webp)
                var mainFile = Directory.GetFiles(itemDir, "main.*").FirstOrDefault();
                if (mainFile == null)
                {
                    return (false, $"IMPORT FAILED: Item '{itemSlug}' in module '{moduleName}' is missing required 'main.jpg'.", 0);
                }

                // 2. Collect all images in item folder
                var files = Directory.GetFiles(itemDir, "*.*")
                    .Where(f => f.EndsWith(".jpg", StringComparison.OrdinalIgnoreCase) ||
                                f.EndsWith(".jpeg", StringComparison.OrdinalIgnoreCase) ||
                                f.EndsWith(".png", StringComparison.OrdinalIgnoreCase) ||
                                f.EndsWith(".webp", StringComparison.OrdinalIgnoreCase))
                    .OrderBy(f => f.Contains("main") ? 0 : 1)
                    .ThenBy(f => f)
                    .ToList();

                int sortOrder = 0;
                foreach (var file in files)
                {
                    // Compute SHA-256 hash
                    using var sha = SHA256.Create();
                    using var stream = File.OpenRead(file);
                    var hashBytes = await sha.ComputeHashAsync(stream);
                    var hash = Convert.ToHexString(hashBytes);

                    if (seenHashes.TryGetValue(hash, out var previousFile))
                    {
                        return (false, $"IMPORT FAILED: Duplicate image detected by file hash! '{file}' has identical contents to '{previousFile}' (Hash: {hash}).", 0);
                    }
                    seenHashes[hash] = file;

                    var isMain = Path.GetFileNameWithoutExtension(file).Equals("main", StringComparison.OrdinalIgnoreCase);
                    var relativeUrl = $"/images/{moduleName.ToLowerInvariant()}/{itemSlug}/{Path.GetFileName(file)}";

                    pendingImports.Add(new EntityMedia
                    {
                        Id = Guid.NewGuid().ToString("N"),
                        EntityId = itemSlug,
                        Module = moduleName,
                        Role = isMain ? "main" : "gallery",
                        SortOrder = isMain ? 0 : ++sortOrder,
                        Url = relativeUrl,
                        Alt = $"{itemSlug} {Path.GetFileNameWithoutExtension(file)}",
                        Subject = isMain ? "Primary Media" : "Gallery"
                    });
                    count++;
                }
            }
        }

        // Save imported entities
        foreach (var item in pendingImports)
        {
            switch (item.Module)
            {
                case "HOTEL" or "HOTELS":
                    db.HotelMedias.Add(new HotelMedia { Id = item.Id, EntityId = item.EntityId, Module = item.Module, Role = item.Role, SortOrder = item.SortOrder, Url = item.Url, Alt = item.Alt, Subject = item.Subject });
                    break;
                case "TOUR" or "TOURS":
                    db.TourMedias.Add(new TourMedia { Id = item.Id, EntityId = item.EntityId, Module = item.Module, Role = item.Role, SortOrder = item.SortOrder, Url = item.Url, Alt = item.Alt, Subject = item.Subject });
                    break;
                case "PACKAGE" or "PACKAGES":
                    db.PackageMedias.Add(new PackageMedia { Id = item.Id, EntityId = item.EntityId, Module = item.Module, Role = item.Role, SortOrder = item.SortOrder, Url = item.Url, Alt = item.Alt, Subject = item.Subject });
                    break;
                default:
                    db.HotelMedias.Add(new HotelMedia { Id = item.Id, EntityId = item.EntityId, Module = item.Module, Role = item.Role, SortOrder = item.SortOrder, Url = item.Url, Alt = item.Alt, Subject = item.Subject });
                    break;
            }
        }

        await db.SaveChangesAsync();
        return (true, $"Successfully verified and imported {count} images across {seenHashes.Count} unique hashes.", count);
    }
}
