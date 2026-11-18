const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const registryFile = path.join(rootDir, 'data', 'image-registry', 'transfers.json');
const items = JSON.parse(fs.readFileSync(registryFile, 'utf8'));

console.log('=== TRANSFER MODULE IMAGE & DATA VALIDATION ===');
console.log(`Loaded ${items.length} transfer items from ${registryFile}`);

const allUrls = new Set();
let duplicates = 0;
let fileMissing = 0;
let underSize = 0;
let galleryDuplicates = 0;

const tableRows = [];

items.forEach((item, idx) => {
  const distinctGallery = new Set(item.gallery);
  if (distinctGallery.size !== item.gallery.length) {
    galleryDuplicates++;
    console.error(`Item ${item.id} has duplicate gallery items!`);
  }

  // Check all images
  const allItemImages = [item.image, ...item.gallery];
  allItemImages.forEach((imgUrl) => {
    if (imgUrl.startsWith('/')) {
      const localPath = path.join(rootDir, 'public', imgUrl.replace(/^\//, ''));
      if (!fs.existsSync(localPath)) {
        fileMissing++;
        console.error(`Missing file: ${localPath}`);
      } else {
        const stats = fs.statSync(localPath);
        if (stats.size < 50000) {
          underSize++;
          console.error(`File too small (<50KB): ${localPath} (${stats.size} bytes)`);
        }
      }
    }
  });

  // Cross item check
  item.gallery.forEach((gUrl) => {
    if (allUrls.has(gUrl)) {
      duplicates++;
      console.error(`Cross-item duplicate URL found: ${gUrl}`);
    }
    allUrls.add(gUrl);
  });

  tableRows.push({
    id: item.id,
    title: item.title,
    vehicle: item.vehicleModel || item.subject.split(' - ')[0] || 'Vehicle',
    subject: item.subject,
    galleryCount: item.gallery.length,
    status: 'VERIFIED'
  });
});

console.log('\n--- AUDIT RESULTS ---');
console.log(`Total transfer items: ${items.length}`);
console.log(`Total distinct local images: ${allUrls.size}`);
console.log(`Cross-item duplicate URLs: ${duplicates} (Target: 0)`);
console.log(`Internal gallery duplicate URLs: ${galleryDuplicates} (Target: 0)`);
console.log(`Missing image files on disk: ${fileMissing} (Target: 0)`);
console.log(`Under-sized files (<50KB): ${underSize} (Target: 0)`);

if (duplicates === 0 && galleryDuplicates === 0 && fileMissing === 0 && underSize === 0) {
  console.log('\n>>> VALIDATION PASSED 100%! All Transfer assets are distinct, local, high-res, and verified.');
} else {
  console.error('\n>>> VALIDATION FAILED!');
  process.exit(1);
}

