namespace TravelApp.Api.Services;

public sealed class BrandContext
{
    private static readonly HashSet<string> AllowedBrandIds = new(StringComparer.OrdinalIgnoreCase)
    {
        "gujjutours",
        "wanderly",
        "travelpro",
        "mytravel",
        "techno-b2b"
    };

    private readonly CurrentUserContext _currentUserContext;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public BrandContext(CurrentUserContext currentUserContext, IHttpContextAccessor httpContextAccessor)
    {
        _currentUserContext = currentUserContext;
        _httpContextAccessor = httpContextAccessor;
    }

    public string? CurrentBrandId
    {
        get
        {
            var brandFromUser = ValidateBrand(_currentUserContext.BrandId);
            if (!string.IsNullOrWhiteSpace(brandFromUser))
            {
                return brandFromUser;
            }

            var header = _httpContextAccessor.HttpContext?.Request.Headers["X-Brand"].FirstOrDefault();
            if (!string.IsNullOrWhiteSpace(header))
            {
                var normalized = header.Trim();
                if (normalized == "2") return "techno-b2b";
                return ValidateBrand(normalized);
            }

            return null;
        }
    }

    public string? CurrentUserId => _currentUserContext.UserId;

    public bool IsBrandKnown(string? brandId)
    {
        if (string.IsNullOrWhiteSpace(brandId))
        {
            return false;
        }

        return AllowedBrandIds.Contains(brandId.Trim());
    }

    public string? ResolveBrandId() => CurrentBrandId;

    public string? ResolveUserId() => CurrentUserId;

    public string RequireBrandId()
    {
        var brandId = CurrentBrandId;
        if (string.IsNullOrWhiteSpace(brandId))
        {
            throw new InvalidOperationException("A valid authenticated brand is required for this request.");
        }

        return brandId;
    }

    public static string? ValidateBrand(string? brandId)
    {
        if (string.IsNullOrWhiteSpace(brandId))
        {
            return null;
        }

        var normalized = brandId.Trim();
        if (normalized.Equals("2", StringComparison.OrdinalIgnoreCase))
        {
            return "techno-b2b";
        }

        if (normalized.Equals("gujjutours", StringComparison.OrdinalIgnoreCase) ||
            normalized.Equals("wanderly", StringComparison.OrdinalIgnoreCase) ||
            normalized.IndexOf("gujju", StringComparison.OrdinalIgnoreCase) >= 0)
        {
            return "gujjutours";
        }

        return AllowedBrandIds.Contains(normalized)
            ? normalized.ToLowerInvariant()
            : null;
    }

    public static IReadOnlyList<string> ResolveBrandAliases(string? brand)
    {
        if (string.IsNullOrWhiteSpace(brand))
        {
            return Array.Empty<string>();
        }

        var normalized = brand.Trim().ToLowerInvariant();
        if (normalized == "all")
        {
            return Array.Empty<string>();
        }

        if (normalized.Contains("gujju") || normalized == "wanderly")
        {
            return new[] { "wanderly", "gujjutours" };
        }

        if (normalized.Contains("tripgo") || normalized == "travelpro")
        {
            return new[] { "travelpro", "tripgoasia" };
        }

        if (normalized.Contains("techno") || normalized == "mytravel" || normalized == "2")
        {
            return new[] { "mytravel", "technoheaven", "techno-b2b" };
        }

        return new[] { normalized };
    }
}
