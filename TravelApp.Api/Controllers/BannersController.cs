using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Data;
using TravelApp.Api.Models;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BannersController : ControllerBase
{
    private readonly AppDbContext _db;

    public BannersController(AppDbContext db)
    {
        _db = db;
    }

    /// <summary>
    /// GET /api/banners?module=HOTEL
    /// Returns active promo or tile banners for a given module.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ModuleBanner>>> GetBanners([FromQuery] string? module = null)
    {
        IQueryable<ModuleBanner> query = _db.ModuleBanners.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(module))
        {
            var m = module.Trim().ToUpperInvariant();
            query = query.Where(b => b.Module.ToUpper() == m);
        }

        var list = await query.OrderBy(b => b.Order).ToListAsync();
        return Ok(list);
    }
}
