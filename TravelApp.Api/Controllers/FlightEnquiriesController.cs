using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;
using TravelApp.Api.Services;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/flight-enquiries")]
public class FlightEnquiriesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public FlightEnquiriesController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<FlightEnquiry>>> GetAll([FromQuery] string? brand = null)
    {
        var targetBrand = !string.IsNullOrWhiteSpace(brand) ? brand.Trim().ToLower() : (_brandContext.CurrentBrandId ?? "wanderly");
        var brandAliases = BrandContext.ResolveBrandAliases(targetBrand);

        IQueryable<FlightEnquiry> query = _db.FlightEnquiries.AsNoTracking();
        if (brandAliases.Count > 0)
        {
            query = query.Where(f => brandAliases.Contains(f.BrandId));
        }

        var enquiries = await query
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync();

        return Ok(enquiries);
    }

    [HttpPost]
    public async Task<ActionResult<FlightEnquiry>> Create([FromBody] FlightEnquiryInputDto dto)
    {
        var origin = !string.IsNullOrWhiteSpace(dto.OriginCity) ? dto.OriginCity : (!string.IsNullOrWhiteSpace(dto.Origin) ? dto.Origin : "Ahmedabad (AMD)");
        var destination = !string.IsNullOrWhiteSpace(dto.DestinationCity) ? dto.DestinationCity : (!string.IsNullOrWhiteSpace(dto.Destination) ? dto.Destination : "Dubai (DXB)");
        var name = !string.IsNullOrWhiteSpace(dto.CustomerName) ? dto.CustomerName : (!string.IsNullOrWhiteSpace(dto.PassengerName) ? dto.PassengerName : "Valued Traveler");
        var email = !string.IsNullOrWhiteSpace(dto.CustomerEmail) ? dto.CustomerEmail : (!string.IsNullOrWhiteSpace(dto.Email) ? dto.Email : "booking@gujjutours.com");
        var phone = !string.IsNullOrWhiteSpace(dto.CustomerPhone) ? dto.CustomerPhone : (!string.IsNullOrWhiteSpace(dto.Phone) ? dto.Phone : "+91 98750 95616");

        var enquiry = new FlightEnquiry
        {
            Id = !string.IsNullOrWhiteSpace(dto.Id) ? dto.Id : Guid.NewGuid().ToString("N"),
            BrandId = !string.IsNullOrWhiteSpace(dto.BrandId) ? dto.BrandId : (_brandContext.CurrentBrandId ?? "wanderly"),
            TripType = !string.IsNullOrWhiteSpace(dto.TripType) ? dto.TripType : (dto.ReturnDate != null ? "round-trip" : "one-way"),
            OriginCity = origin,
            DestinationCity = destination,
            DepartureDate = !string.IsNullOrWhiteSpace(dto.DepartureDate) ? dto.DepartureDate : DateTime.UtcNow.AddDays(7).ToString("yyyy-MM-dd"),
            ReturnDate = dto.ReturnDate,
            Passengers = dto.Passengers ?? 1,
            CabinClass = !string.IsNullOrWhiteSpace(dto.CabinClass) ? dto.CabinClass : "Economy",
            CustomerName = name,
            CustomerEmail = email,
            CustomerPhone = phone,
            Notes = dto.Notes ?? string.Empty,
            Status = "New",
            CreatedAt = DateTime.UtcNow
        };

        _db.FlightEnquiries.Add(enquiry);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { id = enquiry.Id }, enquiry);
    }
}

public class FlightEnquiryInputDto
{
    public string? Id { get; set; }
    public string? BrandId { get; set; }
    public string? TripType { get; set; }
    public string? OriginCity { get; set; }
    public string? Origin { get; set; }
    public string? DestinationCity { get; set; }
    public string? Destination { get; set; }
    public string? DepartureDate { get; set; }
    public string? ReturnDate { get; set; }
    public int? Passengers { get; set; }
    public string? CabinClass { get; set; }
    public string? CustomerName { get; set; }
    public string? PassengerName { get; set; }
    public string? CustomerEmail { get; set; }
    public string? Email { get; set; }
    public string? CustomerPhone { get; set; }
    public string? Phone { get; set; }
    public string? Notes { get; set; }
    public string? Status { get; set; }
}

