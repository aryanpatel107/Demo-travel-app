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

        var enquiries = await _db.FlightEnquiries
            .AsNoTracking()
            .Where(f => f.BrandId == targetBrand)
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync();

        return Ok(enquiries);
    }

    [HttpPost]
    public async Task<ActionResult<FlightEnquiry>> Create([FromBody] FlightEnquiry enquiry)
    {
        if (string.IsNullOrWhiteSpace(enquiry.OriginCity) || string.IsNullOrWhiteSpace(enquiry.DestinationCity))
        {
            return BadRequest(new { message = "Origin and destination cities are required." });
        }

        if (string.IsNullOrWhiteSpace(enquiry.CustomerEmail) && string.IsNullOrWhiteSpace(enquiry.CustomerPhone))
        {
            return BadRequest(new { message = "Contact email or phone number is required to receive flight fare quotes." });
        }

        enquiry.Id = Guid.NewGuid().ToString("N");
        enquiry.BrandId = !string.IsNullOrWhiteSpace(enquiry.BrandId) ? enquiry.BrandId : (_brandContext.CurrentBrandId ?? "wanderly");
        enquiry.Status = "New";
        enquiry.CreatedAt = DateTime.UtcNow;

        _db.FlightEnquiries.Add(enquiry);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { id = enquiry.Id }, enquiry);
    }
}

