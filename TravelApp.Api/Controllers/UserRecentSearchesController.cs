using Microsoft.AspNetCore.Mvc;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/users/me/recent-searches")]
public class UserRecentSearchesController : ControllerBase
{
    [HttpGet]
    public ActionResult<IEnumerable<object>> GetRecentSearches([FromQuery] string? module = null)
    {
        // Return empty array if none, as specified
        return Ok(Array.Empty<object>());
    }
}
