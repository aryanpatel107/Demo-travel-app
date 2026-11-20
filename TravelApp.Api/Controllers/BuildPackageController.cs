using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.DTOs;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BuildPackageController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public BuildPackageController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<BuildPackageItem>>> GetAll(
        [FromQuery] string? city = null,
        [FromQuery] string? country = null,
        [FromQuery] string? destination = null,
        [FromQuery] string? destinationId = null,
        [FromQuery] string? budgetTier = null,
        [FromQuery] string? category = null,
        [FromQuery] string? brand = null,
        [FromQuery] int? limit = null,
        [FromQuery] int? page = null,
        [FromQuery] int? pageSize = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");

        IQueryable<BuildPackageItem> query = _db.BuildPackageItems.AsNoTracking();

        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);
        if (brandAliases.Count > 0)
        {
            query = query.Where(p => brandAliases.Contains(p.BrandId));
        }

        var effDest = !string.IsNullOrWhiteSpace(destination) ? destination : (!string.IsNullOrWhiteSpace(city) ? city : destinationId);
        if (!string.IsNullOrWhiteSpace(effDest) && !effDest.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var c = effDest.Trim().ToLower();
            query = query.Where(p => p.City.ToLower().Contains(c) || p.Country.ToLower().Contains(c) || p.Title.ToLower().Contains(c) || p.Id.ToLower() == c);
        }

        if (!string.IsNullOrWhiteSpace(country) && !country.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var ctry = country.Trim().ToLower();
            query = query.Where(p => p.Country.ToLower().Contains(ctry));
        }

        var effCategory = !string.IsNullOrWhiteSpace(budgetTier) ? budgetTier : category;
        if (!string.IsNullOrWhiteSpace(effCategory) && !effCategory.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            var cat = effCategory.Trim().ToLower();
            query = query.Where(p => p.Title.ToLower().Contains(cat) || p.Subtitle.ToLower().Contains(cat));
        }

        var effLimit = limit ?? pageSize;
        if (page.HasValue && page.Value > 1 && effLimit.HasValue && effLimit.Value > 0)
        {
            query = query.Skip((page.Value - 1) * effLimit.Value);
        }
        if (effLimit.HasValue && effLimit.Value > 0)
        {
            query = query.Take(effLimit.Value);
        }

        var results = await query.ToListAsync();
        foreach (var p in results)
        {
            p.PriceUnit = "person";
            PriceHelper.ValidatePrice(p.Price, p.Currency, p.DataIssues);
        }
        return Ok(results);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<BuildPackageItem>> GetById(string id)
    {
        var pkg = await _db.BuildPackageItems.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
        if (pkg == null)
        {
            return NotFound(new { message = $"Custom package item with id '{id}' was not found." });
        }
        return Ok(pkg);
    }

    [HttpPost("calculate")]
    public async Task<ActionResult<BuildPackageCalculateResponseDto>> Calculate([FromBody] BuildPackageCalculateRequestDto req)
    {
        decimal hotelTotal = 0m;
        decimal flightTotal = 0m;
        decimal transferTotal = 0m;
        decimal toursTotal = 0m;
        string currency = "INR";
        var inclusions = new List<string>();

        int safeAdults = Math.Max(1, req.AdultsCount);
        int safeChildren = Math.Max(0, req.ChildrenCount);
        int totalPax = safeAdults + safeChildren;
        int nights = Math.Max(1, req.Nights);

        // 1. Hotel component
        if (!string.IsNullOrWhiteSpace(req.HotelId))
        {
            var hotel = await _db.Hotels.AsNoTracking().FirstOrDefaultAsync(h => h.Id == req.HotelId);
            if (hotel != null)
            {
                currency = hotel.Currency;
                var room = hotel.RoomTypes.FirstOrDefault(r => r.Id == req.RoomTypeId || r.Name.Equals(req.RoomTypeId, StringComparison.OrdinalIgnoreCase))
                           ?? hotel.RoomTypes.FirstOrDefault();
                decimal nightlyRate = room?.PricePerNight ?? hotel.PriceFrom;
                hotelTotal = nightlyRate * nights;
                inclusions.Add($"{hotel.Name} ({nights} Nights in {room?.Name ?? "Deluxe Room"})");
            }
        }

        // 2. Flight component
        if (!string.IsNullOrWhiteSpace(req.FlightOfferId))
        {
            var flight = await _db.FlightOffers.AsNoTracking().FirstOrDefaultAsync(f => f.Id == req.FlightOfferId);
            if (flight != null)
            {
                currency = flight.Currency;
                flightTotal = flight.Price * totalPax;
                inclusions.Add($"{flight.Airline} Flights ({flight.OriginCity} ⇄ {flight.DestinationCity}) for {totalPax} Travelers");
            }
        }

        // 3. Transfer component
        if (!string.IsNullOrWhiteSpace(req.TransferServiceId))
        {
            var trf = await _db.TransferServices.AsNoTracking().FirstOrDefaultAsync(t => t.Id == req.TransferServiceId);
            if (trf != null)
            {
                var vehicle = trf.VehicleTypes.FirstOrDefault();
                transferTotal = vehicle?.Price ?? 1800m;
                inclusions.Add($"Private Airport Return Transfer ({vehicle?.VehicleModel ?? "Sedan"})");
            }
        }

        // 4. Tours component
        if (req.TourIds != null && req.TourIds.Count > 0)
        {
            var tours = await _db.Tours.AsNoTracking()
                .Where(t => req.TourIds.Contains(t.Id))
                .ToListAsync();

            foreach (var t in tours)
            {
                decimal tPrice = (t.Price * safeAdults) + (t.Price * 0.75m * safeChildren);
                toursTotal += tPrice;
                inclusions.Add(t.Title);
            }
        }

        decimal subtotal = hotelTotal + flightTotal + transferTotal + toursTotal;
        if (subtotal == 0)
        {
            // Default demo baseline if no specific IDs selected yet
            subtotal = 60000m;
            hotelTotal = 24000m;
            flightTotal = 22000m;
            transferTotal = 4000m;
            toursTotal = 10000m;
            inclusions.Add("4 Nights Luxury Stay + Flights + Private Transfers + 2 Sightseeing Tours");
        }

        int discountPercent = 20;
        decimal discountAmount = Math.Round(subtotal * (discountPercent / 100m), 2);
        decimal grandTotal = subtotal - discountAmount;

        return Ok(new BuildPackageCalculateResponseDto
        {
            HotelTotal = hotelTotal,
            FlightTotal = flightTotal,
            TransferTotal = transferTotal,
            ToursTotal = toursTotal,
            Subtotal = subtotal,
            DiscountPercentage = discountPercent,
            DiscountAmount = discountAmount,
            GrandTotal = grandTotal,
            Currency = currency,
            InclusionsSummary = inclusions
        });
    }

    [HttpPost]
    public async Task<ActionResult<BuildPackageItem>> Create([FromBody] BuildPackageItem item)
    {
        if (string.IsNullOrWhiteSpace(item.Id))
        {
            item.Id = "combo-" + Guid.NewGuid().ToString("N")[..8];
        }

        var exists = await _db.BuildPackageItems.AnyAsync(b => b.Id == item.Id);
        if (exists)
        {
            return Conflict(new { message = $"Custom package item with id '{item.Id}' already exists." });
        }

        item.CreatedAt = DateTime.UtcNow;
        _db.BuildPackageItems.Add(item);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(string id)
    {
        var item = await _db.BuildPackageItems.FirstOrDefaultAsync(b => b.Id == id);
        if (item == null) return NotFound(new { message = $"Custom package with id '{id}' not found." });

        _db.BuildPackageItems.Remove(item);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

