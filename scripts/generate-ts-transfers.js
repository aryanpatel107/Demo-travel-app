const fs = require('fs');
const path = require('path');

const rawItems = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/seedTransfers.json'), 'utf8'));

const normalizedItems = rawItems.map(it => {
  const vehicleOptions = (it.vehicleOptions || []).map(v => ({
    Id: v.id,
    id: v.id,
    VehicleModel: v.vehicleModel,
    vehicleModel: v.vehicleModel,
    Category: v.category || 'Sedan',
    category: v.category || 'Sedan',
    MaxPax: v.maxPax || 4,
    maxPax: v.maxPax || 4,
    MaxBags: v.maxBags || 2,
    maxBags: v.maxBags || 2,
    Price: v.price,
    price: v.price,
    Currency: v.currency || 'INR',
    currency: v.currency || 'INR',
    ImageUrl: v.imageUrl,
    imageUrl: v.imageUrl,
    Features: v.features || [],
    features: v.features || []
  }));

  const from = {
    Name: it.from.name,
    name: it.from.name,
    City: it.from.city,
    city: it.from.city,
    Code: it.from.code || '',
    code: it.from.code || ''
  };

  const to = {
    Name: it.to.name,
    name: it.to.name,
    City: it.to.city,
    city: it.to.city,
    Code: it.to.code || '',
    code: it.to.code || ''
  };

  const faqs = (it.faqs || []).map(f => ({
    Question: f.question,
    question: f.question,
    Answer: f.answer,
    answer: f.answer
  }));

  const reviews = (it.reviews || []).map(r => ({
    AuthorName: r.authorName,
    authorName: r.authorName,
    AuthorLocation: r.authorLocation,
    authorLocation: r.authorLocation,
    Rating: r.rating,
    rating: r.rating,
    Title: r.title,
    title: r.title,
    Comment: r.comment,
    comment: r.comment,
    Date: r.date,
    date: r.date
  }));

  return {
    Id: it.id,
    id: it.id,
    BrandId: it.brandId,
    brandId: it.brandId,
    IsDemo: true,
    isDemo: true,
    Title: it.title,
    title: it.title,
    Route: it.route,
    route: it.route,
    City: it.city,
    city: it.city,
    Country: it.country,
    country: it.country,
    TransferType: it.transferType,
    transferType: it.transferType,
    Type: it.transferType,
    type: it.transferType,
    From: from,
    from: from,
    To: to,
    to: to,
    Distance: it.distance,
    distance: it.distance,
    Duration: it.duration,
    duration: it.duration,
    Price: it.price,
    price: it.price,
    Currency: it.currency,
    currency: it.currency,
    Badge: it.badge,
    badge: it.badge,
    MeetAndGreet: it.meetAndGreet,
    meetAndGreet: it.meetAndGreet,
    FlightTracking: it.flightTracking,
    flightTracking: it.flightTracking,
    FreeWaitingMinutes: it.freeWaitingMinutes,
    freeWaitingMinutes: it.freeWaitingMinutes,
    TollsIncluded: it.tollsIncluded,
    tollsIncluded: it.tollsIncluded,
    DriverLanguages: it.driverLanguages,
    driverLanguages: it.driverLanguages,
    Inclusions: it.inclusions,
    inclusions: it.inclusions,
    Exclusions: it.exclusions,
    exclusions: it.exclusions,
    LuggageRules: it.luggageRules,
    luggageRules: it.luggageRules,
    CancellationPolicy: it.cancellationPolicy,
    cancellationPolicy: it.cancellationPolicy,
    Rating: it.rating,
    rating: it.rating,
    ReviewsCount: it.reviewsCount,
    reviewsCount: it.reviewsCount,
    Images: it.images,
    images: it.images,
    VehicleTypes: vehicleOptions,
    vehicleTypes: vehicleOptions,
    VehicleOptions: vehicleOptions,
    vehicleOptions: vehicleOptions,
    Faqs: faqs,
    faqs: faqs,
    Reviews: reviews,
    reviews: reviews
  };
});

const tsSeedContent = `import type { TransferDetail } from "./detailedModuleData";

export const SEED_TRANSFERS: TransferDetail[] = ${JSON.stringify(normalizedItems, null, 2)};
`;

fs.writeFileSync(path.resolve(__dirname, '../data/seedTransfers.ts'), tsSeedContent, 'utf8');
console.log('Regenerated travel-app/data/seedTransfers.ts');

if (fs.existsSync(path.resolve(__dirname, '../mobile/data'))) {
  fs.writeFileSync(path.resolve(__dirname, '../mobile/data/seedTransfers.ts'), tsSeedContent, 'utf8');
  console.log('Regenerated travel-app/mobile/data/seedTransfers.ts');
}
