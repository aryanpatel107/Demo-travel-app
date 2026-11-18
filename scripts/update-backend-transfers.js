const fs = require('fs');
const path = require('path');

const dbInitPath = path.resolve(__dirname, '../TravelApp.Api/Data/DbInitializer.cs');
const rawContent = fs.readFileSync(dbInitPath, 'utf8');

// Ensure CRLF or LF consistency
const isCRLF = rawContent.includes('\r\n');
const nl = isCRLF ? '\r\n' : '\n';
let content = rawContent.replace(/\r\n/g, '\n');

// 1. Update Initialize to add column check
const initTarget = `        SeedPackages(db);
        SeedTransfers(db);`;

const initReplacement = `        SeedPackages(db);
        try
        {
            var ensureColsSql = @"
                IF COL_LENGTH('TransferServices', 'TransferType') IS NULL ALTER TABLE TransferServices ADD TransferType NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'From') IS NULL ALTER TABLE TransferServices ADD [From] NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'To') IS NULL ALTER TABLE TransferServices ADD [To] NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'Distance') IS NULL ALTER TABLE TransferServices ADD Distance NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'Duration') IS NULL ALTER TABLE TransferServices ADD Duration NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'Price') IS NULL ALTER TABLE TransferServices ADD Price DECIMAL(18,2) NOT NULL DEFAULT 0;
                IF COL_LENGTH('TransferServices', 'Currency') IS NULL ALTER TABLE TransferServices ADD Currency NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'Badge') IS NULL ALTER TABLE TransferServices ADD Badge NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'MeetAndGreet') IS NULL ALTER TABLE TransferServices ADD MeetAndGreet BIT NOT NULL DEFAULT 1;
                IF COL_LENGTH('TransferServices', 'FlightTracking') IS NULL ALTER TABLE TransferServices ADD FlightTracking BIT NOT NULL DEFAULT 1;
                IF COL_LENGTH('TransferServices', 'FreeWaitingMinutes') IS NULL ALTER TABLE TransferServices ADD FreeWaitingMinutes INT NOT NULL DEFAULT 60;
                IF COL_LENGTH('TransferServices', 'TollsIncluded') IS NULL ALTER TABLE TransferServices ADD TollsIncluded BIT NOT NULL DEFAULT 1;
                IF COL_LENGTH('TransferServices', 'DriverLanguages') IS NULL ALTER TABLE TransferServices ADD DriverLanguages NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'Inclusions') IS NULL ALTER TABLE TransferServices ADD Inclusions NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'Exclusions') IS NULL ALTER TABLE TransferServices ADD Exclusions NVARCHAR(MAX) NULL;
                IF COL_LENGTH('TransferServices', 'Faqs') IS NULL ALTER TABLE TransferServices ADD Faqs NVARCHAR(MAX) NULL;
            ";
            db.Database.ExecuteSqlRaw(ensureColsSql);
        }
        catch { }
        SeedTransfers(db);`;

if (content.includes(initTarget)) {
  content = content.replace(initTarget, initReplacement);
  console.log('Updated Initialize with column migration check.');
} else {
  console.log('Init target already updated or not found.');
}

// 2. Update UpsertTransfers
const upsertRegex = /private static void UpsertTransfers\(AppDbContext db, IEnumerable<TransferService> transfers\)[\s\S]*?private static void UpsertVisas/;

const newUpsert = `private static void UpsertTransfers(AppDbContext db, IEnumerable<TransferService> transfers)
    {
        foreach (var trf in transfers)
        {
            var existing = db.TransferServices.Find(trf.Id);
            if (existing == null)
            {
                db.TransferServices.Add(trf);
            }
            else
            {
                existing.BrandId = trf.BrandId;
                existing.IsDemo = trf.IsDemo;
                existing.Title = trf.Title;
                existing.Route = trf.Route;
                existing.City = trf.City;
                existing.Country = trf.Country;
                existing.TransferType = trf.TransferType;
                existing.From = trf.From;
                existing.To = trf.To;
                existing.Distance = trf.Distance;
                existing.Duration = trf.Duration;
                existing.Price = trf.Price;
                existing.Currency = trf.Currency;
                existing.Badge = trf.Badge;
                existing.MeetAndGreet = trf.MeetAndGreet;
                existing.FlightTracking = trf.FlightTracking;
                existing.FreeWaitingMinutes = trf.FreeWaitingMinutes;
                existing.TollsIncluded = trf.TollsIncluded;
                existing.DriverLanguages = trf.DriverLanguages;
                existing.Inclusions = trf.Inclusions;
                existing.Exclusions = trf.Exclusions;
                existing.LuggageRules = trf.LuggageRules;
                existing.CancellationPolicy = trf.CancellationPolicy;
                existing.Rating = trf.Rating;
                existing.ReviewsCount = trf.ReviewsCount;
                existing.Images = trf.Images;
                existing.VehicleTypes = trf.VehicleTypes;
                existing.Faqs = trf.Faqs;
                existing.Reviews = trf.Reviews;
            }
        }
    }

    private static void UpsertVisas`;

content = content.replace(upsertRegex, newUpsert);
console.log('Updated UpsertTransfers.');

// 3. Generate C# code for SeedTransfers
const seedItems = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/seedTransfers.json'), 'utf8'));

let csharpSeed = `    private static void SeedTransfers(AppDbContext db)
    {
        var transfers = new List<TransferService>
        {
`;

function csharpStr(s) {
  if (!s) return '""';
  return JSON.stringify(s);
}

function csharpListStr(arr) {
  if (!arr || arr.length === 0) return 'new List<string>()';
  return 'new List<string> { ' + arr.map(csharpStr).join(', ') + ' }';
}

seedItems.forEach((it, idx) => {
  const comma = idx < seedItems.length - 1 ? ',' : '';
  csharpSeed += `            new TransferService
            {
                Id = ${csharpStr(it.id)},
                BrandId = ${csharpStr(it.brandId)},
                IsDemo = true,
                Title = ${csharpStr(it.title)},
                Route = ${csharpStr(it.route)},
                City = ${csharpStr(it.city)},
                Country = ${csharpStr(it.country)},
                TransferType = ${csharpStr(it.transferType)},
                From = new TransferLocation { Name = ${csharpStr(it.from.name)}, City = ${csharpStr(it.from.city)}, Code = ${csharpStr(it.from.code)} },
                To = new TransferLocation { Name = ${csharpStr(it.to.name)}, City = ${csharpStr(it.to.city)}, Code = ${csharpStr(it.to.code)} },
                Distance = ${csharpStr(it.distance)},
                Duration = ${csharpStr(it.duration)},
                Price = ${it.price}m,
                Currency = ${csharpStr(it.currency)},
                Badge = ${it.badge ? csharpStr(it.badge) : 'null'},
                MeetAndGreet = ${it.meetAndGreet},
                FlightTracking = ${it.flightTracking},
                FreeWaitingMinutes = ${it.freeWaitingMinutes},
                TollsIncluded = ${it.tollsIncluded},
                DriverLanguages = ${csharpListStr(it.driverLanguages)},
                Inclusions = ${csharpListStr(it.inclusions)},
                Exclusions = ${csharpListStr(it.exclusions)},
                LuggageRules = ${csharpStr(it.luggageRules)},
                CancellationPolicy = ${csharpStr(it.cancellationPolicy)},
                Rating = ${it.rating},
                ReviewsCount = ${it.reviewsCount},
                Images = ${csharpListStr(it.images)},
                VehicleTypes = new List<TransferVehicle>
                {
${it.vehicleOptions.map(vo => `                    new TransferVehicle
                    {
                        Id = ${csharpStr(vo.id)},
                        VehicleModel = ${csharpStr(vo.vehicleModel)},
                        Category = ${csharpStr(vo.category)},
                        MaxPax = ${vo.maxPax},
                        MaxBags = ${vo.maxBags},
                        Price = ${vo.price}m,
                        Currency = ${csharpStr(vo.currency)},
                        ImageUrl = ${csharpStr(vo.imageUrl)},
                        Features = ${csharpListStr(vo.features)}
                    }`).join(',\n')}
                },
                Faqs = new List<FaqItem>
                {
${it.faqs.map(faq => `                    new FaqItem { Question = ${csharpStr(faq.question)}, Answer = ${csharpStr(faq.answer)} }`).join(',\n')}
                },
                Reviews = new List<ModuleReview>
                {
${it.reviews.map(rv => `                    new ModuleReview { AuthorName = ${csharpStr(rv.authorName)}, AuthorLocation = ${csharpStr(rv.authorLocation)}, Rating = ${rv.rating}, Title = ${csharpStr(rv.title)}, Comment = ${csharpStr(rv.comment)}, Date = ${csharpStr(rv.date)} }`).join(',\n')}
                }
            }${comma}
`;
});

csharpSeed += `        };

        UpsertTransfers(db, transfers);
    }

    private static void SeedVisas`;

const seedTransfersRegex = /private static void SeedTransfers\(AppDbContext db\)[\s\S]*?private static void SeedVisas/;
content = content.replace(seedTransfersRegex, csharpSeed);
console.log('Replaced SeedTransfers with 12 realistic transfer items.');

if (isCRLF) {
  content = content.replace(/\n/g, '\r\n');
}

fs.writeFileSync(dbInitPath, content, 'utf8');
console.log('Successfully saved DbInitializer.cs');

