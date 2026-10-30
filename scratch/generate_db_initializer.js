const fs = require('fs');
const path = require('path');

const tours = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'tours.json'), 'utf8'));
const packages = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'packages.json'), 'utf8'));
const transfers = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'transfers.json'), 'utf8'));
const visas = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'visas.json'), 'utf8'));
const restaurants = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'restaurants.json'), 'utf8'));

function escapeCs(str) {
    if (!str) return '""';
    return JSON.stringify(str);
}

function generateReviews(revs) {
    if (!revs || revs.length === 0) return 'new List<ModuleReview>()';
    const lines = revs.map(r => `                    new ModuleReview { AuthorName = ${escapeCs(r.AuthorName)}, AuthorLocation = ${escapeCs(r.AuthorLocation)}, Rating = ${r.Rating}, Title = ${escapeCs(r.Title)}, Comment = ${escapeCs(r.Comment)}, Date = ${escapeCs(r.Date)} }`);
    return `new List<ModuleReview>\n                {\n${lines.join(',\n')}\n                }`;
}

function generateStringList(arr) {
    if (!arr || arr.length === 0) return 'new List<string>()';
    return `new List<string> { ${arr.map(s => escapeCs(s)).join(', ')} }`;
}

// 1. Tours C#
function generateToursCs() {
    const items = tours.map(t => {
        const itin = t.Itinerary.map(i => `                        new TourItineraryItem { TimeSlot = ${escapeCs(i.TimeSlot)}, Title = ${escapeCs(i.Title)}, Description = ${escapeCs(i.Description)} }`).join(',\n');
        return `            new Tour
            {
                Id = ${escapeCs(t.Id)},
                BrandId = ${escapeCs(t.BrandId)},
                IsDemo = true,
                Title = ${escapeCs(t.Title)},
                Subtitle = ${escapeCs(t.Subtitle)},
                City = ${escapeCs(t.City)},
                Country = ${escapeCs(t.Country)},
                Duration = ${escapeCs(t.Duration)},
                Price = ${t.Price}m,
                Currency = ${escapeCs(t.Currency)},
                Category = ${escapeCs(t.Category)},
                Rating = ${t.Rating},
                ReviewsCount = ${t.ReviewsCount},
                MeetingPoint = ${escapeCs(t.MeetingPoint)},
                CancellationPolicy = ${escapeCs(t.CancellationPolicy)},
                Images = ${generateStringList(t.Images)},
                Highlights = ${generateStringList(t.Highlights)},
                Itinerary = new List<TourItineraryItem>
                {
${itin}
                },
                Inclusions = ${generateStringList(t.Inclusions)},
                Exclusions = ${generateStringList(t.Exclusions)},
                Reviews = ${generateReviews(t.Reviews)}
            }`;
    });

    return `    private static void SeedTours(AppDbContext db)
    {
        if (db.Tours.Count() >= 12) return;
        db.Tours.RemoveRange(db.Tours);

        var tours = new List<Tour>
        {
${items.join(',\n')}
        };

        db.Tours.AddRange(tours);
    }`;
}

// 2. Packages C#
function generatePackagesCs() {
    const items = packages.map(p => {
        const dayItin = p.DayWiseItinerary.map(d => `                        new DayItinerary { Day = ${d.Day}, Title = ${escapeCs(d.Title)}, Description = ${escapeCs(d.Description)}, Meals = ${escapeCs(d.Meals)}, Hotel = ${escapeCs(d.Hotel)} }`).join(',\n');
        return `            new HolidayPackage
            {
                Id = ${escapeCs(p.Id)},
                BrandId = ${escapeCs(p.BrandId)},
                IsDemo = true,
                Title = ${escapeCs(p.Title)},
                Subtitle = ${escapeCs(p.Subtitle)},
                DurationDays = ${p.DurationDays},
                DurationNights = ${p.DurationNights},
                Price = ${p.Price}m,
                Currency = ${escapeCs(p.Currency)},
                Badge = ${escapeCs(p.Badge)},
                Rating = ${p.Rating},
                ReviewsCount = ${p.ReviewsCount},
                Destinations = ${generateStringList(p.Destinations)},
                HotelsIncluded = ${generateStringList(p.HotelsIncluded)},
                Images = ${generateStringList(p.Images)},
                DayWiseItinerary = new List<DayItinerary>
                {
${dayItin}
                },
                Inclusions = ${generateStringList(p.Inclusions)},
                Exclusions = ${generateStringList(p.Exclusions)},
                DepartureDates = ${generateStringList(p.DepartureDates)},
                Terms = ${generateStringList(p.Terms)},
                Reviews = ${generateReviews(p.Reviews)}
            }`;
    });

    return `    private static void SeedPackages(AppDbContext db)
    {
        if (db.HolidayPackages.Count() >= 12) return;
        db.HolidayPackages.RemoveRange(db.HolidayPackages);

        var packages = new List<HolidayPackage>
        {
${items.join(',\n')}
        };

        db.HolidayPackages.AddRange(packages);
    }`;
}

// 3. Transfers C#
function generateTransfersCs() {
    const items = transfers.map(tr => {
        const veh = tr.VehicleTypes.map(v => `                        new TransferVehicle { Id = ${escapeCs(v.Id)}, VehicleModel = ${escapeCs(v.VehicleModel)}, Category = ${escapeCs(v.Category)}, MaxPax = ${v.MaxPax}, MaxBags = ${v.MaxBags}, Price = ${v.Price}m, Currency = ${escapeCs(v.Currency)}, ImageUrl = ${escapeCs(v.ImageUrl)}, Features = ${generateStringList(v.Features)} }`).join(',\n');
        return `            new TransferService
            {
                Id = ${escapeCs(tr.Id)},
                BrandId = ${escapeCs(tr.BrandId)},
                IsDemo = true,
                Title = ${escapeCs(tr.Title)},
                Route = ${escapeCs(tr.Route)},
                City = ${escapeCs(tr.City)},
                Country = ${escapeCs(tr.Country)},
                LuggageRules = ${escapeCs(tr.LuggageRules)},
                CancellationPolicy = ${escapeCs(tr.CancellationPolicy)},
                Rating = ${tr.Rating},
                ReviewsCount = ${tr.ReviewsCount},
                Images = ${generateStringList(tr.Images)},
                VehicleTypes = new List<TransferVehicle>
                {
${veh}
                },
                Reviews = ${generateReviews(tr.Reviews)}
            }`;
    });

    return `    private static void SeedTransfers(AppDbContext db)
    {
        if (db.TransferServices.Count() >= 12) return;
        db.TransferServices.RemoveRange(db.TransferServices);

        var transfers = new List<TransferService>
        {
${items.join(',\n')}
        };

        db.TransferServices.AddRange(transfers);
    }`;
}

// 4. Visas C#
function generateVisasCs() {
    const items = visas.map(v => {
        const vTypes = v.VisaTypes.map(vt => `                        new VisaTypeDetail { Id = ${escapeCs(vt.Id)}, Name = ${escapeCs(vt.Name)}, ProcessingTime = ${escapeCs(vt.ProcessingTime)}, Fees = ${vt.Fees}m, Currency = ${escapeCs(vt.Currency)}, Validity = ${escapeCs(vt.Validity)}, StayDuration = ${escapeCs(vt.StayDuration)}, EntryType = ${escapeCs(vt.EntryType)} }`).join(',\n');
        const faqs = v.Faqs.map(f => `                        new FaqItem { Question = ${escapeCs(f.Question)}, Answer = ${escapeCs(f.Answer)} }`).join(',\n');
        return `            new VisaService
            {
                Id = ${escapeCs(v.Id)},
                BrandId = ${escapeCs(v.BrandId)},
                IsDemo = true,
                Country = ${escapeCs(v.Country)},
                Title = ${escapeCs(v.Title)},
                Description = ${escapeCs(v.Description)},
                HeroImage = ${escapeCs(v.HeroImage)},
                Rating = ${v.Rating},
                SuccessRate = ${v.SuccessRate},
                VisaTypes = new List<VisaTypeDetail>
                {
${vTypes}
                },
                DocumentsRequired = ${generateStringList(v.DocumentsRequired)},
                Faqs = new List<FaqItem>
                {
${faqs}
                }
            }`;
    });

    return `    private static void SeedVisas(AppDbContext db)
    {
        if (db.VisaServices.Count() >= 12) return;
        db.VisaServices.RemoveRange(db.VisaServices);

        var visas = new List<VisaService>
        {
${items.join(',\n')}
        };

        db.VisaServices.AddRange(visas);
    }`;
}

// 5. Restaurants C#
function generateRestaurantsCs() {
    const items = restaurants.map(r => {
        return `            new RestaurantItem
            {
                Id = ${escapeCs(r.Id)},
                BrandId = ${escapeCs(r.BrandId)},
                IsDemo = true,
                Name = ${escapeCs(r.Name)},
                Cuisine = ${escapeCs(r.Cuisine)},
                City = ${escapeCs(r.City)},
                Country = ${escapeCs(r.Country)},
                PriceLevel = ${escapeCs(r.PriceLevel)},
                Address = ${escapeCs(r.Address)},
                OpeningHours = ${escapeCs(r.OpeningHours)},
                Phone = ${escapeCs(r.Phone)},
                Rating = ${r.Rating},
                ReviewsCount = ${r.ReviewsCount},
                Images = ${generateStringList(r.Images)},
                MenuHighlights = ${generateStringList(r.MenuHighlights)},
                Features = ${generateStringList(r.Features)},
                Reviews = ${generateReviews(r.Reviews)}
            }`;
    });

    return `    private static void SeedRestaurants(AppDbContext db)
    {
        if (db.RestaurantItems.Count() >= 12) return;
        db.RestaurantItems.RemoveRange(db.RestaurantItems);

        var restaurants = new List<RestaurantItem>
        {
${items.join(',\n')}
        };

        db.RestaurantItems.AddRange(restaurants);
    }`;
}

// Now update DbInitializer.cs
const dbInitPath = path.resolve(__dirname, '../TravelApp.Api/Data/DbInitializer.cs');
const dbInitSrc = fs.readFileSync(dbInitPath, 'utf8');

const toursIdx = dbInitSrc.indexOf('private static void SeedTours(AppDbContext db)');
if (toursIdx === -1) {
    console.error('Could not find SeedTours in DbInitializer.cs');
    process.exit(1);
}

const beforeTours = dbInitSrc.slice(0, toursIdx);

const newMethods = [
    generateToursCs(),
    generatePackagesCs(),
    generateTransfersCs(),
    generateVisasCs(),
    generateRestaurantsCs()
].join('\n\n');

const fullUpdated = `${beforeTours}${newMethods}\n}\n`;

fs.writeFileSync(dbInitPath, fullUpdated, 'utf8');
console.log('Successfully updated TravelApp.Api/Data/DbInitializer.cs with full C# seed data!');

