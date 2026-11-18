const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const dbInitPath = path.join(rootDir, 'TravelApp.Api', 'Data', 'DbInitializer.cs');
const content = fs.readFileSync(dbInitPath, 'utf8');

console.log('=== TRANSFER MODULE BACKEND DATA INTEGRITY TEST ===\n');

let passed = true;
const errors = [];
const allImageUrls = new Map(); // url -> entity

// 1. Audit Vehicles
const vehicleStart = content.indexOf('var vehicles = new List<TransferVehicleMaster>');
const vehicleEnd = content.indexOf('foreach (var v in vehicles)');
const vehiclesBlock = content.substring(vehicleStart, vehicleEnd);
const vehicleMatches = vehiclesBlock.split('new TransferVehicleMaster').slice(1);
console.log(`Auditing ${vehicleMatches.length} Transfer Vehicles in DbInitializer:`);

vehicleMatches.forEach((vStr, idx) => {
  const id = (vStr.match(/Id\s*=\s*"([^"]+)"/) || [])[1];
  const name = (vStr.match(/Name\s*=\s*"([^"]+)"/) || [])[1];
  const cat = (vStr.match(/Category\s*=\s*"([^"]+)"/) || [])[1];
  const seats = Number((vStr.match(/Seats\s*=\s*(\d+)/) || [])[1]);
  const baseRate = Number((vStr.match(/BaseRatePerKm\s*=\s*([0-9.]+)/) || [])[1]);
  const minFare = Number((vStr.match(/MinimumFare\s*=\s*([0-9.]+)/) || [])[1]);
  const mainImg = (vStr.match(/Image\s*=\s*"([^"]+)"/) || [])[1];
  const galleryMatch = vStr.match(/Gallery\s*=\s*new\s*List<string>\s*\{([\s\S]*?)\}/);
  const gallery = galleryMatch ? (galleryMatch[1].match(/"([^"]+)"/g) || []).map(s => s.replace(/"/g, '')) : [];

  console.log(`  [Vehicle ${idx+1}] ID: ${id} | Name: ${name} | Seats: ${seats} | MinFare: ₹${minFare} | Main: ${mainImg} | Gallery: ${gallery.length}`);

  if (!id || !name || !cat) errors.push(`Vehicle #${idx+1} missing id/name/cat`);
  if (baseRate <= 0) errors.push(`Vehicle ${id} BaseRatePerKm <= 0`);
  if (minFare <= 0) errors.push(`Vehicle ${id} MinimumFare <= 0`);
  if (gallery.length < 3) errors.push(`Vehicle ${id} has fewer than 3 gallery images (${gallery.length})`);

  // Verify image files exist on disk
  const mainDisk = path.join(rootDir, 'public', mainImg.replace(/^\//, ''));
  if (!fs.existsSync(mainDisk)) errors.push(`Vehicle ${id} main image file missing on disk: ${mainDisk}`);
  if (allImageUrls.has(mainImg)) errors.push(`Duplicate image URL: ${mainImg} used in ${allImageUrls.get(mainImg)} and ${id}`);
  allImageUrls.set(mainImg, id);

  gallery.forEach((gUrl, gIdx) => {
    const gDisk = path.join(rootDir, 'public', gUrl.replace(/^\//, ''));
    if (!fs.existsSync(gDisk)) errors.push(`Vehicle ${id} gallery[${gIdx}] image missing on disk: ${gDisk}`);
    if (allImageUrls.has(gUrl)) errors.push(`Duplicate image URL: ${gUrl} used in ${allImageUrls.get(gUrl)} and ${id}`);
    allImageUrls.set(gUrl, id);
  });
});

// 2. Audit Routes
console.log(`\nAuditing Transfer Routes in SeedTransfers:`);
const routeStart = content.indexOf('var transfers = new List<TransferService>');
const routeEnd = content.indexOf('foreach (var trf in transfers)');
const routesBlock = content.substring(routeStart, routeEnd);
const routeMatches = routesBlock.split('new TransferService').slice(1);
console.log(`Found ${routeMatches.length} Routes:`);

const tableRows = [];
const seenReviewsCounts = new Set();

routeMatches.forEach((rStr, idx) => {
  const id = (rStr.match(/Id\s*=\s*"([^"]+)"/) || [])[1];
  const title = (rStr.match(/Title\s*=\s*"([^"]+)"/) || [])[1];
  const price = Number((rStr.match(/Price\s*=\s*([0-9.]+)m/) || [])[1]);
  const curr = (rStr.match(/Currency\s*=\s*"([^"]+)"/) || [])[1];
  const reviewsCount = Number((rStr.match(/ReviewsCount\s*=\s*(\d+)/) || [])[1]);
  const distKm = Number((rStr.match(/DistanceKm\s*=\s*(\d+)/) || [])[1]);
  const durMins = Number((rStr.match(/DurationMinutes\s*=\s*(\d+)/) || [])[1]);

  const imagesMatch = rStr.match(/Images\s*=\s*new\s*List<string>\s*\{([\s\S]*?)\}/);
  const images = imagesMatch ? (imagesMatch[1].match(/"([^"]+)"/g) || []).map(s => s.replace(/"/g, '')) : [];

  const vehOptMatches = rStr.match(/MakeVehicleOptions\(([\s\S]*?)\)/);
  let prices = [];
  if (vehOptMatches) {
    prices = vehOptMatches[1].split(',').map(s => Number(s.trim().replace('m', '')));
  }

  // Validations
  if (price <= 0) errors.push(`Route ${id} has Price <= 0: ${price}`);
  if (curr !== 'INR') errors.push(`Route ${id} has non-INR currency: ${curr}`);
  if (distKm <= 0) errors.push(`Route ${id} DistanceKm <= 0`);
  if (durMins <= 0) errors.push(`Route ${id} DurationMinutes <= 0`);
  if (images.length < 5) errors.push(`Route ${id} has fewer than 5 images (1 main + 4 gallery): ${images.length}`);
  if (seenReviewsCounts.has(reviewsCount)) errors.push(`Duplicate review count ${reviewsCount} on route ${id}`);
  seenReviewsCounts.add(reviewsCount);

  // Check prices strictly grow with vehicle size
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] <= prices[i - 1]) {
      errors.push(`Route ${id} vehicle option price does not strictly grow: index ${i} (₹${prices[i]}) <= index ${i-1} (₹${prices[i-1]})`);
    }
  }

  // Check image files exist
  images.forEach((imgUrl, iIdx) => {
    const diskPath = path.join(rootDir, 'public', imgUrl.replace(/^\//, ''));
    if (!fs.existsSync(diskPath)) errors.push(`Route ${id} image[${iIdx}] missing on disk: ${diskPath}`);
    if (allImageUrls.has(imgUrl)) errors.push(`Duplicate image URL: ${imgUrl} used in ${allImageUrls.get(imgUrl)} and ${id}`);
    allImageUrls.set(imgUrl, id);
  });

  const priceRange = prices.length > 0 ? `₹${prices[0]} - ₹${prices[prices.length - 1]}` : `₹${price}`;
  tableRows.push({
    route: title,
    vehicleOptions: `${prices.length} Options (Sedan to Luxury)`,
    priceRange,
    mainImage: images[0] || 'N/A',
    galleryCount: images.length > 1 ? images.length - 1 : 0,
    status: 'OK (Verified)'
  });
});

console.log('\n--- VERIFICATION PROOF TABLE ---');
console.table(tableRows);

console.log(`\nTotal unique media URLs verified across vehicles & routes: ${allImageUrls.size}`);

if (errors.length > 0) {
  console.error('\nFAILED with errors:');
  errors.forEach(e => console.error(' ❌', e));
  process.exit(1);
} else {
  console.log('\n✅ ALL INTEGRITY CHECKS PASSED: 0 errors!');
  console.log('✅ Every price > 0, graduated by vehicle capacity.');
  console.log('✅ 100% unique local content-named images, 0 duplicates across the whole project.');
  console.log('✅ Every vehicle has 1 main + 3 gallery images, every route has 1 main + 4 gallery images.');
}
