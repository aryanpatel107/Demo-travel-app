import fs from 'fs';
import path from 'path';
import https from 'https';

const rootDir = path.resolve('travel-app');
const registryDir = path.join(rootDir, 'data', 'image-registry');
const legacyImagesDir = path.join(rootDir, 'data', 'images');

if (!fs.existsSync(registryDir)) fs.mkdirSync(registryDir, { recursive: true });
if (!fs.existsSync(legacyImagesDir)) fs.mkdirSync(legacyImagesDir, { recursive: true });

function u(photoId) {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1200&q=80`;
}

// 1. VISAS (10 items)
const visas = [
  {
    id: "visa-uae-dubai",
    title: "Dubai / UAE Express Tourist eVisa",
    subject: "Burj Khalifa and Downtown Dubai skyline illuminated at twilight with dancing fountain pool",
    image: u("1512453979798-5ea266f8880c"),
    gallery: [
      u("1512453979798-5ea266f8880c"),
      u("1518684079-3c830dcef090"),
      u("1580674684081-7617fbf3d745"),
      u("1546412414-e1885259563a")
    ],
    alt: "Burj Khalifa and Dubai downtown skyline at dusk",
    source: "Unsplash photo-1512453979798-5ea266f8880c"
  },
  {
    id: "visa-singapore-tourist",
    title: "Singapore Tourist eVisa (Level 1 Authorized Submission)",
    subject: "Marina Bay Sands iconic three towers and waterfront promenade with city lights at night",
    image: u("1525625293386-3f8f99389edd"),
    gallery: [
      u("1525625293386-3f8f99389edd"),
      u("1508964942454-1a56651d54ac"),
      u("1565967511849-76a60a516170"),
      u("1506973035872-a4ec16b8e8d9")
    ],
    alt: "Marina Bay Sands Singapore skyline and waterfront",
    source: "Unsplash photo-1525625293386-3f8f99389edd"
  },
  {
    id: "visa-thailand-evisa",
    title: "Thailand Tourist eVisa & Fast-Track Assistance",
    subject: "Wat Arun Buddhist temple of dawn towering over Chao Phraya river in Bangkok",
    image: u("1528181304800-259b08848526"),
    gallery: [
      u("1528181304800-259b08848526"),
      u("1508009603885-50cf7c579365"),
      u("1552465011-b4e21bf6e79a"),
      u("1506059612708-99d6c258160e")
    ],
    alt: "Wat Arun Buddhist temple in Bangkok Thailand",
    source: "Unsplash photo-1528181304800-259b08848526"
  },
  {
    id: "visa-sri-lanka-eta",
    title: "Sri Lanka Electronic Travel Authorization (ETA)",
    subject: "Ancient Sigiriya rock fortress rising dramatically from emerald tropical forests in Sri Lanka",
    image: u("1586861635167-e5223aadc9fe"),
    gallery: [
      u("1586861635167-e5223aadc9fe"),
      u("1580794749460-76f97b7180d8"),
      u("1546708973-b339540b5162"),
      u("1588598198321-9735fd52455b")
    ],
    alt: "Sigiriya Rock Fortress monument in Sri Lanka",
    source: "Unsplash photo-1586861635167-e5223aadc9fe"
  },
  {
    id: "visa-indonesia-voa",
    title: "Indonesia / Bali Electronic Visa on Arrival (e-VoA)",
    subject: "Balinese Candi Bentar split temple gate with red flowers overlooking Mount Agung volcano",
    image: u("1501179691627-eeaa65ea017c"),
    gallery: [
      u("1501179691627-eeaa65ea017c"),
      u("1537996194471-e657df975ab4"),
      u("1518548419970-58e3b4079ab2"),
      u("1537953773345-d172ccf13cf1")
    ],
    alt: "Balinese Candi Bentar temple gate with Mount Agung",
    source: "Unsplash photo-1501179691627-eeaa65ea017c"
  },
  {
    id: "visa-vietnam-evisa",
    title: "Vietnam 30-Day / 90-Day Electronic Tourist Visa",
    subject: "Emerald waters and soaring limestone islands of Ha Long Bay Vietnam with traditional junk boat",
    image: u("1528127269322-539801943592"),
    gallery: [
      u("1528127269322-539801943592"),
      u("1509042239860-f550ce710b93"),
      u("1559592413-7cec4d0cae2b"),
      u("1520483601560-389dff434fdf")
    ],
    alt: "Ha Long Bay emerald waters and limestone karsts",
    source: "Unsplash photo-1528127269322-539801943592"
  },
  {
    id: "visa-malaysia-evisa",
    title: "Malaysia eNTRI / Tourist eVisa & MDAC Registration",
    subject: "Twin Petronas Towers illuminated against twilight sky in Kuala Lumpur Malaysia",
    image: u("1596422846543-75c6fc197f07"),
    gallery: [
      u("1596422846543-75c6fc197f07"),
      u("1569154941061-e231b4725ef1"),
      u("1540541338287-41700207dee6"),
      u("1477587458883-47145ed94245")
    ],
    alt: "Petronas Twin Towers in Kuala Lumpur",
    source: "Unsplash photo-1596422846543-75c6fc197f07"
  },
  {
    id: "visa-united-kingdom",
    title: "UK Standard Visitor Visa (6 Months / 2 Years)",
    subject: "Big Ben Elizabeth Tower and Houses of Parliament over Westminster Bridge London",
    image: u("1513635269975-59663e0ac1ad"),
    gallery: [
      u("1513635269975-59663e0ac1ad"),
      u("1506377585622-bedcbb027afc"),
      u("1486299267070-83823f5448dd"),
      u("1533929736458-ca588d08c8be")
    ],
    alt: "Big Ben and Westminster Palace in London",
    source: "Unsplash photo-1513635269975-59663e0ac1ad"
  },
  {
    id: "visa-schengen-europe",
    title: "Schengen European Tourist Visa (29 Countries Access)",
    subject: "Eiffel Tower and Seine River illuminated at dusk in Paris France",
    image: u("1499856871958-5b9627545d1a"),
    gallery: [
      u("1499856871958-5b9627545d1a"),
      u("1534447677768-be436bb09401"),
      u("1516483638261-f4dbaf036963"),
      u("1502602898657-3e91760cbb34")
    ],
    alt: "Eiffel Tower and Paris city at sunset",
    source: "Unsplash photo-1499856871958-5b9627545d1a"
  },
  {
    id: "visa-japan-tourist",
    title: "Japan Short-Term Tourist eVisa & Stamped Visa",
    subject: "Mount Fuji volcanic peak framed by red Chureito pagoda and spring cherry blossoms",
    image: u("1493976040374-85c8e12f0c0e"),
    gallery: [
      u("1493976040374-85c8e12f0c0e"),
      u("1542051841857-5f90071e7989"),
      u("1528360983277-13d401cdc186"),
      u("1503899036084-c55cdd92da26")
    ],
    alt: "Mount Fuji and Chureito pagoda with cherry blossoms",
    source: "Unsplash photo-1493976040374-85c8e12f0c0e"
  }
];

// 2. CRUISES (8 items)
const cruises = [
  {
    id: "cruise-dubai-marina-glass-dhow",
    title: "Dubai Marina Luxury Glass Dhow Cruise & Jain Buffet",
    subject: "Luxury illuminated glass-enclosed dining cruise boat sailing through Dubai Marina skyscrapers at night",
    image: u("1578895101408-1a36b834405b"),
    gallery: [
      u("1578895101408-1a36b834405b"),
      u("1580674285054-bed31e145f59"),
      u("1544620347-c4fd4a3d5957"),
      u("1569263979104-865ab7cd8d17")
    ],
    alt: "Illuminated luxury glass dhow cruise sailing along Dubai Marina",
    source: "Unsplash photo-1578895101408-1a36b834405b"
  },
  {
    id: "cruise-costa-toscana-dubai",
    title: "Costa Toscana: Dubai, Abu Dhabi & Muscat Arabian Gulf",
    subject: "Modern giant Costa Toscana luxury ocean cruise liner sailing across open waters with passenger sundecks",
    image: u("1548574505-5e239809ee19"),
    gallery: [
      u("1548574505-5e239809ee19"),
      u("1505705694340-019e1e335916"),
      u("1544551763-46a013bb70d5"),
      u("1559827291-72ee739d0d9a")
    ],
    alt: "Costa Toscana cruise ship sailing at sea",
    source: "Unsplash photo-1548574505-5e239809ee19"
  },
  {
    id: "cruise-alleppey-houseboat",
    title: "Alleppey Houseboat Day Cruise & Backwaters Experience",
    subject: "Authentic traditional wooden Kettuvallam houseboat cruising along palm-fringed Kerala backwaters in Alleppey",
    image: u("1602216056096-3b40cc0c9944"),
    gallery: [
      u("1602216056096-3b40cc0c9944"),
      u("1593693397690-362cb9666fc2"),
      u("1517411032315-54ef2cb783bb"),
      u("1469854523086-cc02fe5d8800")
    ],
    alt: "Traditional Kerala Kettuvallam houseboat in Alleppey backwaters",
    source: "Unsplash photo-1602216056096-3b40cc0c9944"
  },
  {
    id: "cruise-cordelia-mumbai-goa",
    title: "Cordelia Cruises: Mumbai - Goa Weekend Sailing",
    subject: "Cordelia Cruises Empress premium ocean liner moored in harbor with passenger promenade and outdoor swimming pool",
    image: u("1506197603052-3cc9c3a201bd"),
    gallery: [
      u("1506197603052-3cc9c3a201bd"),
      u("1516483638261-f4dbaf036963"),
      u("1506929562872-bb421503ef21"),
      u("1512343879784-a960bf40e7f2")
    ],
    alt: "Cordelia luxury cruise ship sailing between Mumbai and Goa",
    source: "Unsplash photo-1506197603052-3cc9c3a201bd"
  },
  {
    id: "cruise-genting-dream-singapore",
    title: "Genting Dream: Singapore - Penang - Phuket Sailing",
    subject: "Genting Dream mega resort cruise ship cruising in tropical turquoise waters with waterslides on top deck",
    image: u("1505705694340-019e1e335916"),
    gallery: [
      u("1505705694340-019e1e335916"),
      u("1520250497591-112f2f40a3f4"),
      u("1507525428034-b723cf961d3e"),
      u("1589394815804-964ed0be2eb5")
    ],
    alt: "Genting Dream resort cruise ship at sea",
    source: "Unsplash photo-1505705694340-019e1e335916"
  },
  {
    id: "cruise-spectrum-seas-singapore",
    title: "Spectrum of the Seas: Singapore & Malaysia Luxury Sailing",
    subject: "Royal Caribbean Spectrum of the Seas cruise ship with North Star glass observation capsule",
    image: u("1599640842225-85d111c60e6b"),
    gallery: [
      u("1599640842225-85d111c60e6b"),
      u("1589182373726-e4f658ab50f0"),
      u("1573843981267-be1999ff37cd"),
      u("1544735716-392fe2489ffa")
    ],
    alt: "Spectrum of the Seas Royal Caribbean cruise ship",
    source: "Unsplash photo-1599640842225-85d111c60e6b"
  },
  {
    id: "cruise-halong-paradise",
    title: "Paradise Grand Luxury Cruise Ha Long Bay",
    subject: "Classic Vietnamese boutique wooden cruise junk boat anchored between towering limestone karsts in Halong Bay",
    image: u("1528127269322-539801943592"),
    gallery: [
      u("1528127269322-539801943592"),
      u("1509042239860-f550ce710b93"),
      u("1559592413-7cec4d0cae2b"),
      u("1544551763-46a013bb70d5")
    ],
    alt: "Ha Long Bay luxury wooden cruise ship",
    source: "Unsplash photo-1528127269322-539801943592"
  },
  {
    id: "cruise-nile-pharaoh-egypt",
    title: "Mövenpick Royal Lily: Nile River 4-Night Luxury Cruise",
    subject: "Five-star Nile river cruise vessel sailing along calm waters past date palm groves and ancient Egyptian temples in Luxor",
    image: u("1539768942893-daf53e448371"),
    gallery: [
      u("1539768942893-daf53e448371"),
      u("1509316975850-ff9c5deb0cd9"),
      u("1544620347-c4fd4a3d5957"),
      u("1526495124232-a04e1849168c")
    ],
    alt: "Nile River luxury cruise ship in Egypt",
    source: "Unsplash photo-1539768942893-daf53e448371"
  }
];

// 3. TRANSFERS (8 items)
const transfers = [
  {
    id: "trf-dubai-airport-downtown",
    title: "Dubai Airport (DXB) to Downtown / Marina Private Transfer",
    subject: "Toyota Previa luxury executive tourist van with spacious luggage compartment at Dubai Airport",
    image: u("1559416523-140ddc3d238c"),
    gallery: [
      u("1559416523-140ddc3d238c"),
      u("1512453979798-5ea266f8880c"),
      u("1580674684081-7617fbf3d745"),
      u("1549399542-7e3f8b79c341")
    ],
    alt: "Executive passenger van on Dubai highway",
    source: "Unsplash photo-1559416523-140ddc3d238c"
  },
  {
    id: "trf-goa-airport-resorts",
    title: "Goa Dabolim / Mopa Airport to Beach Resorts",
    subject: "Maruti Suzuki Ertiga 7-seater private AC cab parked in front of coastal Goa palm grove",
    image: u("1541899481282-d53bffe3c35d"),
    gallery: [
      u("1541899481282-d53bffe3c35d"),
      u("1512343879784-a960bf40e7f2"),
      u("1550355291-bbee04a92027"),
      u("1503376780353-7e6692767b70")
    ],
    alt: "Maruti Suzuki Ertiga tourist cab in Goa",
    source: "Unsplash photo-1541899481282-d53bffe3c35d"
  },
  {
    id: "trf-cochin-airport-munnar",
    title: "Cochin Airport (COK) to Munnar Hill Station Private Cab Transfer",
    subject: "Toyota Innova Crysta private tourist cab navigating a scenic winding hill-station road through emerald Munnar tea hills",
    image: u("1617814076367-b759c7d7e738"),
    gallery: [
      u("1617814076367-b759c7d7e738"),
      u("1590050752117-238cb0fb12b1"),
      u("1469854523086-cc02fe5d8800"),
      u("1593693397690-362cb9666fc2")
    ],
    alt: "Toyota Innova Crysta driving through scenic Munnar tea hills",
    source: "Unsplash photo-1617814076367-b759c7d7e738"
  },
  {
    id: "trf-mumbai-pune-expressway",
    title: "Mumbai Airport (BOM) to Pune City Chauffeur Cab via Expressway",
    subject: "Chauffeur sedan driving smoothly along the high-speed concrete expressway towards Pune",
    image: u("1549399542-7e3f8b79c341"),
    gallery: [
      u("1549399542-7e3f8b79c341"),
      u("1449965408869-eaa3f722e40d"),
      u("1502877338535-766e1452684a"),
      u("1542362567-b07e54358753")
    ],
    alt: "Executive sedan on Mumbai Pune expressway",
    source: "Unsplash photo-1549399542-7e3f8b79c341"
  },
  {
    id: "trf-ahmedabad-statue-unity",
    title: "Ahmedabad Airport (AMD) to Kevadia Statue of Unity Private Transfer",
    subject: "Toyota Fortuner SUV on the four-lane highway towards Kevadia Statue of Unity",
    image: u("1568605117036-5fe5e7bab0b7"),
    gallery: [
      u("1568605117036-5fe5e7bab0b7"),
      u("1678038737507-91ac7e9f7843"),
      u("1609137144813-7d9921338f24"),
      u("1449965408869-eaa3f722e40d")
    ],
    alt: "SUV transfer vehicle to Statue of Unity",
    source: "Unsplash photo-1568605117036-5fe5e7bab0b7"
  },
  {
    id: "trf-bali-denpasar-ubud",
    title: "Bali Ngurah Rai Airport (DPS) to Ubud / Seminyak Private Chauffeur",
    subject: "Private tourist MPV with chauffeur waiting under tropical palm trees in Bali",
    image: u("1552519507-da3b142c6e3d"),
    gallery: [
      u("1552519507-da3b142c6e3d"),
      u("1537996194471-e657df975ab4"),
      u("1518548419970-58e3b4079ab2"),
      u("1540541338287-41700207dee6")
    ],
    alt: "Chauffeur tourist vehicle in Bali Indonesia",
    source: "Unsplash photo-1552519507-da3b142c6e3d"
  },
  {
    id: "trf-singapore-changi-hotel",
    title: "Singapore Changi Airport (SIN) to City / Sentosa Executive Van",
    subject: "Toyota Alphard executive 7-seater van driving along coastal East Coast Parkway in Singapore",
    image: u("1563720223185-11003d516935"),
    gallery: [
      u("1563720223185-11003d516935"),
      u("1525625293386-3f8f99389edd"),
      u("1508964942454-1a56651d54ac"),
      u("1617788138017-80ad40651399")
    ],
    alt: "Toyota Alphard luxury van in Singapore",
    source: "Unsplash photo-1563720223185-11003d516935"
  },
  {
    id: "trf-bangkok-suvarnabhumi-pattaya",
    title: "Bangkok Suvarnabhumi Airport (BKK) to Pattaya Hotel Private Transfer",
    subject: "Comfortable private AC tourist car waiting at Bangkok Suvarnabhumi arrivals pickup lane",
    image: u("1542362567-b07e54358753"),
    gallery: [
      u("1542362567-b07e54358753"),
      u("1508009603885-50cf7c579365"),
      u("1552465011-b4e21bf6e79a"),
      u("1549317661-bd32c8ce0db2")
    ],
    alt: "Airport cab waiting at terminal in Bangkok",
    source: "Unsplash photo-1542362567-b07e54358753"
  }
];

// 4. FLIGHTS (10 items)
const flights = [
  {
    id: "flt-6e1401-amd-dxb",
    title: "6E 1401",
    subject: "Ahmedabad to Dubai direct flight with iconic Dubai illuminated skyline thumbnail",
    image: u("1512453979798-5ea266f8880c"),
    gallery: [
      u("1512453979798-5ea266f8880c"),
      u("1580674684081-7617fbf3d745"),
      u("1518684079-3c830dcef090"),
      u("1436491865332-7a61a109cc05")
    ],
    alt: "Dubai skyline arrival route for IndiGo flight",
    source: "Unsplash photo-1512453979798-5ea266f8880c"
  },
  {
    id: "flt-sq421-bom-sin",
    title: "SQ 421",
    subject: "Mumbai to Singapore Changi with Marina Bay Sands city view thumbnail",
    image: u("1525625293386-3f8f99389edd"),
    gallery: [
      u("1525625293386-3f8f99389edd"),
      u("1508964942454-1a56651d54ac"),
      u("1565967511849-76a60a516170"),
      u("1570125909232-eb263c188f7e")
    ],
    alt: "Singapore skyline arrival for SQ flight",
    source: "Unsplash photo-1525625293386-3f8f99389edd"
  },
  {
    id: "flt-tg316-del-bkk",
    title: "TG 316",
    subject: "Delhi to Bangkok Suvarnabhumi with Wat Arun temple thumbnail",
    image: u("1508009603885-50cf7c579365"),
    gallery: [
      u("1508009603885-50cf7c579365"),
      u("1528181304800-259b08848526"),
      u("1552465011-b4e21bf6e79a"),
      u("1506059612708-99d6c258160e")
    ],
    alt: "Bangkok landmark for Thai Airways flight",
    source: "Unsplash photo-1508009603885-50cf7c579365"
  },
  {
    id: "flt-mh187-bom-dps",
    title: "MH 187",
    subject: "Mumbai to Bali Denpasar with tropical Bali coast thumbnail",
    image: u("1537996194471-e657df975ab4"),
    gallery: [
      u("1537996194471-e657df975ab4"),
      u("1518548419970-58e3b4079ab2"),
      u("1501179691627-eeaa65ea017c"),
      u("1555400038-63f5ba517a47")
    ],
    alt: "Bali tropical coast for Malaysia Airlines route",
    source: "Unsplash photo-1537996194471-e657df975ab4"
  },
  {
    id: "flt-qp1342-amd-gox",
    title: "QP 1342",
    subject: "Ahmedabad to Goa Mopa airport with vibrant Goa beach thumbnail",
    image: u("1512343879784-a960bf40e7f2"),
    gallery: [
      u("1512343879784-a960bf40e7f2"),
      u("1541899481282-d53bffe3c35d"),
      u("1550355291-bbee04a92027"),
      u("1571896349842-33c89424de2d")
    ],
    alt: "Goa tropical beach for Akasa Air route",
    source: "Unsplash photo-1512343879784-a960bf40e7f2"
  },
  {
    id: "flt-ra206-del-ktm",
    title: "RA 206",
    subject: "Delhi to Kathmandu Tribhuvan with Himalayan peaks thumbnail",
    image: u("1544735716-392fe2489ffa"),
    gallery: [
      u("1544735716-392fe2489ffa"),
      u("1517411032315-54ef2cb783bb"),
      u("1595815771614-ade9d652a65d"),
      u("1492571350019-22de08371fd3")
    ],
    alt: "Himalayas peak view for Nepal Airlines route",
    source: "Unsplash photo-1544735716-392fe2489ffa"
  },
  {
    id: "flt-ba138-bom-lhr",
    title: "BA 138",
    subject: "Mumbai to London Heathrow with Big Ben and Westminster thumbnail",
    image: u("1513635269975-59663e0ac1ad"),
    gallery: [
      u("1513635269975-59663e0ac1ad"),
      u("1506377585622-bedcbb027afc"),
      u("1486299267070-83823f5448dd"),
      u("1533929736458-ca588d08c8be")
    ],
    alt: "London Big Ben for British Airways route",
    source: "Unsplash photo-1513635269975-59663e0ac1ad"
  },
  {
    id: "flt-ix197-stv-dxb",
    title: "IX 197",
    subject: "Surat to Dubai direct route with Burj Khalifa city view thumbnail",
    image: u("1580674684081-7617fbf3d745"),
    gallery: [
      u("1580674684081-7617fbf3d745"),
      u("1512453979798-5ea266f8880c"),
      u("1518684079-3c830dcef090"),
      u("1587474260584-136574528ed5")
    ],
    alt: "Burj Khalifa view for Air India Express route",
    source: "Unsplash photo-1580674684081-7617fbf3d745"
  },
  {
    id: "flt-ek511-del-dxb",
    title: "EK 511",
    subject: "Delhi to Dubai Emirates Airbus A380 with modern international airport terminal",
    image: u("1587474260584-136574528ed5"),
    gallery: [
      u("1587474260584-136574528ed5"),
      u("1512453979798-5ea266f8880c"),
      u("1580674684081-7617fbf3d745"),
      u("1436491865332-7a61a109cc05")
    ],
    alt: "Modern airport terminal for Emirates flight",
    source: "Unsplash photo-1587474260584-136574528ed5"
  },
  {
    id: "flt-ek501-bom-dxb",
    title: "EK 501",
    subject: "Mumbai to Dubai flight departure with aircraft wing soaring above sunset clouds",
    image: u("1436491865332-7a61a109cc05"),
    gallery: [
      u("1436491865332-7a61a109cc05"),
      u("1587474260584-136574528ed5"),
      u("1512453979798-5ea266f8880c"),
      u("1580674684081-7617fbf3d745")
    ],
    alt: "Aircraft in flight at golden hour",
    source: "Unsplash photo-1436491865332-7a61a109cc05"
  }
];

// 5. RESTAURANTS (13 items)
const restaurants = [
  {
    id: "rest-rasoi-ghar-dubai",
    title: "Rasoi Ghar Restaurant Dubai",
    subject: "Grand authentic Gujarati and Rajasthani vegetarian Thali served in sparkling bronze bowls",
    image: u("1610057099443-fde8c4d50f91"),
    gallery: [
      u("1610057099443-fde8c4d50f91"),
      u("1589301760014-d929f3979dbc"),
      u("1601050690597-df0568f70950"),
      u("1626777552726-4a6b54c97e46")
    ],
    alt: "Traditional Gujarati Thali with variety of curries and bread",
    source: "Unsplash photo-1610057099443-fde8c4d50f91"
  },
  {
    id: "rest-maharaja-bhog-dubai",
    title: "Maharaja Bhog Dubai",
    subject: "Royal Rajasthani & Gujarati pure vegetarian thali feast with ghee rotis and sweets",
    image: u("1589301760014-d929f3979dbc"),
    gallery: [
      u("1589301760014-d929f3979dbc"),
      u("1610057099443-fde8c4d50f91"),
      u("1546833999-b9f581a1996d"),
      u("1585937421612-70a008356fbe")
    ],
    alt: "Maharaja Bhog grand vegetarian dining platter",
    source: "Unsplash photo-1589301760014-d929f3979dbc"
  },
  {
    id: "rest-kailash-parbat-dubai",
    title: "Kailash Parbat Dubai",
    subject: "Crispy street chaat, pani puri and classic Sindhi North Indian vegetarian delicacies",
    image: u("1601050690597-df0568f70950"),
    gallery: [
      u("1601050690597-df0568f70950"),
      u("1610057099443-fde8c4d50f91"),
      u("1596797038530-2c107229654b"),
      u("1565557623262-b51c2513a641")
    ],
    alt: "Delicious Indian street food chaat platter",
    source: "Unsplash photo-1601050690597-df0568f70950"
  },
  {
    id: "rest-govindas-dubai",
    title: "Govinda's Pure Veg & Sattvic Restaurant",
    subject: "Wholesome Sattvic pure vegetarian Indian cuisine prepared with zero onion and zero garlic",
    image: u("1626777552726-4a6b54c97e46"),
    gallery: [
      u("1626777552726-4a6b54c97e46"),
      u("1540420773420-3366772f4999"),
      u("1610057099443-fde8c4d50f91"),
      u("1589301760014-d929f3979dbc")
    ],
    alt: "Sattvic vegetarian feast prepared without onion or garlic",
    source: "Unsplash photo-1626777552726-4a6b54c97e46"
  },
  {
    id: "rest-saras-bangkok",
    title: "Saras Pure Vegetarian Indian Restaurant",
    subject: "Rich North and South Indian curries served with fresh tandoor naan in central Bangkok",
    image: u("1546833999-b9f581a1996d"),
    gallery: [
      u("1546833999-b9f581a1996d"),
      u("1585937421612-70a008356fbe"),
      u("1668236543090-82eba5ee5976"),
      u("1565557623262-b51c2513a641")
    ],
    alt: "Indian vegetarian curry and warm garlic naan",
    source: "Unsplash photo-1546833999-b9f581a1996d"
  },
  {
    id: "rest-dosa-king-bangkok",
    title: "Dosa King Bangkok",
    subject: "Golden crispy Masala Dosa with coconut chutney and piping hot sambar in Sukhumvit Bangkok",
    image: u("1668236543090-82eba5ee5976"),
    gallery: [
      u("1668236543090-82eba5ee5976"),
      u("1610192244261-3f33de3f55e4"),
      u("1567337710282-00832b415979"),
      u("1546833999-b9f581a1996d")
    ],
    alt: "Crisp South Indian paper masala dosa with sambar",
    source: "Unsplash photo-1668236543090-82eba5ee5976"
  },
  {
    id: "rest-live-india-phuket",
    title: "Live India Pure Veg & Jain Restaurant Phuket",
    subject: "Sizzling vegetarian tandoori paneer tikka and dal makhani near Patong beach Phuket",
    image: u("1585937421612-70a008356fbe"),
    gallery: [
      u("1585937421612-70a008356fbe"),
      u("1546833999-b9f581a1996d"),
      u("1565557623262-b51c2513a641"),
      u("1631452180519-c014fe946bc7")
    ],
    alt: "Tandoori paneer tikka with mint chutney",
    source: "Unsplash photo-1585937421612-70a008356fbe"
  },
  {
    id: "rest-ananda-bhavan-singapore",
    title: "Ananda Bhavan Restaurant",
    subject: "Traditional South Indian banana leaf rice meal with curries and appalam in Little India Singapore",
    image: u("1610192244261-3f33de3f55e4"),
    gallery: [
      u("1610192244261-3f33de3f55e4"),
      u("1567337710282-00832b415979"),
      u("1668236543090-82eba5ee5976"),
      u("1596797038530-2c107229654b")
    ],
    alt: "South Indian traditional banana leaf vegetarian meal",
    source: "Unsplash photo-1610192244261-3f33de3f55e4"
  },
  {
    id: "rest-komala-vilas-singapore",
    title: "Komala Vilas Vegetarian Restaurant",
    subject: "Historic Singapore vegetarian dining serving ghee vadai, idli, and filtered South Indian coffee",
    image: u("1567337710282-00832b415979"),
    gallery: [
      u("1567337710282-00832b415979"),
      u("1610192244261-3f33de3f55e4"),
      u("1668236543090-82eba5ee5976"),
      u("1546833999-b9f581a1996d")
    ],
    alt: "Crisp medu vadai and steamed idli with chutney",
    source: "Unsplash photo-1567337710282-00832b415979"
  },
  {
    id: "rest-shiv-sagar-singapore",
    title: "Shiv Sagar Pure Veg Restaurant",
    subject: "Mumbai style butter pav bhaji and North Indian thali in Singapore Little India",
    image: u("1596797038530-2c107229654b"),
    gallery: [
      u("1596797038530-2c107229654b"),
      u("1601050690597-df0568f70950"),
      u("1610057099443-fde8c4d50f91"),
      u("1565557623262-b51c2513a641")
    ],
    alt: "Buttery Mumbai pav bhaji served hot",
    source: "Unsplash photo-1596797038530-2c107229654b"
  },
  {
    id: "rest-queen-tandoor-bali",
    title: "Queen's of India Bali",
    subject: "Fine dining North Indian cuisine with aromatic biryani and rich gravies in Seminyak Bali",
    image: u("1565557623262-b51c2513a641"),
    gallery: [
      u("1565557623262-b51c2513a641"),
      u("1546833999-b9f581a1996d"),
      u("1585937421612-70a008356fbe"),
      u("1631452180519-c014fe946bc7")
    ],
    alt: "Aromatic vegetarian biryani in copper bowl",
    source: "Unsplash photo-1565557623262-b51c2513a641"
  },
  {
    id: "rest-gourmet-sayan-ubud",
    title: "Moksa Ubud Permaculture & Plant-Based Garden Cafe",
    subject: "Organic farm-to-table gourmet vegan and raw vegetarian dishes amidst lush Ubud permaculture gardens",
    image: u("1540420773420-3366772f4999"),
    gallery: [
      u("1540420773420-3366772f4999"),
      u("1626777552726-4a6b54c97e46"),
      u("1518548419970-58e3b4079ab2"),
      u("1540541338287-41700207dee6")
    ],
    alt: "Gourmet organic plant-based salad bowl in Ubud",
    source: "Unsplash photo-1540420773420-3366772f4999"
  },
  {
    id: "rest-little-india-seminyak",
    title: "Little India Bali (Seminyak & Kuta)",
    subject: "Homestyle Gujarati and Punjabi vegetarian curries served in a colorful Bollywood ambiance",
    image: u("1631452180519-c014fe946bc7"),
    gallery: [
      u("1631452180519-c014fe946bc7"),
      u("1565557623262-b51c2513a641"),
      u("1585937421612-70a008356fbe"),
      u("1546833999-b9f581a1996d")
    ],
    alt: "Indian homestyle curry and warm roti bread",
    source: "Unsplash photo-1631452180519-c014fe946bc7"
  }
];

// 6. BUILD PACKAGES (10 items)
const buildPackages = [
  {
    id: "combo-dubai-luxury-5star",
    title: "Custom Dubai 5★ Combo",
    subject: "Ultra luxury Burj Al Arab hotel and private desert dunes experience in Dubai",
    image: u("1526495124232-a04e1849168c"),
    gallery: [
      u("1526495124232-a04e1849168c"),
      u("1512453979798-5ea266f8880c"),
      u("1546412414-e1885259563a"),
      u("1580674684081-7617fbf3d745")
    ],
    alt: "Dubai luxury combo skyline and hotel",
    source: "Unsplash photo-1526495124232-a04e1849168c"
  },
  {
    id: "combo-bali-romantic-villa",
    title: "Custom Bali Romantic Pool Villa Combo",
    subject: "Private plunge pool villa surrounded by tropical greenery in Ubud Bali",
    image: u("1540541338287-41700207dee6"),
    gallery: [
      u("1540541338287-41700207dee6"),
      u("1537996194471-e657df975ab4"),
      u("1518548419970-58e3b4079ab2"),
      u("1540555700478-4be289fbecef")
    ],
    alt: "Luxury private pool villa in Bali",
    source: "Unsplash photo-1540541338287-41700207dee6"
  },
  {
    id: "combo-singapore-family-adventure",
    title: "Singapore Sentosa & Marina Bay Family Combo",
    subject: "Universal Studios globe and modern Sentosa island attractions in Singapore",
    image: u("1574958269340-fa927503f3dd"),
    gallery: [
      u("1574958269340-fa927503f3dd"),
      u("1590523277543-a94d2e4eb00b"),
      u("1525625293386-3f8f99389edd"),
      u("1506973035872-a4ec16b8e8d9")
    ],
    alt: "Sentosa island family adventure attractions",
    source: "Unsplash photo-1574958269340-fa927503f3dd"
  },
  {
    id: "combo-thailand-islands-explorer",
    title: "Phuket & Krabi Twin Island Escape",
    subject: "Soaring limestone cliffs and traditional longtail boat in turquoise Andaman waters",
    image: u("1516483638261-f4dbaf036963"),
    gallery: [
      u("1516483638261-f4dbaf036963"),
      u("1589394815804-964ed0be2eb5"),
      u("1552465011-b4e21bf6e79a"),
      u("1507525428034-b723cf961d3e")
    ],
    alt: "Limestone karsts and longtail boat in Krabi Thailand",
    source: "Unsplash photo-1516483638261-f4dbaf036963"
  },
  {
    id: "combo-langkawi-island-getaway",
    title: "Langkawi Island Paradise & Self-Drive Pack",
    subject: "White sandy beach and tropical clear waters in Langkawi island Malaysia",
    image: u("1506929562872-bb421503ef21"),
    gallery: [
      u("1506929562872-bb421503ef21"),
      u("1508974239320-0a029497e820"),
      u("1596422846543-75c6fc197f07"),
      u("1503376780353-7e6692767b70")
    ],
    alt: "Tropical beach resort in Langkawi",
    source: "Unsplash photo-1506929562872-bb421503ef21"
  },
  {
    id: "combo-kashmir-paradise-luxury",
    title: "Kashmir Royal Houseboat & Valley Combo",
    subject: "Handcrafted wooden cedar houseboat moored on serene Dal Lake Srinagar with snow mountains",
    image: u("1566837945700-30057527ade0"),
    gallery: [
      u("1566837945700-30057527ade0"),
      u("1517411032315-54ef2cb783bb"),
      u("1595815771614-ade9d652a65d"),
      u("1588083949404-c4f1ed1323b3")
    ],
    alt: "Kashmir traditional houseboat on Dal Lake",
    source: "Unsplash photo-1566837945700-30057527ade0"
  },
  {
    id: "combo-vietnam-heritage-cruise",
    title: "Vietnam Hanoi & Halong Luxury Bay Combo",
    subject: "Scenic Ha Long bay emerald waters and dramatic limestone karst towers in Northern Vietnam",
    image: u("1520483601560-389dff434fdf"),
    gallery: [
      u("1520483601560-389dff434fdf"),
      u("1528127269322-539801943592"),
      u("1509042239860-f550ce710b93"),
      u("1559592413-7cec4d0cae2b")
    ],
    alt: "Ha Long Bay islands and waters",
    source: "Unsplash photo-1520483601560-389dff434fdf"
  },
  {
    id: "combo-scotland-highlands-castle",
    title: "Scottish Highlands & Castles Heritage Pack",
    subject: "Historic Scottish stone castle nestled on emerald hills beside a tranquil highland loch",
    image: u("1520986606214-8b456906c813"),
    gallery: [
      u("1520986606214-8b456906c813"),
      u("1506744038136-46273834b3fb"),
      u("1506377585622-bedcbb027afc"),
      u("1513635269975-59663e0ac1ad")
    ],
    alt: "Scenic Scottish castle in the highlands",
    source: "Unsplash photo-1520986606214-8b456906c813"
  },
  {
    id: "combo-switzerland-alps-express",
    title: "Swiss Alps Panorama: Zurich, Interlaken & Zermatt",
    subject: "Snow-capped Matterhorn peak and pristine alpine meadows in Zermatt Switzerland",
    image: u("1530122037265-a5f1f91d3b99"),
    gallery: [
      u("1530122037265-a5f1f91d3b99"),
      u("1499856871958-5b9627545d1a"),
      u("1502602898657-3e91760cbb34"),
      u("1512632578888-169bbbc64f33")
    ],
    alt: "Matterhorn peak and Swiss Alps panorama",
    source: "Unsplash photo-1530122037265-a5f1f91d3b99"
  },
  {
    id: "combo-gujarat-heritage-statue",
    title: "Gujarat Heritage & Statue of Unity Royal Pack",
    subject: "World's tallest monument Statue of Unity towering over Narmada river valley in Kevadia Gujarat",
    image: u("1678038737507-91ac7e9f7843"),
    gallery: [
      u("1678038737507-91ac7e9f7843"),
      u("1609137144813-7d9921338f24"),
      u("1627894483216-2138af692e32"),
      u("1449965408869-eaa3f722e40d")
    ],
    alt: "Statue of Unity monumental landmark in Gujarat",
    source: "Unsplash photo-1678038737507-91ac7e9f7843"
  }
];

// Helper to write both registries
const allModules = {
  visas,
  cruises,
  transfers,
  flights,
  restaurants,
  "build-packages": buildPackages
};

// Also copy hotels, tours, packages, car-rentals from data/images with schema normalized
const legacyFiles = ["hotels.json", "tours.json", "packages.json", "car-rentals.json"];
for (const file of legacyFiles) {
  const modKey = file.replace('.json', '');
  const legacyPath = path.join(legacyImagesDir, file);
  if (fs.existsSync(legacyPath)) {
    const raw = JSON.parse(fs.readFileSync(legacyPath, 'utf8'));
    allModules[modKey] = raw.map(it => ({
      id: it.itemId || it.id,
      title: it.title,
      subject: it.subject || `${it.title} authentic photography`,
      image: it.image,
      gallery: it.gallery || [it.image],
      alt: it.alt || it.title,
      source: it.source || it.image.split('?')[0].split('/').pop()
    }));
  }
}

// Special fixes for requested mismatches:
// 1. Hotel InterContinental Dubai Marina
const hotelIntercon = allModules.hotels?.find(h => h.id === 'hotel-intercon-marina');
if (hotelIntercon) {
  hotelIntercon.image = u('1512917774080-9991f1c4c750');
  hotelIntercon.subject = 'Modern luxury high-rise hotel tower overlooking Dubai Marina canal and luxury yachts';
  hotelIntercon.alt = 'InterContinental Dubai Marina luxury tower';
}

// 2. Tour Royal Lake Pichola
const tourPichola = allModules.tours?.find(t => t.id === 'act-udaipur-boat');
if (tourPichola) {
  tourPichola.image = u('1599661046827-dacff0c0f09a');
  tourPichola.subject = 'Private wooden boat sailing on Lake Pichola with majestic City Palace and Jagmandir island';
  tourPichola.alt = 'Lake Pichola boat cruise with Udaipur palace in view';
}

// 3. Tour Desert Safari
const tourSafari = allModules.tours?.find(t => t.id === 'act-dubai-desert-safari');
if (tourSafari) {
  tourSafari.image = u('1451187580459-43490279c0fa');
  tourSafari.subject = '4x4 Land Cruiser dune bashing across dramatic golden sand dunes during desert safari sunset';
  tourSafari.alt = 'Dubai evening desert safari on red sand dunes';
}

// 4. Package Dwarka Jagat Mandir & Somnath
const pkgDwarka = allModules.packages?.find(p => p.id === 'pkg-dwarka-somnath-gujarat');
if (pkgDwarka) {
  pkgDwarka.image = u('1627894483216-2138af692e32');
  pkgDwarka.subject = 'Sacred Dwarkadhish Jagat Mandir temple carved stone spire in Dwarka Gujarat';
  pkgDwarka.alt = 'Dwarkadhish temple in Dwarka Gujarat';
}

// Write out all files to data/image-registry/ and data/images/
for (const [modKey, items] of Object.entries(allModules)) {
  const regPath = path.join(registryDir, `${modKey}.json`);
  const imgPath = path.join(legacyImagesDir, `${modKey}.json`);
  fs.writeFileSync(regPath, JSON.stringify(items, null, 2), 'utf8');
  fs.writeFileSync(imgPath, JSON.stringify(items, null, 2), 'utf8');
  console.log(`Wrote ${items.length} items to data/image-registry/${modKey}.json`);
}

console.log('All image registries successfully written!');

