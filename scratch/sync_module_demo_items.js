const fs = require('fs');
const path = require('path');

const detailedPath = path.resolve(__dirname, '../data/detailedModuleData.ts');
const detailedContent = fs.readFileSync(detailedPath, 'utf8');

function extractArray(name) {
    const start = detailedContent.indexOf(`export const ${name}`);
    if (start === -1) return [];
    const equalIdx = detailedContent.indexOf('=', start);
    const openBracket = detailedContent.indexOf('[', equalIdx);
    const closeBracket = detailedContent.indexOf('];', openBracket);
    const jsonStr = detailedContent.slice(openBracket, closeBracket + 1);
    return JSON.parse(jsonStr);
}

const hotels = extractArray('DETAILED_HOTELS');
const tours = extractArray('DETAILED_TOURS');
const packages = extractArray('DETAILED_PACKAGES');
const transfers = extractArray('DETAILED_TRANSFERS');
const visas = extractArray('DETAILED_VISAS');
const restaurants = extractArray('DETAILED_RESTAURANTS');

console.log(`Loaded: ${hotels.length} hotels, ${tours.length} tours, ${packages.length} packages, ${transfers.length} transfers, ${visas.length} visas, ${restaurants.length} restaurants.`);

const items = [];

// Hotels
hotels.forEach(h => {
    items.push({
        id: h.Id,
        moduleCode: "HOTEL",
        brandKey: h.BrandId,
        title: h.Name,
        subtitle: h.Description.length > 85 ? h.Description.slice(0, 85) + "..." : h.Description,
        location: `${h.City}, ${h.Country}`,
        image: h.Images[0],
        badge: h.Badge || "Recommended",
        rating: h.Rating,
        reviewsCount: h.ReviewsCount,
        starRating: h.StarRating,
        category: h.PropertyCategory,
        price: `${h.Currency === 'INR' ? '₹' : '$'}${h.PriceFrom.toLocaleString()}`,
        unit: "per night",
        features: h.Amenities.slice(0, 4),
        destinationCity: h.City
    });
});

// Tours
tours.forEach(t => {
    items.push({
        id: t.Id,
        moduleCode: "TOUR",
        brandKey: t.BrandId,
        title: t.Title,
        subtitle: t.Subtitle,
        location: `${t.City}, ${t.Country}`,
        image: t.Images[0],
        badge: t.Duration,
        rating: t.Rating,
        reviewsCount: t.ReviewsCount,
        category: t.Category,
        price: `${t.Currency === 'INR' ? '₹' : '$'}${t.Price.toLocaleString()}`,
        unit: "per person",
        features: t.Highlights.slice(0, 4),
        destinationCity: t.City
    });
});

// Packages
packages.forEach(p => {
    items.push({
        id: p.Id,
        moduleCode: "PACKAGE",
        brandKey: p.BrandId,
        title: p.Title,
        subtitle: p.Subtitle,
        location: p.Destinations.join(" & "),
        image: p.Images[0],
        badge: p.Badge || "Bestseller",
        rating: p.Rating,
        reviewsCount: p.ReviewsCount,
        price: `${p.Currency === 'INR' ? '₹' : '$'}${p.Price.toLocaleString()}`,
        unit: `${p.DurationDays}D / ${p.DurationNights}N`,
        features: p.Inclusions.slice(0, 4),
        destinationCity: p.Destinations[0]
    });
});

// Transfers
transfers.forEach(tr => {
    const v = tr.VehicleTypes[0];
    items.push({
        id: tr.Id,
        moduleCode: "TRANSFER",
        brandKey: tr.BrandId,
        title: tr.Title,
        subtitle: tr.Route,
        location: `${tr.City}, ${tr.Country}`,
        image: tr.Images[0],
        rating: tr.Rating,
        reviewsCount: tr.ReviewsCount,
        price: `${v.Currency === 'INR' ? '₹' : '$'}${v.Price.toLocaleString()}`,
        unit: "one way",
        features: v.Features.slice(0, 4),
        destinationCity: tr.City
    });
});

// Visas
visas.forEach(v => {
    const vt = v.VisaTypes[0];
    items.push({
        id: v.Id,
        moduleCode: "VISA",
        brandKey: v.BrandId,
        title: v.Title,
        subtitle: v.Description.length > 85 ? v.Description.slice(0, 85) + "..." : v.Description,
        location: v.Country,
        image: v.HeroImage,
        badge: `${v.SuccessRate}% Success`,
        rating: v.Rating,
        price: `${vt.Currency === 'INR' ? '₹' : '$'}${vt.Fees.toLocaleString()}`,
        unit: "per applicant",
        features: [vt.ProcessingTime, vt.Validity, vt.EntryType, "100% Online"],
        destinationCity: v.Country
    });
});

// Restaurants
restaurants.forEach(r => {
    items.push({
        id: r.Id,
        moduleCode: "RESTAURANT",
        brandKey: r.BrandId,
        title: r.Name,
        subtitle: r.Cuisine,
        location: `${r.City}, ${r.Country}`,
        image: r.Images[0],
        rating: r.Rating,
        reviewsCount: r.ReviewsCount,
        price: r.PriceLevel,
        unit: "average meal",
        features: r.MenuHighlights.slice(0, 4),
        destinationCity: r.City
    });
});

console.log('Total MODULE_DEMO_ITEMS generated:', items.length);

const demoPath = path.resolve(__dirname, '../data/moduleDemoData.ts');
let demoContent = fs.readFileSync(demoPath, 'utf8');

// Replace export const MODULE_DEMO_ITEMS
const startIdx = demoContent.indexOf('export const MODULE_DEMO_ITEMS: DemoModuleItem[] =');
if (startIdx === -1) {
    console.error('Could not find MODULE_DEMO_ITEMS in moduleDemoData.ts');
    process.exit(1);
}

const semiIdx = demoContent.indexOf('];', startIdx);
const before = demoContent.slice(0, startIdx);
const after = demoContent.slice(semiIdx + 2);

const newDemoContent = `${before}export const MODULE_DEMO_ITEMS: DemoModuleItem[] = ${JSON.stringify(items, null, 2)};${after}`;

fs.writeFileSync(demoPath, newDemoContent, 'utf8');
console.log('Successfully updated travel-app/data/moduleDemoData.ts');

const mobileDemoPath = path.resolve(__dirname, '../mobile/data/moduleDemoData.ts');
fs.writeFileSync(mobileDemoPath, newDemoContent, 'utf8');
console.log('Successfully updated travel-app/mobile/data/moduleDemoData.ts');

