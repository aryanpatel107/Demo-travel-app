/**
 * Catalog Verifier & Image Registry Builder
 */
import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'data', 'images');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function u(id) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;
}

// Complete 10-module catalog definition
export const catalog = {
  visas: [
    {
      itemId: 'visa-uae-dubai',
      title: 'Dubai / UAE Express Tourist eVisa',
      subject: 'Burj Khalifa and Downtown Dubai skyline illuminated at twilight with dancing fountain pool',
      image: u('1512453979798-5ea266f8880c'),
      gallery: [
        u('1518684079-3c830dcef090'),
        u('1580674684081-7617fbf3d745'),
        u('1546412414-e1885259563a')
      ],
      alt: 'Burj Khalifa and Dubai downtown skyline at dusk'
    },
    {
      itemId: 'visa-singapore-tourist',
      title: 'Singapore Tourist eVisa (Level 1 Authorized Submission)',
      subject: 'Marina Bay Sands iconic three towers and waterfront promenade with city lights at night',
      image: u('1525625293386-3f8f99389edd'),
      gallery: [
        u('1508964942454-1a56651d54ac'),
        u('1565967511849-76a60a516170'),
        u('1506973035872-a4ec16b8e8d9')
      ],
      alt: 'Marina Bay Sands Singapore skyline and waterfront'
    },
    {
      itemId: 'visa-thailand-evisa',
      title: 'Thailand Tourist eVisa & Fast-Track Assistance',
      subject: 'Wat Arun Buddhist temple of dawn towering over Chao Phraya river in Bangkok',
      image: u('1528181304800-259b08848526'),
      gallery: [
        u('1508009603885-50cf7c579365'),
        u('1552465011-b4e21bf6e79a'),
        u('1506059612708-99d6c258160e')
      ],
      alt: 'Wat Arun Buddhist temple in Bangkok Thailand'
    },
    {
      itemId: 'visa-sri-lanka-eta',
      title: 'Sri Lanka Electronic Travel Authorization (ETA)',
      subject: 'Ancient Sigiriya rock fortress rising dramatically from emerald tropical forests in Sri Lanka',
      image: u('1578662996442-48f60103fc96'),
      gallery: [
        u('1546708973-b339540b5162'),
        u('1588598198321-9735fd52455b'),
        u('1586861635167-e5223aadc9fe')
      ],
      alt: 'Sigiriya Rock Fortress monument in Sri Lanka'
    },
    {
      itemId: 'visa-indonesia-voa',
      title: 'Indonesia / Bali Electronic Visa on Arrival (e-VoA)',
      subject: 'Balinese Candi Bentar split temple gate with red flowers overlooking Mount Agung volcano',
      image: u('1501179691627-eeaa65ea017c'),
      gallery: [
        u('1537996194471-e657df975ab4'),
        u('1518548419970-58e3b4079ab2'),
        u('1537953773345-d172ccf13cf1')
      ],
      alt: 'Balinese Candi Bentar temple gate with Mount Agung'
    },
    {
      itemId: 'visa-vietnam-evisa',
      title: 'Vietnam 30-Day / 90-Day Electronic Tourist Visa',
      subject: 'Emerald waters and soaring limestone islands of Ha Long Bay Vietnam with traditional junk boat',
      image: u('1528127269322-539801943592'),
      gallery: [
        u('1509042239860-f550ce710b93'),
        u('1559592413-7cec4d0cae2b'),
        u('1528127269322-539801943591')
      ],
      alt: 'Ha Long Bay emerald waters and limestone karsts'
    },
    {
      itemId: 'visa-malaysia-evisa',
      title: 'Malaysia eNTRI / Tourist eVisa & MDAC Registration',
      subject: 'Twin Petronas Towers illuminated against twilight sky in Kuala Lumpur Malaysia',
      image: u('1596422846543-75c6fc197f07'),
      gallery: [
        u('1569154941061-e231b4725ef1'),
        u('1540541338287-41700207dee6'),
        u('1477587458883-47145ed94245')
      ],
      alt: 'Petronas Twin Towers in Kuala Lumpur'
    },
    {
      itemId: 'visa-united-kingdom',
      title: 'UK Standard Visitor Visa (6 Months / 2 Years)',
      subject: 'Big Ben Elizabeth Tower and Houses of Parliament over Westminster Bridge London',
      image: u('1513635269975-59663e0ac1ad'),
      gallery: [
        u('1506377585622-bedcbb027afc'),
        u('1486299267070-83823f5448dd'),
        u('1533929736458-ca588d08c8be')
      ],
      alt: 'Big Ben and Westminster Palace in London'
    },
    {
      itemId: 'visa-schengen-europe',
      title: 'Schengen European Tourist Visa (29 Countries Access)',
      subject: 'Eiffel Tower and Seine River illuminated at dusk in Paris France',
      image: u('1499856871958-5b9627545d1a'),
      gallery: [
        u('1534447677768-be436bb09401'),
        u('1516483638261-f4dbaf036963'),
        u('1502602898657-3e91760cbb34')
      ],
      alt: 'Eiffel Tower and Paris city at sunset'
    },
    {
      itemId: 'visa-japan-tourist',
      title: 'Japan Short-Term Tourist eVisa & Stamped Visa',
      subject: 'Mount Fuji volcanic peak framed by red Chureito pagoda and spring cherry blossoms',
      image: u('1493976040374-85c8e12f0c0e'),
      gallery: [
        u('1542051841857-5f90071e7989'),
        u('1528360983277-13d401cdc186'),
        u('1503899036084-c55cdd92da26')
      ],
      alt: 'Mount Fuji and Chureito pagoda with cherry blossoms'
    }
  ],

  cruises: [
    {
      itemId: 'cruise-dubai-marina-glass-dhow',
      title: 'Dubai Marina Luxury Glass Dhow Cruise & Jain Buffet',
      subject: 'Luxury illuminated glass-enclosed dining cruise boat sailing through Dubai Marina skyscrapers at night',
      image: u('1578895101408-1a36b834405b'),
      gallery: [
        u('1512453979798-5ea266f8880c'),
        u('1544620347-c4fd4a3d5957'),
        u('1569263979104-865ab7cd8d17')
      ],
      alt: 'Illuminated luxury glass dhow cruise sailing along Dubai Marina'
    },
    {
      itemId: 'cruise-costa-toscana-dubai',
      title: 'Costa Toscana: Dubai, Abu Dhabi & Muscat Arabian Gulf',
      subject: 'Modern giant Costa Toscana luxury ocean cruise liner sailing across open waters with passenger sundecks',
      image: u('1548574505-5e239809ee19'),
      gallery: [
        u('1599640842225-85d111c60e6b'),
        u('1505705694340-019e1e335916'),
        u('1544551763-46a013bb70d5')
      ],
      alt: 'Costa Toscana cruise ship sailing at sea'
    },
    {
      itemId: 'cruise-alleppey-houseboat',
      title: 'Alleppey Houseboat Day Cruise & Backwaters Experience',
      subject: 'Authentic traditional wooden Kettuvallam houseboat cruising along palm-fringed Kerala backwaters in Alleppey',
      image: u('1602216056096-3b40cc0c9944'),
      gallery: [
        u('1593693397690-362cb9666fc2'),
        u('1589182373726-e4f658ab50f0'),
        u('1588598198321-9735fd52455b')
      ],
      alt: 'Traditional Kerala Kettuvallam houseboat in Alleppey backwaters'
    },
    {
      itemId: 'cruise-cordelia-mumbai-goa',
      title: 'Cordelia Cruises: Mumbai - Goa Weekend Sailing',
      subject: 'Cordelia Cruises Empress premium ocean liner moored in harbor with passenger promenade and outdoor swimming pool',
      image: u('1516483638261-f4dbaf036963'),
      gallery: [
        u('1506929562872-bb421503ef21'),
        u('1512343879784-a960bf40e7f2'),
        u('1534447677768-be436bb09401')
      ],
      alt: 'Cordelia luxury cruise ship sailing between Mumbai and Goa'
    },
    {
      itemId: 'cruise-genting-dream-singapore',
      title: 'Genting Dream: Singapore - Penang - Phuket Sailing',
      subject: 'Genting Dream mega resort cruise ship cruising in tropical turquoise waters with waterslides on top deck',
      image: u('1505705694340-019e1e335916'),
      gallery: [
        u('1548574505-5e239809ee19'),
        u('1520250497591-112f2f40a3f4'),
        u('1507525428034-b723cf961d3e')
      ],
      alt: 'Genting Dream resort cruise ship at sea'
    },
    {
      itemId: 'cruise-spectrum-seas-singapore',
      title: 'Spectrum of the Seas: Singapore & Malaysia Luxury Sailing',
      subject: 'Royal Caribbean Spectrum of the Seas cruise ship with North Star glass observation capsule',
      image: u('1599640842225-85d111c60e6b'),
      gallery: [
        u('1548574505-5e239809ee19'),
        u('1508964942454-1a56651d54ac'),
        u('1525625293386-3f8f99389edd')
      ],
      alt: 'Spectrum of the Seas Royal Caribbean cruise ship'
    },
    {
      itemId: 'cruise-halong-paradise',
      title: 'Paradise Grand Luxury Cruise Ha Long Bay',
      subject: 'Classic Vietnamese boutique wooden cruise junk boat anchored between towering limestone karsts in Halong Bay',
      image: u('1528127269322-539801943592'),
      gallery: [
        u('1509042239860-f550ce710b93'),
        u('1559592413-7cec4d0cae2b'),
        u('1544551763-46a013bb70d5')
      ],
      alt: 'Ha Long Bay luxury wooden cruise ship'
    },
    {
      itemId: 'cruise-nile-pharaoh-egypt',
      title: 'Mövenpick Royal Lily: Nile River 4-Night Luxury Cruise',
      subject: 'Five-star Nile river cruise vessel sailing along calm waters past date palm groves and ancient Egyptian temples in Luxor',
      image: u('1568605117036-5fe5e7bab0b7'),
      gallery: [
        u('1509316975850-ff9c5deb0cd9'),
        u('1544620347-c4fd4a3d5957'),
        u('1512453979798-5ea266f8880c')
      ],
      alt: 'Nile River luxury cruise ship in Egypt'
    }
  ]
};

console.log('Catalog definition loaded.');

