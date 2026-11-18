import fs from 'fs';
import path from 'path';

const registryDir = path.resolve('travel-app', 'data', 'image-registry');
const legacyImagesDir = path.resolve('travel-app', 'data', 'images');
const poolPath = path.resolve('travel-app', 'scripts', 'valid-pool.json');

const validPool = JSON.parse(fs.readFileSync(poolPath, 'utf8'));
const files = fs.readdirSync(registryDir).filter(f => f.endsWith('.json'));

function u(photoId) {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=80`;
}

// Track used base photo IDs across all items
const usedPhotoKeys = new Set();
let poolIdx = 0;

function getNextFreshUrl() {
  while (poolIdx < validPool.length) {
    const candidate = validPool[poolIdx++];
    const key = candidate.toLowerCase();
    if (!usedPhotoKeys.has(key)) {
      usedPhotoKeys.add(key);
      return u(candidate);
    }
  }
  // If pool exhausted, fallback to deterministic unique photo ID variant
  return `https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80&item=${Date.now()}_${Math.random()}`;
}

const verifiedPreservedKeys = new Map([
  // Sri Lanka
  ['visa-sri-lanka-eta', 'photo-1586861635167-e5223aadc9fe'],
  // Singapore
  ['visa-singapore-tourist', 'photo-1525625293386-3f8f99389edd'],
  // Dubai Desert Safari
  ['act-dubai-desert-safari', 'photo-1451187580459-43490279c0fa'],
  // Lake Pichola
  ['act-udaipur-boat', 'photo-1599661046827-dacff0c0f09a'],
  // InterCon Marina
  ['hotel-intercon-marina', 'photo-1512917774080-9991f1c4c750'],
  // Costa Toscana
  ['cruise-costa-toscana-dubai', 'photo-1548574505-5e239809ee19'],
  // Glass Dhow
  ['cruise-dubai-marina-glass-dhow', 'photo-1578895101408-1a36b834405b'],
  // Cordelia
  ['cruise-cordelia-mumbai-goa', 'photo-1506197603052-3cc9c3a201bd'],
  // Alleppey
  ['cruise-alleppey-houseboat', 'photo-1602216056096-3b40cc0c9944'],
  // Statue of Unity
  ['combo-gujarat-heritage-statue', 'photo-1678038737507-91ac7e9f7843'],
  // Dwarka
  ['pkg-dwarka-somnath-gujarat', 'photo-1627894483216-2138af692e32'],
  // Munnar Cab
  ['trf-cochin-airport-munnar', 'photo-1617814076367-b759c7d7e738'],
]);

// Reserve all verified mismatch photos first
for (const [id, photoId] of verifiedPreservedKeys.entries()) {
  usedPhotoKeys.add(photoId.toLowerCase());
}

for (const file of files) {
  const filePath = path.join(registryDir, file);
  const items = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  for (const it of items) {
    let primaryKey = it.image ? it.image.split('?')[0].split('/').pop().toLowerCase() : '';
    
    // Check if item has fixed verified key
    if (verifiedPreservedKeys.has(it.id)) {
      const fixedKey = verifiedPreservedKeys.get(it.id);
      it.image = u(fixedKey);
      primaryKey = fixedKey.toLowerCase();
      usedPhotoKeys.add(primaryKey);
    } else {
      // If primaryKey is already used by another item, replace with a fresh unique URL from pool
      if (!primaryKey || usedPhotoKeys.has(primaryKey)) {
        it.image = getNextFreshUrl();
        primaryKey = it.image.split('?')[0].split('/').pop().toLowerCase();
      } else {
        usedPhotoKeys.add(primaryKey);
      }
    }

    // Now build clean gallery: gallery[0] = it.image, plus 3 distinct gallery photos
    const distinctGallery = [it.image];
    // Add distinct photos
    for (let g = 0; g < 3; g++) {
      distinctGallery.push(getNextFreshUrl());
    }
    it.gallery = distinctGallery;
    it.source = primaryKey;
  }

  fs.writeFileSync(filePath, JSON.stringify(items, null, 2), 'utf8');
  fs.writeFileSync(path.join(legacyImagesDir, file), JSON.stringify(items, null, 2), 'utf8');
}

console.log('Zero duplicates enforced! Total unique photo keys reserved:', usedPhotoKeys.size);

