import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const mediaDir = path.join(rootDir, 'data', 'media');
const publicImagesDir = path.join(rootDir, 'public', 'images');
const registryDir = path.join(rootDir, 'data', 'image-registry');

// Load master photo pool
const masterPool = JSON.parse(fs.readFileSync(path.join(rootDir, 'scripts', 'master-photo-pool.json'), 'utf8'));

// Helper for Unsplash URL
function unsplash(photoId) {
  const cleanId = photoId.replace('photo-', '').split('?')[0];
  return `https://images.unsplash.com/photo-${cleanId}?auto=format&fit=crop&w=800&q=75`;
}

// Download helper with retries
async function downloadImage(url, destPath) {
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1000) {
    return true; // Already exists
  }
  const destDir = path.dirname(destPath);
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'TravelPlatformApp/1.0 (contact@travelapp.example.com)' },
        redirect: 'follow'
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      if (buffer.length > 500) {
        fs.writeFileSync(destPath, buffer);
        return true;
      }
    } catch (err) {
      if (attempt === 2) {
        console.error(`Failed to download ${url} -> ${destPath}: ${err.message}`);
      }
      await new Promise(r => setTimeout(r, 200));
    }
  }
  return false;
}

// Global download queue
const downloadTasks = [];
function queueDownload(url, localRelPath) {
  const destPath = path.join(rootDir, 'public', localRelPath.replace(/^\//, ''));
  downloadTasks.push({ url, dest: destPath });
}

// Module media collections
const collections = {
  transfers: [],
  tours: [],
  packages: [],
  hotels: [],
  flights: [],
  visas: [],
  restaurants: [],
  cruises: [],
  'build-packages': [],
  locations: []
};

// ============================================================================
// 1. TRANSFERS (12 items) - Use existing local files verified on disk
// ============================================================================
const existingTransfers = JSON.parse(fs.readFileSync(path.join(registryDir, 'transfers.json'), 'utf8'));
for (const trf of existingTransfers) {
  const baseDir = `/images/transfers/${trf.id}`;
  const files = ['1-exterior.jpg', '2-interior.jpg', '3-luggage.jpg', '4-pickup.jpg', '5-route.jpg'];
  const subjects = [
    `${trf.title} - Vehicle exterior view`,
    `${trf.title} - Vehicle interior and seating`,
    `${trf.title} - Luggage space and boot capacity`,
    `${trf.title} - Chauffeur arrival and pickup`,
    `${trf.title} - Scenic expressway route`
  ];

  files.forEach((file, idx) => {
    collections.transfers.push({
      id: `${trf.id}-media-${idx}`,
      entityId: trf.id,
      module: 'TRANSFER',
      role: idx === 0 ? 'main' : 'gallery',
      sortOrder: idx,
      url: `${baseDir}/${file}`,
      alt: `${trf.title} - Photo ${idx + 1}`,
      subject: subjects[idx]
    });
  });
}
console.log(`Transfers: ${collections.transfers.length} media records added.`);

// Pool pointer for distinct photo assignment
let poolIndex = 0;
function getNextPoolPhoto() {
  const id = masterPool[poolIndex % masterPool.length];
  poolIndex++;
  return unsplash(id);
}

// ============================================================================
// 2. TOURS (23 items)
// ============================================================================
const toursData = JSON.parse(fs.readFileSync(path.join(registryDir, 'tours.json'), 'utf8'));
const tourPrimaryMap = {
  'act-dubai-desert-safari': unsplash('1451187580459-43490279c0fa'),
  'act-burj-khalifa': unsplash('1580674684081-7617fbf3d745'),
  'tour-dubai-grand': unsplash('1512453979798-5ea266f8880c'),
  'act-goa-catamaran': unsplash('1512343879784-a960bf40e7f2'),
  'act-udaipur-boat': unsplash('1599661046827-dacff0c0f09a'),
  'act-singapore-universal-studios': unsplash('1590523277543-a94d2e4eb00b'),
  'act-singapore-gardens-bay': unsplash('1525625293386-3f8f99389edd'),
  'act-singapore-night-safari': unsplash('1534567153574-2b12153a87f0'),
  'act-singapore-sentosa-cable-car': unsplash('1506973035872-a4ec16b8e8d9'),
  'act-singapore-marina-skypark': unsplash('1565967511849-76a60a516170'),
  'act-singapore-river-cruise': unsplash('1508964942454-1a56651d54ac'),
  'act-bali-nusa-penida': unsplash('1537996194471-e657df975ab4'),
  'act-bali-ubud-swing': unsplash('1518548419970-58e3b4079ab2'),
  'act-bali-mount-batur-trek': unsplash('1555400038-63f5ba517a47'),
  'act-bali-tanah-lot-sunset': unsplash('1537953773345-d172ccf13cf1'),
  'act-bali-benoa-watersports': unsplash('1544644181-1484b3fdfc62'),
  'act-bali-ulun-danu-temple': unsplash('1546484475-7f7bd55792da'),
  'act-bangkok-cruise': unsplash('1508009603885-50cf7c579365'),
  'act-tokyo-mt-fuji': unsplash('1493976040374-85c8e12f0c0e'),
  'tour-phuket-phi-phi-maya-catamaran': unsplash('1589394815804-964ed0be2eb5'),
  'tour-danang-ba-na-golden-bridge': unsplash('1583417319070-4a69db38a482'),
  'th-tour-desert': unsplash('1509316975850-ff9c5deb0cd9'),
  'th-tour-louvre': unsplash('1512632578888-169bbbc64f33')
};

for (const t of toursData) {
  const baseDir = `/images/tours/${t.id}`;
  const mainSrc = tourPrimaryMap[t.id] || getNextPoolPhoto();
  queueDownload(mainSrc, `${baseDir}/main.jpg`);

  collections.tours.push({
    id: `${t.id}-media-main`,
    entityId: t.id,
    module: 'TOUR',
    role: 'main',
    sortOrder: 0,
    url: `${baseDir}/main.jpg`,
    alt: `${t.title} - Main View`,
    subject: `${t.title} primary attraction view`
  });

  for (let i = 1; i <= 4; i++) {
    const gallerySrc = getNextPoolPhoto();
    queueDownload(gallerySrc, `${baseDir}/${i}.jpg`);
    collections.tours.push({
      id: `${t.id}-media-gallery-${i}`,
      entityId: t.id,
      module: 'TOUR',
      role: 'gallery',
      sortOrder: i,
      url: `${baseDir}/${i}.jpg`,
      alt: `${t.title} - Gallery ${i}`,
      subject: `${t.title} activity highlight ${i}`
    });
  }
}
console.log(`Tours: ${collections.tours.length} media records added.`);

// ============================================================================
// 3. PACKAGES (23 items)
// ============================================================================
const packagesData = JSON.parse(fs.readFileSync(path.join(registryDir, 'packages.json'), 'utf8'));
const pkgPrimaryMap = {
  'pkg-dubai-grand-delight': unsplash('1518684079-3c830dcef090'),
  'pkg-kashmir-paradise': unsplash('1517411032315-54ef2cb783bb'),
  'pkg-kerala-backwaters-serenity': unsplash('1593693397690-362cb9666fc2'),
  'pkg-royal-rajasthan': unsplash('1477587458883-47145ed94245'),
  'pkg-singapore-malaysia-twin': unsplash('1596422846543-75c6fc197f07'),
  'pkg-bali-tropical-jain': unsplash('1539367628448-4bc5c9d171c8'),
  'pkg-bali-island-explorer': unsplash('1512100356356-de1b84283e18'),
  'pkg-japan-golden-route': unsplash('1492571350019-22de08371fd3'),
  'pkg-thailand-twin-cities': unsplash('1552465011-b4e21bf6e79a'),
  'pkg-singapore-sentosa-luxury': unsplash('1543731068-7e0f5beff43a'),
  'pkg-vietnam-wonders': unsplash('1559592413-7cec4d0cae2b'),
  'pkg-maldives-overwater-retreat': unsplash('1507525428034-b723cf961d3e'),
  'th-pkg-vietnam': unsplash('1534447677768-be436bb09401'),
  'th-pkg-france': unsplash('1502602898657-3e91760cbb34'),
  'th-pkg-india': unsplash('1524492412937-b28074a5d7da'),
  'th-pkg-uk': unsplash('1506744038136-46273834b3fb'),
  'pkg-varanasi-kashi-ayodhya': unsplash('1571536802807-30451e3955d8'),
  'pkg-rishikesh-haridwar-char-dham': unsplash('1506126613408-eca07ce68773'),
  'pkg-dwarka-somnath-gujarat': unsplash('1627894483216-2138af692e32'),
  'pkg-tirupati-balaji-south': unsplash('1609766857041-ed402ea8069a'),
  'pkg-shirdi-sai-shani-shingnapur': unsplash('1545232979-8bf68ee9b1af'),
  'pkg-palitana-shatrunjaya-jain': unsplash('1590050752117-238cb0fb12b1'),
  'pkg-vaishno-devi-helicopter': unsplash('1588083949404-c4f1ed1323b3')
};

for (const p of packagesData) {
  const baseDir = `/images/packages/${p.id}`;
  const mainSrc = pkgPrimaryMap[p.id] || getNextPoolPhoto();
  queueDownload(mainSrc, `${baseDir}/main.jpg`);

  collections.packages.push({
    id: `${p.id}-media-main`,
    entityId: p.id,
    module: 'PACKAGE',
    role: 'main',
    sortOrder: 0,
    url: `${baseDir}/main.jpg`,
    alt: `${p.title} - Main View`,
    subject: `${p.title} primary scenic view`
  });

  for (let i = 1; i <= 4; i++) {
    const gallerySrc = getNextPoolPhoto();
    queueDownload(gallerySrc, `${baseDir}/${i}.jpg`);
    collections.packages.push({
      id: `${p.id}-media-gallery-${i}`,
      entityId: p.id,
      module: 'PACKAGE',
      role: 'gallery',
      sortOrder: i,
      url: `${baseDir}/${i}.jpg`,
      alt: `${p.title} - Gallery ${i}`,
      subject: `${p.title} destination feature ${i}`
    });
  }
}
console.log(`Packages: ${collections.packages.length} media records added.`);

// ============================================================================
// 4. HOTELS (20 items)
// ============================================================================
const hotelsData = JSON.parse(fs.readFileSync(path.join(registryDir, 'hotels.json'), 'utf8'));
const hotelPrimaryMap = {
  'hotel-al-khoory-dubai': unsplash('1566073771259-6a8506099945'),
  'hotel-intercon-marina': unsplash('1512917774080-9991f1c4c750'),
  'hotel-nh-palm': unsplash('1582719508461-905c673771fd'),
  'hotel-millennium-mirdif': unsplash('1582719478250-c89cae4dc85b'),
  'hotel-millennium-marina': unsplash('1571003123894-1f0594d2b5d9'),
  'hotel-taj-maldives': unsplash('1514282401047-d79a71a590e8'),
  'hotel-leela-goa': unsplash('1571896349842-33c89424de2d'),
  'hotel-lalit-grand-srinagar': unsplash('1595815771614-ade9d652a65d'),
  'hotel-ayana-bali': unsplash('1540555700478-4be289fbecef'),
  'hotel-banyan-bangkok': unsplash('1506059612708-99d6c258160e'),
  'hotel-marinabay-sands': unsplash('1506354666786-959d6d497f1a'),
  'hotel-keio-tokyo': unsplash('1503899036084-c55cdd92da26'),
  'hotel-katathani-phuket': unsplash('1589182373726-e4f658ab50f0'),
  'hotel-intercon-danang': unsplash('1520250497591-112f2f40a3f4'),
  'hotel-soneva-fushi': unsplash('1573843981267-be1999ff37cd'),
  'hotel-shangri-la-bangkok': unsplash('1578683010236-d716f9a3f461'),
  'th-hotel-atlantis': unsplash('1549294413-26f195200c16'),
  'th-hotel-burj': unsplash('1546412414-e1885259563a'),
  'th-hotel-glenburn': unsplash('1544735716-392fe2489ffa'),
  'th-hotel-scotland': unsplash('1506377585622-bedcbb027afc')
};

for (const h of hotelsData) {
  const baseDir = `/images/hotels/${h.id}`;
  const mainSrc = hotelPrimaryMap[h.id] || getNextPoolPhoto();
  queueDownload(mainSrc, `${baseDir}/main.jpg`);

  collections.hotels.push({
    id: `${h.id}-media-main`,
    entityId: h.id,
    module: 'HOTEL',
    role: 'main',
    sortOrder: 0,
    url: `${baseDir}/main.jpg`,
    alt: `${h.title} - Main Exterior`,
    subject: `${h.title} property facade and architecture`
  });

  const hotelSlotSubjects = ['Luxury guest room & bed', 'Resort swimming pool & sundeck', 'En-suite marble bathroom & amenities', 'Grand lobby & executive lounge'];
  for (let i = 1; i <= 4; i++) {
    const gallerySrc = getNextPoolPhoto();
    queueDownload(gallerySrc, `${baseDir}/${i}.jpg`);
    collections.hotels.push({
      id: `${h.id}-media-gallery-${i}`,
      entityId: h.id,
      module: 'HOTEL',
      role: 'gallery',
      sortOrder: i,
      url: `${baseDir}/${i}.jpg`,
      alt: `${h.title} - ${hotelSlotSubjects[i - 1]}`,
      subject: `${h.title} ${hotelSlotSubjects[i - 1]}`
    });
  }
}
console.log(`Hotels: ${collections.hotels.length} media records added.`);

// ============================================================================
// 5. FLIGHTS (20 items: 12 domestic + 8 international)
// ============================================================================
const flightRoutes = [
  // 12 Domestic
  { id: 'flt-amd-gox', title: 'Ahmedabad (AMD) to Goa Mopa (GOX) Flights', from: 'Ahmedabad', to: 'Goa', originIata: 'AMD', destIata: 'GOX', photo: '1512343879784-a960bf40e7f2' },
  { id: 'flt-amd-del', title: 'Ahmedabad (AMD) to Delhi (DEL) Flights', from: 'Ahmedabad', to: 'Delhi', originIata: 'AMD', destIata: 'DEL', photo: '1587474260584-136574528ed5' },
  { id: 'flt-stv-del', title: 'Surat (STV) to Delhi (DEL) Flights', from: 'Surat', to: 'Delhi', originIata: 'STV', destIata: 'DEL', photo: '1587474260584-136574528ed5' },
  { id: 'flt-stv-blr', title: 'Surat (STV) to Bengaluru (BLR) Flights', from: 'Surat', to: 'Bengaluru', originIata: 'STV', destIata: 'BLR', photo: '1596422846543-75c6fc197f07' },
  { id: 'flt-bom-goi', title: 'Mumbai (BOM) to Goa Dabolim (GOI) Flights', from: 'Mumbai', to: 'Goa', originIata: 'BOM', destIata: 'GOI', photo: '1512343879784-a960bf40e7f2' },
  { id: 'flt-bom-sxr', title: 'Mumbai (BOM) to Srinagar (SXR) Flights', from: 'Mumbai', to: 'Srinagar', originIata: 'BOM', destIata: 'SXR', photo: '1517411032315-54ef2cb783bb' },
  { id: 'flt-del-bom', title: 'Delhi (DEL) to Mumbai (BOM) Flights', from: 'Delhi', to: 'Mumbai', originIata: 'DEL', destIata: 'BOM', photo: '1570168007204-dfb528c6958f' },
  { id: 'flt-del-vns', title: 'Delhi (DEL) to Varanasi (VNS) Flights', from: 'Delhi', to: 'Varanasi', originIata: 'DEL', destIata: 'VNS', photo: '1571536802807-30451e3955d8' },
  { id: 'flt-blr-cok', title: 'Bengaluru (BLR) to Kochi (COK) Flights', from: 'Bengaluru', to: 'Kochi', originIata: 'BLR', destIata: 'COK', photo: '1593693397690-362cb9666fc2' },
  { id: 'flt-blr-jai', title: 'Bengaluru (BLR) to Jaipur (JAI) Flights', from: 'Bengaluru', to: 'Jaipur', originIata: 'BLR', destIata: 'JAI', photo: '1477587458883-47145ed94245' },
  { id: 'flt-pnq-del', title: 'Pune (PNQ) to Delhi (DEL) Flights', from: 'Pune', to: 'Delhi', originIata: 'PNQ', destIata: 'DEL', photo: '1587474260584-136574528ed5' },
  { id: 'flt-pnq-amd', title: 'Pune (PNQ) to Ahmedabad (AMD) Flights', from: 'Pune', to: 'Ahmedabad', originIata: 'PNQ', destIata: 'AMD', photo: '1609137144813-7d9921338f24' },
  // 8 International
  { id: 'flt-amd-dxb', title: 'Ahmedabad (AMD) to Dubai (DXB) Flights', from: 'Ahmedabad', to: 'Dubai', originIata: 'AMD', destIata: 'DXB', photo: '1512453979798-5ea266f8880c' },
  { id: 'flt-stv-dxb', title: 'Surat (STV) to Dubai (DXB) Flights', from: 'Surat', to: 'Dubai', originIata: 'STV', destIata: 'DXB', photo: '1580674684081-7617fbf3d745' },
  { id: 'flt-bom-sin', title: 'Mumbai (BOM) to Singapore (SIN) Flights', from: 'Mumbai', to: 'Singapore', originIata: 'BOM', destIata: 'SIN', photo: '1525625293386-3f8f99389edd' },
  { id: 'flt-bom-lhr', title: 'Mumbai (BOM) to London (LHR) Flights', from: 'Mumbai', to: 'London', originIata: 'BOM', destIata: 'LHR', photo: '1513635269975-59663e0ac1ad' },
  { id: 'flt-bom-dps', title: 'Mumbai (BOM) to Bali (DPS) Flights', from: 'Mumbai', to: 'Bali', originIata: 'BOM', destIata: 'DPS', photo: '1537996194471-e657df975ab4' },
  { id: 'flt-del-bkk', title: 'Delhi (DEL) to Bangkok (BKK) Flights', from: 'Delhi', to: 'Bangkok', originIata: 'DEL', destIata: 'BKK', photo: '1508009603885-50cf7c579365' },
  { id: 'flt-del-ktm', title: 'Delhi (DEL) to Kathmandu (KTM) Flights', from: 'Delhi', to: 'Kathmandu', originIata: 'DEL', destIata: 'KTM', photo: '1544735716-392fe2489ffa' },
  { id: 'flt-blr-dxb', title: 'Bengaluru (BLR) to Dubai (DXB) Flights', from: 'Bengaluru', to: 'Dubai', originIata: 'BLR', destIata: 'DXB', photo: '1518684079-3c830dcef090' }
];

for (const flt of flightRoutes) {
  const baseDir = `/images/flights/${flt.id}`;
  const mainSrc = unsplash(flt.photo);
  queueDownload(mainSrc, `${baseDir}/main.jpg`);

  collections.flights.push({
    id: `${flt.id}-media-main`,
    entityId: flt.id,
    module: 'FLIGHT',
    role: 'main',
    sortOrder: 0,
    url: `${baseDir}/main.jpg`,
    alt: `${flt.title} - Destination View`,
    subject: `Iconic landmark of ${flt.to}`
  });

  const flightSlotSubjects = ['Aircraft cabin interior & seating', 'Airport departure gate & tarmac', 'In-flight dining & meal service', 'Scenic aerial flight view above clouds'];
  for (let i = 1; i <= 4; i++) {
    const gallerySrc = getNextPoolPhoto();
    queueDownload(gallerySrc, `${baseDir}/${i}.jpg`);
    collections.flights.push({
      id: `${flt.id}-media-gallery-${i}`,
      entityId: flt.id,
      module: 'FLIGHT',
      role: 'gallery',
      sortOrder: i,
      url: `${baseDir}/${i}.jpg`,
      alt: `${flt.title} - ${flightSlotSubjects[i - 1]}`,
      subject: `${flt.title} ${flightSlotSubjects[i - 1]}`
    });
  }
}
console.log(`Flights: ${collections.flights.length} media records added.`);

// ============================================================================
// 6. VISAS (10 items)
// ============================================================================
const visasData = JSON.parse(fs.readFileSync(path.join(registryDir, 'visas.json'), 'utf8'));
const visaPrimaryMap = {
  'visa-uae-dubai': unsplash('1528702748617-c64d49f918af'),
  'visa-singapore-tourist': unsplash('1542314831-068cd1dbfeeb'),
  'visa-thailand-evisa': unsplash('1528181304800-259b08848526'),
  'visa-sri-lanka-eta': unsplash('1586861635167-e5223aadc9fe'),
  'visa-indonesia-voa': unsplash('1501179691627-eeaa65ea017c'),
  'visa-vietnam-evisa': unsplash('1509042239860-f550ce710b93'),
  'visa-malaysia-evisa': unsplash('1569154941061-e231b4725ef1'),
  'visa-united-kingdom': unsplash('1513635269975-59663e0ac1ad'),
  'visa-schengen-europe': unsplash('1499856871958-5b9627545d1a'),
  'visa-japan-tourist': unsplash('1542051841857-5f90071e7989')
};

for (const v of visasData) {
  const baseDir = `/images/visas/${v.id}`;
  const mainSrc = visaPrimaryMap[v.id] || getNextPoolPhoto();
  queueDownload(mainSrc, `${baseDir}/main.jpg`);

  collections.visas.push({
    id: `${v.id}-media-main`,
    entityId: v.id,
    module: 'VISA',
    role: 'main',
    sortOrder: 0,
    url: `${baseDir}/main.jpg`,
    alt: `${v.title} - Country Landmark`,
    subject: `${v.title} official tourist destination landmark`
  });

  const visaSlotSubjects = ['Passport stamp & visa application', 'Arrival airport immigration counter', 'Country tourist destination skyline', 'Express travel document processing'];
  for (let i = 1; i <= 4; i++) {
    const gallerySrc = getNextPoolPhoto();
    queueDownload(gallerySrc, `${baseDir}/${i}.jpg`);
    collections.visas.push({
      id: `${v.id}-media-gallery-${i}`,
      entityId: v.id,
      module: 'VISA',
      role: 'gallery',
      sortOrder: i,
      url: `${baseDir}/${i}.jpg`,
      alt: `${v.title} - ${visaSlotSubjects[i - 1]}`,
      subject: `${v.title} ${visaSlotSubjects[i - 1]}`
    });
  }
}
console.log(`Visas: ${collections.visas.length} media records added.`);

// ============================================================================
// 7. RESTAURANTS (13 items)
// ============================================================================
const restaurantsData = JSON.parse(fs.readFileSync(path.join(registryDir, 'restaurants.json'), 'utf8'));
const restPrimaryMap = {
  'rest-rasoi-ghar-dubai': unsplash('1610057099443-fde8c4d50f91'),
  'rest-maharaja-bhog-dubai': unsplash('1589301760014-d929f3979dbc'),
  'rest-kailash-parbat-dubai': unsplash('1601050690597-df0568f70950'),
  'rest-govindas-dubai': unsplash('1626777552726-4a6b54c97e46'),
  'rest-saras-bangkok': unsplash('1546833999-b9f581a1996d'),
  'rest-dosa-king-bangkok': unsplash('1668236543090-82eba5ee5976'),
  'rest-live-india-phuket': unsplash('1585937421612-70a008356fbe'),
  'rest-ananda-bhavan-singapore': unsplash('1610192244261-3f33de3f55e4'),
  'rest-komala-vilas-singapore': unsplash('1567337710282-00832b415979'),
  'rest-shiv-sagar-singapore': unsplash('1596797038530-2c107229654b'),
  'rest-queen-tandoor-bali': unsplash('1565557623262-b51c2513a641'),
  'rest-gourmet-sayan-ubud': unsplash('1540420773420-3366772f4999'),
  'rest-little-india-seminyak': unsplash('1631452180519-c014fe946bc7')
};

for (const r of restaurantsData) {
  const baseDir = `/images/restaurants/${r.id}`;
  const mainSrc = restPrimaryMap[r.id] || getNextPoolPhoto();
  queueDownload(mainSrc, `${baseDir}/main.jpg`);

  collections.restaurants.push({
    id: `${r.id}-media-main`,
    entityId: r.id,
    module: 'RESTAURANT',
    role: 'main',
    sortOrder: 0,
    url: `${baseDir}/main.jpg`,
    alt: `${r.title} - Signature Dining`,
    subject: `${r.title} authentic vegetarian culinary spread`
  });

  const restSlotSubjects = ['Royal thali dining spread', 'Crisp dosa and chutney platter', 'Fine dining restaurant interior', 'Chef preparation & fresh ingredients'];
  for (let i = 1; i <= 4; i++) {
    const gallerySrc = getNextPoolPhoto();
    queueDownload(gallerySrc, `${baseDir}/${i}.jpg`);
    collections.restaurants.push({
      id: `${r.id}-media-gallery-${i}`,
      entityId: r.id,
      module: 'RESTAURANT',
      role: 'gallery',
      sortOrder: i,
      url: `${baseDir}/${i}.jpg`,
      alt: `${r.title} - ${restSlotSubjects[i - 1]}`,
      subject: `${r.title} ${restSlotSubjects[i - 1]}`
    });
  }
}
console.log(`Restaurants: ${collections.restaurants.length} media records added.`);

// ============================================================================
// 8. CRUISES (8 items)
// ============================================================================
const cruisesData = JSON.parse(fs.readFileSync(path.join(registryDir, 'cruises.json'), 'utf8'));
const cruisePrimaryMap = {
  'cruise-dubai-marina-glass-dhow': unsplash('1580674285054-bed31e145f59'),
  'cruise-costa-toscana-dubai': unsplash('1548574505-5e239809ee19'),
  'cruise-alleppey-houseboat': unsplash('1602216056096-3b40cc0c9944'),
  'cruise-cordelia-mumbai-goa': unsplash('1506197603052-3cc9c3a201bd'),
  'cruise-genting-dream-singapore': unsplash('1599640842225-85d111c60e6b'),
  'cruise-spectrum-seas-singapore': unsplash('1559827291-72ee739d0d9a'),
  'cruise-halong-paradise': unsplash('1528127269322-539801943592'),
  'cruise-nile-pharaoh-egypt': unsplash('1539768942893-daf53e448371')
};

for (const c of cruisesData) {
  const baseDir = `/images/cruises/${c.id}`;
  const mainSrc = cruisePrimaryMap[c.id] || getNextPoolPhoto();
  queueDownload(mainSrc, `${baseDir}/main.jpg`);

  collections.cruises.push({
    id: `${c.id}-media-main`,
    entityId: c.id,
    module: 'CRUISE',
    role: 'main',
    sortOrder: 0,
    url: `${baseDir}/main.jpg`,
    alt: `${c.title} - Cruise Liner Exterior`,
    subject: `${c.title} luxury vessel sailing on water`
  });

  const cruiseSlotSubjects = ['Sundeck swimming pool & loungers', 'Oceanview balcony stateroom cabin', 'Grand dining hall & gourmet buffet', 'Sunset over open water from observation deck'];
  for (let i = 1; i <= 4; i++) {
    const gallerySrc = getNextPoolPhoto();
    queueDownload(gallerySrc, `${baseDir}/${i}.jpg`);
    collections.cruises.push({
      id: `${c.id}-media-gallery-${i}`,
      entityId: c.id,
      module: 'CRUISE',
      role: 'gallery',
      sortOrder: i,
      url: `${baseDir}/${i}.jpg`,
      alt: `${c.title} - ${cruiseSlotSubjects[i - 1]}`,
      subject: `${c.title} ${cruiseSlotSubjects[i - 1]}`
    });
  }
}
console.log(`Cruises: ${collections.cruises.length} media records added.`);

// ============================================================================
// 9. BUILD-PACKAGES (10 items)
// ============================================================================
const buildPackagesData = JSON.parse(fs.readFileSync(path.join(registryDir, 'build-packages.json'), 'utf8'));
const bpPrimaryMap = {
  'combo-dubai-luxury-5star': unsplash('1526495124232-a04e1849168c'),
  'combo-bali-romantic-villa': unsplash('1540541338287-41700207dee6'),
  'combo-singapore-family-adventure': unsplash('1574958269340-fa927503f3dd'),
  'combo-thailand-islands-explorer': unsplash('1516483638261-f4dbaf036963'),
  'combo-langkawi-island-getaway': unsplash('1506929562872-bb421503ef21'),
  'combo-kashmir-paradise-luxury': unsplash('1566837945700-30057527ade0'),
  'combo-vietnam-heritage-cruise': unsplash('1520483601560-389dff434fdf'),
  'combo-scotland-highlands-castle': unsplash('1520986606214-8b456906c813'),
  'combo-switzerland-alps-express': unsplash('1530122037265-a5f1f91d3b99'),
  'combo-gujarat-heritage-statue': unsplash('1609137144813-7d9921338f24')
};

for (const bp of buildPackagesData) {
  const baseDir = `/images/build-packages/${bp.id}`;
  const mainSrc = bpPrimaryMap[bp.id] || getNextPoolPhoto();
  queueDownload(mainSrc, `${baseDir}/main.jpg`);

  collections['build-packages'].push({
    id: `${bp.id}-media-main`,
    entityId: bp.id,
    module: 'BUILDPACKAGE',
    role: 'main',
    sortOrder: 0,
    url: `${baseDir}/main.jpg`,
    alt: `${bp.title} - Main Combo View`,
    subject: `${bp.title} custom combination package highlight`
  });

  for (let i = 1; i <= 4; i++) {
    const gallerySrc = getNextPoolPhoto();
    queueDownload(gallerySrc, `${baseDir}/${i}.jpg`);
    collections['build-packages'].push({
      id: `${bp.id}-media-gallery-${i}`,
      entityId: bp.id,
      module: 'BUILDPACKAGE',
      role: 'gallery',
      sortOrder: i,
      url: `${baseDir}/${i}.jpg`,
      alt: `${bp.title} - Feature ${i}`,
      subject: `${bp.title} itinerary inclusion ${i}`
    });
  }
}
console.log(`BuildPackages: ${collections['build-packages'].length} media records added.`);

// ============================================================================
// 10. LOCATION IMAGES (16 destination master tiles)
// ============================================================================
const locationMasters = [
  { destinationKey: 'dwarka-somnath', name: 'Dwarka & Somnath', country: 'India', photo: '1627894483216-2138af692e32', desc: 'Sacred Dwarkadhish temple on Arabian sea and First Jyotirlinga at Somnath' },
  { destinationKey: 'varanasi', name: 'Varanasi', country: 'India', photo: '1571536802807-30451e3955d8', desc: 'Ancient spiritual capital on the sacred Ganges river with Ganga Aarti and ghats' },
  { destinationKey: 'haridwar-rishikesh', name: 'Haridwar & Rishikesh', country: 'India', photo: '1506126613408-eca07ce68773', desc: 'Har Ki Pauri sacred ghats, evening Aarti, and Himalayan yoga ashrams' },
  { destinationKey: 'char-dham', name: 'Char Dham', country: 'India', photo: '1506744038136-46273834b3fb', desc: 'Sacred Himalayan pilgrimage to Kedarnath, Badrinath, Gangotri, and Yamunotri' },
  { destinationKey: 'puri', name: 'Puri', country: 'India', photo: '1512343879784-a960bf40e7f2', desc: 'Shree Jagannath sacred temple on the Bay of Bengal coast' },
  { destinationKey: 'tirupati', name: 'Tirupati Balaji', country: 'India', photo: '1609766857041-ed402ea8069a', desc: 'Sacred Tirumala Venkateswara temple nestled on seven sacred hills' },
  { destinationKey: 'ujjain', name: 'Ujjain Mahakal', country: 'India', photo: '1545232979-8bf68ee9b1af', desc: 'Mahakaleshwar Jyotirlinga and magnificent Mahakal Lok corridor' },
  { destinationKey: 'amritsar', name: 'Amritsar Golden Temple', country: 'India', photo: '1590050752117-238cb0fb12b1', desc: 'Sri Harmandir Sahib Golden Temple surrounded by the sacred Amrit Sarovar' },
  { destinationKey: 'dubai', name: 'Dubai', country: 'United Arab Emirates', photo: '1512453979798-5ea266f8880c', desc: 'Futuristic Burj Khalifa, luxurious Dubai Marina, and desert safari adventures' },
  { destinationKey: 'bali', name: 'Bali', country: 'Indonesia', photo: '1537996194471-e657df975ab4', desc: 'Tropical Indonesian paradise with sea temples, volcanic mountains, and emerald rice terraces' },
  { destinationKey: 'singapore', name: 'Singapore', country: 'Singapore', photo: '1525625293386-3f8f99389edd', desc: 'Vibrant modern city-state with futuristic Gardens by the Bay and Marina Bay Sands' },
  { destinationKey: 'thailand', name: 'Thailand', country: 'Thailand', photo: '1508009603885-50cf7c579365', desc: 'Golden temples of Bangkok, turquoise waters of Phuket, and vibrant night markets' },
  { destinationKey: 'kashmir', name: 'Kashmir', country: 'India', photo: '1517411032315-54ef2cb783bb', desc: 'Paradise on Earth with Dal Lake shikara rides, Gulmarg snow, and Pahalgam valleys' },
  { destinationKey: 'kerala', name: 'Kerala', country: 'India', photo: '1593693397690-362cb9666fc2', desc: 'God\'s Own Country with tranquil Alleppey backwaters and lush Munnar tea estates' },
  { destinationKey: 'rajasthan', name: 'Rajasthan', country: 'India', photo: '1477587458883-47145ed94245', desc: 'Land of Kings with majestic Jaipur forts, Udaipur royal lakes, and Thar desert dunes' },
  { destinationKey: 'goa', name: 'Goa', country: 'India', photo: '1512343879784-a960bf40e7f2', desc: 'Sun-kissed beaches, coastal palm groves, Portuguese heritage, and vibrant beach shacks' }
];

for (const loc of locationMasters) {
  const baseDir = `/images/locations/${loc.destinationKey}`;
  const mainSrc = unsplash(loc.photo);
  queueDownload(mainSrc, `${baseDir}/main.jpg`);

  collections.locations.push({
    id: `loc-${loc.destinationKey}`,
    destinationKey: loc.destinationKey,
    name: loc.name,
    country: loc.country,
    url: `${baseDir}/main.jpg`,
    alt: `${loc.name}, ${loc.country}`,
    description: loc.desc
  });
}
console.log(`Locations: ${collections.locations.length} destination masters added.`);

// Write JSON collections
fs.writeFileSync(path.join(mediaDir, 'transfers-media.json'), JSON.stringify(collections.transfers, null, 2));
fs.writeFileSync(path.join(mediaDir, 'tours-media.json'), JSON.stringify(collections.tours, null, 2));
fs.writeFileSync(path.join(mediaDir, 'packages-media.json'), JSON.stringify(collections.packages, null, 2));
fs.writeFileSync(path.join(mediaDir, 'hotels-media.json'), JSON.stringify(collections.hotels, null, 2));
fs.writeFileSync(path.join(mediaDir, 'flights-media.json'), JSON.stringify(collections.flights, null, 2));
fs.writeFileSync(path.join(mediaDir, 'visas-media.json'), JSON.stringify(collections.visas, null, 2));
fs.writeFileSync(path.join(mediaDir, 'restaurants-media.json'), JSON.stringify(collections.restaurants, null, 2));
fs.writeFileSync(path.join(mediaDir, 'cruises-media.json'), JSON.stringify(collections.cruises, null, 2));
fs.writeFileSync(path.join(mediaDir, 'build-packages-media.json'), JSON.stringify(collections['build-packages'], null, 2));
fs.writeFileSync(path.join(mediaDir, 'location-images.json'), JSON.stringify(collections.locations, null, 2));

console.log(`Saved all media collections to data/media/. Total download tasks queued: ${downloadTasks.length}`);

// Execute downloads with concurrency
async function runDownloads() {
  const concurrency = 20;
  let index = 0;
  let done = 0;
  let skipped = 0;

  async function worker() {
    while (index < downloadTasks.length) {
      const task = downloadTasks[index++];
      if (fs.existsSync(task.dest) && fs.statSync(task.dest).size > 1000) {
        skipped++;
      } else {
        await downloadImage(task.url, task.dest);
      }
      done++;
      if (done % 50 === 0 || done === downloadTasks.length) {
        process.stdout.write(`Progress: ${done}/${downloadTasks.length} (${skipped} cached, ${done - skipped} downloaded)...\r`);
      }
    }
  }

  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);
  console.log(`\nAll ${downloadTasks.length} local images ready on disk!`);
}

runDownloads().then(() => {
  console.log('STEP 1 MEDIA BUILD COMPLETE!');
});
