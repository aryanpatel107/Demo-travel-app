using Microsoft.AspNetCore.Mvc;

namespace TravelApp.Api.Controllers;

public class SeoFaqItem
{
    public string Question { get; set; } = string.Empty;
    public string Answer { get; set; } = string.Empty;
}

public class SeoTextResponseDto
{
    public string Module { get; set; } = string.Empty;
    public string Destination { get; set; } = string.Empty;
    public string Heading { get; set; } = string.Empty;
    public string Intro { get; set; } = string.Empty;
    public string BestTimeToVisit { get; set; } = string.Empty;
    public List<SeoFaqItem> Faqs { get; set; } = new();
    public List<string> Highlights { get; set; } = new();
    public List<string> Tips { get; set; } = new();
}

[ApiController]
[Route("api/seo-text")]
[Route("api/seotext")]
public class SeoTextController : ControllerBase
{
    [HttpGet]
    public ActionResult<SeoTextResponseDto> GetSeoText(
        [FromQuery] string? module = null,
        [FromQuery] string? destination = null)
    {
        var mod = !string.IsNullOrWhiteSpace(module) ? module.Trim().ToUpperInvariant() : "HOTEL";
        var dest = !string.IsNullOrWhiteSpace(destination) ? destination.Trim() : "Dubai";

        var response = mod switch
        {
            "PACKAGE" => new SeoTextResponseDto
            {
                Module = "PACKAGE",
                Destination = dest,
                Heading = $"Best Holiday Packages & Tour Deals for {dest}",
                Intro = $"Experience handpicked domestic and international holiday packages for {dest}. Every itinerary includes verified hotel stays, daily breakfast with Pure Veg and Jain dining arrangements, private airport transfers, and iconic sightseeing.",
                BestTimeToVisit = "Year-round seasonal getaways with customized departure options.",
                Highlights = new()
                {
                    $"All-inclusive holiday itineraries covering top attractions in {dest}",
                    "Certified Pure Vegetarian & Jain dining care",
                    "Dedicated chauffeur-driven private vehicle for the entire tour",
                    "Transparent pricing with no hidden tourist tax surprises"
                },
                Faqs = new()
                {
                    new()
                    {
                        Question = $"Can holiday packages to {dest} be customized?",
                        Answer = "Yes! You can adjust tour duration, upgrade hotel categories, and add custom day excursions using our BuildPackage feature or through your dedicated trip coordinator."
                    },
                    new()
                    {
                        Question = "Are flights and visas included in the package?",
                        Answer = "Packages include stays, sightseeing, and ground transfers. Flights and express visa assistance can be seamlessly bundled upon booking."
                    }
                },
                Tips = new()
                {
                    "Book early to lock in peak-season hotel allocations and complimentary room upgrades."
                }
            },
            "HOTEL" => new SeoTextResponseDto
            {
                Module = "HOTEL",
                Destination = dest,
                Heading = $"Best Hotels & Luxury Stays in {dest}",
                Intro = $"{dest} offers an exceptional range of accommodations, from opulent five-star beachfront resorts to boutique city hotels. Enjoy verified amenities, guaranteed vegetarian and Jain culinary arrangements, and prime locations near major attractions.",
                BestTimeToVisit = "November to April for pleasant outdoor temperatures and clear skies.",
                Highlights = new()
                {
                    $"Handpicked 4-star and 5-star properties in {dest}",
                    "Certified pure vegetarian and Jain meal support",
                    "Direct booking confirmation with transparent rates",
                    "Complimentary airport transfers on luxury bookings"
                },
                Faqs = new()
                {
                    new()
                    {
                        Question = $"Which areas are best to stay in {dest}?",
                        Answer = $"Prime locations include downtown hubs near central shopping districts, beachfront avenues, and scenic retreats offering easy access to top sightseeing landmarks."
                    },
                    new()
                    {
                        Question = "Are vegetarian and Jain food options guaranteed?",
                        Answer = "Yes, our curated partner properties offer dedicated vegetarian menus and can cater to strict Jain dietary requirements upon request."
                    }
                },
                Tips = new()
                {
                    "Book at least 3-4 weeks in advance during peak travel seasons.",
                    "Check check-in times (standard 14:00) and request early arrival if arriving on morning flights."
                }
            },
            "TOUR" => new SeoTextResponseDto
            {
                Module = "TOUR",
                Destination = dest,
                Heading = $"Top Attractions & Things to Do in {dest}",
                Intro = $"Explore unforgettable sightseeing adventures, world-famous theme parks, skip-the-line ticket passes, and desert or nature excursions in {dest}. Our verified local guides ensure a seamless, hassle-free holiday.",
                BestTimeToVisit = "Ideal from October through March for sightseeing and outdoor tours.",
                Highlights = new()
                {
                    "Skip-the-line digital ticket confirmation",
                    "Licensed bilingual tour guides and private chauffeurs",
                    "Family-friendly itineraries with kid passes available"
                },
                Faqs = new()
                {
                    new()
                    {
                        Question = $"How do I receive my tour vouchers in {dest}?",
                        Answer = "Instant digital vouchers and QR admission tickets are sent directly via email and WhatsApp upon booking."
                    },
                    new()
                    {
                        Question = "Can tours be customized for families or private groups?",
                        Answer = "Yes, private vehicle upgrades and custom departure timings can be selected during checkout."
                    }
                },
                Tips = new()
                {
                    "Wear comfortable walking shoes for historic district explorations.",
                    "Carry digital copies of valid government photo IDs for attraction entrance."
                }
            },
            "TRANSFER" => new SeoTextResponseDto
            {
                Module = "TRANSFER",
                Destination = dest,
                Heading = $"Chauffeur Airport Transfers & Transit in {dest}",
                Intro = $"Arrive stress-free with guaranteed airport meet-and-greet services, modern air-conditioned vehicles, and professional chauffeurs in {dest}. Fixed transparent rates with 60 minutes complimentary wait time.",
                BestTimeToVisit = "Year-round 24/7 airport and intercity transit available.",
                Highlights = new()
                {
                    "60 minutes complimentary flight delay waiting time",
                    "Meet and greet with personalized nameboard",
                    "Fixed transparent rates inclusive of tolls and taxes",
                    "Clean executive sedans, MPVs, and tempo minibuses"
                },
                Faqs = new()
                {
                    new()
                    {
                        Question = "What happens if my flight is delayed?",
                        Answer = "We track your flight number in real-time and adjust pickup timing automatically with zero extra delay surcharge."
                    }
                },
                Tips = new()
                {
                    "Select MPVs (Innova/Ertiga) if traveling with more than 3 large check-in bags."
                }
            },
            "FLIGHT" => new SeoTextResponseDto
            {
                Module = "FLIGHT",
                Destination = dest,
                Heading = $"Cheap Commercial Flights to {dest}",
                Intro = $"Find guaranteed lowest airfares, non-stop routes, and verified baggage allowances for flights to {dest}. Instant digital e-ticketing and 24/7 passenger assistance.",
                BestTimeToVisit = "Compare shoulder seasons for best value fares.",
                Highlights = new()
                {
                    "Transparent airfares with no hidden surcharge",
                    "Complimentary pure veg and Jain meal requests",
                    "Instant digital ticketing via email and WhatsApp"
                },
                Faqs = new()
                {
                    new()
                    {
                        Question = "How much baggage is allowed on commercial flights?",
                        Answer = "Standard international allowances typically include 25-30 kg check-in baggage plus 7 kg cabin baggage, as detailed on each offer card."
                    }
                },
                Tips = new()
                {
                    "Confirm terminal information 24 hours prior to scheduled departure."
                }
            },
            "VISA" => new SeoTextResponseDto
            {
                Module = "VISA",
                Destination = dest,
                Heading = $"{dest} Tourist & Business E-Visa Assistance",
                Intro = $"Fast-track your visa application for {dest} with white-glove consular documentation review, 99.4% approval success rate, and express 24-48 hour turnaround options.",
                BestTimeToVisit = "Apply at least 2 weeks before scheduled travel dates.",
                Highlights = new()
                {
                    "100% manual document pre-screening by visa experts",
                    "Rejection shield protection and re-file support",
                    "Dedicated WhatsApp consular officer 24/7"
                },
                Faqs = new()
                {
                    new()
                    {
                        Question = $"What documents are needed for a {dest} tourist visa?",
                        Answer = "Passport copy with 6+ months validity, passport-size photograph with white background, confirmed flight return tickets, and hotel accommodation proof."
                    }
                },
                Tips = new()
                {
                    "Ensure passport validity extends at least 6 months beyond intended stay."
                }
            },
            _ => new SeoTextResponseDto
            {
                Module = mod,
                Destination = dest,
                Heading = $"Travel Guide & Best Experiences in {dest}",
                Intro = $"Discover curated holiday packages, verified accommodations, certified pure vegetarian and Jain culinary options, and private transfers in {dest}.",
                BestTimeToVisit = "Check seasonal weather advisories for best experience.",
                Highlights = new()
                {
                    "Curated itineraries crafted by destination specialists",
                    "100% vegetarian & Jain meal catering",
                    "24/7 traveler assistance on ground"
                },
                Faqs = new()
                {
                    new()
                    {
                        Question = $"Why book your {dest} journey with GujjuTours?",
                        Answer = "Over 40,000+ satisfied travelers trust GujjuTours for authentic hospitality, transparent pricing, and 24/7 dedicated trip support."
                    }
                },
                Tips = new()
                {
                    "Connect with our 24/7 WhatsApp concierge for customized itinerary planning."
                }
            }
        };

        return Ok(response);
    }
}
