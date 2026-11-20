using Microsoft.AspNetCore.Mvc;
using TravelApp.Api.Data;
using TravelApp.Api.Services;
using TravelApp.Api.Tests;

namespace TravelApp.Api.Controllers;

[ApiController]
[Route("api/test/module-home")]
public class TestModuleHomeController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly BrandContext _brandContext;

    public TestModuleHomeController(AppDbContext db, BrandContext brandContext)
    {
        _db = db;
        _brandContext = brandContext;
    }

    [HttpGet]
    public async Task<ActionResult<TestReport>> RunTests()
    {
        var report = await ModuleHomeVerification.RunAllTestsAsync(_db, _brandContext);
        if (report.AllPassed)
        {
            return Ok(report);
        }
        return StatusCode(500, report);
    }

    [HttpGet("hotel-search")]
    public async Task<ActionResult<TestReport>> RunHotelSearchTests()
    {
        var report = await HotelSearchContractVerification.RunAllTestsAsync(_db, _brandContext);
        if (report.AllPassed)
        {
            return Ok(report);
        }
        return StatusCode(500, report);
    }
}
